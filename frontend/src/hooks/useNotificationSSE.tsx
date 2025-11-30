import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import type { Notification } from '../api/notificationApi';

/**
 * Hook สำหรับเชื่อมต่อ SSE เพื่อรับ notifications แบบ real-time
 */
export function useNotificationSSE() {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    // เชื่อมต่อ SSE เฉพาะเมื่อมี token และ user
    if (!token || !user) {
      return;
    }

    // สร้าง EventSource connection
    // Note: EventSource ไม่รองรับ custom headers โดยตรง
    // ต้องส่ง token ผ่าน query parameter หรือใช้ cookie
    const baseURL = import.meta.env.VITE_API_URL || '';
    const apiBase = baseURL || '/api';
    
    // สร้าง URL พร้อม token ใน query string (ชั่วคราว)
    // หรือใช้ cookie-based auth (แนะนำ)
    const url = `${apiBase}/notifications/stream?token=${encodeURIComponent(token)}`;
    const eventSource = new EventSource(url, {
      withCredentials: true,
    });

    eventSourceRef.current = eventSource;

    // จัดการ event เมื่อได้รับ notification ใหม่
    eventSource.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        
        if (data.type === 'new_notification') {
          const notification = data.notification as Notification;
          
          // อัพเดท cache ของ notifications list
          queryClient.setQueryData(['notifications'], (old: any) => {
            if (!old) return old;
            return {
              ...old,
              items: [notification, ...(old.items || [])],
              unreadCount: (old.unreadCount || 0) + 1,
            };
          });
          
          // อัพเดท unread count
          queryClient.setQueryData(['notifications', 'unread-count'], (old: number | undefined) => {
            return (old || 0) + 1;
          });
          
          // Invalidate เพื่อให้ refetch ข้อมูลใหม่
          queryClient.invalidateQueries({ queryKey: ['notifications'] });
        } else if (data.type === 'connected') {
          console.log('SSE connected');
        }
      } catch (error) {
        console.error('Error parsing SSE message:', error);
      }
    });

    // จัดการ error
    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      // ปิด connection และจะ reconnect อัตโนมัติ
      eventSource.close();
    };

    // Cleanup เมื่อ component unmount หรือ token/user เปลี่ยน
    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [token, user, queryClient]);
}

