import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';

/**
 * ตรวจสอบว่าเป็น mobile device หรือไม่
 */
const isMobileDevice = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  ) || window.innerWidth < 768;
};

/**
 * Hook สำหรับรับอัพเดท complaint แบบ real-time ผ่าน SSE
 * มี polling เป็น fallback เมื่อ SSE ไม่ทำงาน
 * บน mobile จะใช้ polling เสมอเพื่อความน่าเชื่อถือ
 */
export function useComplaintSSE(complaintId: string | undefined) {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);
  const pollingIntervalRef = useRef<number | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isMobile = isMobileDevice();

  useEffect(() => {
    // เชื่อมต่อ SSE เฉพาะเมื่อมี token, user และ complaintId
    if (!token || !user || !complaintId) {
      return;
    }

    let reconnectAttempts = 0;
    const maxReconnectAttempts = 5;
    const reconnectDelay = 3000; // 3 seconds

    const connectSSE = () => {
      // ปิด connection เก่าก่อน (ถ้ามี)
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      // สร้าง EventSource connection
      const baseURL = import.meta.env.VITE_API_URL || '';
      const apiBase = baseURL || '/api';
      const url = `${apiBase}/complaints/${complaintId}/stream?token=${encodeURIComponent(token)}`;
      console.log('[SSE] Connecting to:', url);
      
      const eventSource = new EventSource(url, {
        withCredentials: true,
      });

      eventSourceRef.current = eventSource;

      // จัดการ event เมื่อได้รับ activity update หรือ notification
      eventSource.addEventListener('message', async (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'connected') {
            console.log('[SSE] Connected for complaint:', complaintId);
            setSseConnected(true);
            reconnectAttempts = 0; // Reset reconnect attempts on successful connection
            
            // ปิด polling เมื่อ SSE เชื่อมต่อสำเร็จ
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current);
              pollingIntervalRef.current = null;
              console.log('[Polling] Disabled - SSE connected');
            }
          } else if (data.type === 'activity_updated' && data.complaintId === complaintId) {
            console.log('[SSE] Activity updated, refetching complaint:', complaintId);
            // Refetch complaint data เพื่อให้ได้ข้อมูลล่าสุด
            await queryClient.refetchQueries({ 
              queryKey: ['complaint', complaintId] 
            });
          } else if (data.type === 'new_notification' && data.notification?.complaintId === complaintId) {
            console.log('[SSE] New notification received (complaint stream)');
            // ไม่ต้องอัพเดท notification cache ที่นี่ เพราะ useNotificationSSE จัดการอยู่แล้ว
            // แค่ refetch เพื่อให้ได้ข้อมูลล่าสุด
            queryClient.refetchQueries({ queryKey: ['notifications'] });
            queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
          }
        } catch (error) {
          // Ignore parse errors for heartbeat messages
          if (event.data !== ': heartbeat') {
            console.error('[SSE] Error parsing message:', error, event.data);
          }
        }
      });

      // รับ event เมื่อมี activity ใหม่/แก้ไข/ลบ (ถ้า backend ส่ง event type)
      eventSource.addEventListener('activity_updated', async (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.complaintId === complaintId) {
            console.log('[SSE] Activity updated event received, refetching:', complaintId);
            // Refetch complaint data เพื่อให้ได้ข้อมูลล่าสุด
            await queryClient.refetchQueries({ 
              queryKey: ['complaint', complaintId] 
            });
          }
        } catch (error) {
          console.error('[SSE] Error handling activity update:', error);
        }
      });

      // รับ event เมื่อมี notification ใหม่ (ถ้า backend ส่ง event type)
      eventSource.addEventListener('new_notification', async (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.notification?.complaintId === complaintId) {
            console.log('[SSE] New notification event received (complaint stream)');
            // ไม่ต้องอัพเดท notification cache ที่นี่ เพราะ useNotificationSSE จัดการอยู่แล้ว
            // แค่ refetch เพื่อให้ได้ข้อมูลล่าสุด
            queryClient.refetchQueries({ queryKey: ['notifications'] });
            queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] });
          }
        } catch (error) {
          console.error('[SSE] Error handling notification:', error);
        }
      });

      // จัดการ error
      eventSource.onerror = (error) => {
        console.error('[SSE] Connection error:', error);
        setSseConnected(false);
        
        // ถ้า SSE ไม่ทำงาน ให้ใช้ polling แทน
        if (!pollingIntervalRef.current) {
          console.log('[Polling] Starting fallback polling (SSE failed)');
          startPolling();
        }
        
        // ปิด connection และ reconnect
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
          eventSourceRef.current = null;
        }
        
        // Reconnect logic
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnectAttempts++;
          console.log(`[SSE] Reconnecting attempt ${reconnectAttempts}/${maxReconnectAttempts}...`);
          reconnectTimeoutRef.current = window.setTimeout(() => {
            connectSSE();
          }, reconnectDelay);
        } else {
          console.log('[SSE] Max reconnect attempts reached, using polling only');
        }
      };
    };

    // ฟังก์ชันสำหรับ polling (fallback)
    const startPolling = () => {
      if (pollingIntervalRef.current) {
        return; // Already polling
      }
      
      // บน mobile ใช้ polling ที่ถี่ขึ้น (3 วินาที)
      // บน desktop ใช้ 5 วินาที
      const pollInterval = isMobile ? 3000 : 5000;
      console.log(`[Polling] Starting polling every ${pollInterval / 1000} seconds (mobile: ${isMobile})`);
      
      pollingIntervalRef.current = window.setInterval(() => {
        // ตรวจสอบว่า page อยู่ใน foreground หรือไม่
        if (document.hidden) {
          console.log('[Polling] Page is hidden, skipping poll');
          return;
        }
        
        console.log('[Polling] Refetching complaint data:', complaintId);
        queryClient.refetchQueries({ 
          queryKey: ['complaint', complaintId] 
        });
        queryClient.refetchQueries({ 
          queryKey: ['notifications'] 
        });
      }, pollInterval);
    };

    // ฟังก์ชันสำหรับ refetch เมื่อ page กลับมา foreground
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        console.log('[Visibility] Page visible, refetching data');
        queryClient.refetchQueries({ 
          queryKey: ['complaint', complaintId] 
        });
        queryClient.refetchQueries({ 
          queryKey: ['notifications'] 
        });
      }
    };

    // ฟังก์ชันสำหรับ refetch เมื่อ app กลับมา focus
    const handleFocus = () => {
      console.log('[Focus] Window focused, refetching data');
      queryClient.refetchQueries({ 
        queryKey: ['complaint', complaintId] 
      });
      queryClient.refetchQueries({ 
        queryKey: ['notifications'] 
      });
    };

    // เพิ่ม event listeners สำหรับ Page Visibility และ Focus
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    // เริ่มต้น SSE connection (เฉพาะบน desktop)
    // บน mobile จะใช้ polling เท่านั้นเพื่อความน่าเชื่อถือ
    let pollingTimeout: number | null = null;
    
    if (!isMobile) {
      connectSSE();
      
      // เริ่ม polling เป็น fallback (เฉพาะบน desktop)
      // ใช้ setTimeout เพื่อให้ SSE มีโอกาสเชื่อมต่อก่อน
      pollingTimeout = window.setTimeout(() => {
        if (!sseConnected && !pollingIntervalRef.current) {
          console.log('[Polling] Starting fallback polling (SSE not connected after 3s)');
          startPolling();
        }
      }, 3000);
    } else {
      console.log('[Mobile] Using polling only (SSE disabled on mobile)');
      // บน mobile เริ่ม polling ทันที
      startPolling();
    }

    // Cleanup เมื่อ component unmount หรือ token/user/complaintId เปลี่ยน
    return () => {
      // Remove event listeners
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      
      if (pollingTimeout) {
        clearTimeout(pollingTimeout);
      }
      
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      setSseConnected(false);
    };
  }, [token, user, complaintId, queryClient, sseConnected, isMobile]);
}

