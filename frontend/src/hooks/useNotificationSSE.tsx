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
          
          // ตรวจสอบว่า notification ยังไม่ถูกเพิ่มใน cache
          const currentData = queryClient.getQueryData<any>(['notifications']);
          const existingIndex = currentData?.items?.findIndex((item: Notification) => item.id === notification.id);
          
          if (existingIndex === undefined || existingIndex < 0) {
            // ยังไม่มี notification นี้ใน cache - เพิ่มเข้าไป (optimistic update)
            queryClient.setQueryData(['notifications'], (old: any) => {
              if (!old) return old;
              return {
                ...old,
                items: [notification, ...(old.items || [])],
                unreadCount: (old.unreadCount || 0) + 1,
              };
            });
            
            // อัพเดท unread count (optimistic update)
            queryClient.setQueryData(['notifications', 'unread-count'], (old: number | undefined) => {
              return (old || 0) + 1;
            });
          }
          
          // Refetch เพื่อให้ได้ข้อมูลที่ถูกต้องจาก server
          // ใช้ Promise.all เพื่อให้ refetch ทั้งสองพร้อมกัน
          Promise.all([
            queryClient.refetchQueries({ queryKey: ['notifications'] }),
            queryClient.refetchQueries({ queryKey: ['notifications', 'unread-count'] })
          ]).catch((error) => {
            console.error('Error refetching notifications:', error);
          });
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

