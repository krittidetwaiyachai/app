import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { useNotificationSSE } from '../../hooks/useNotificationSSE';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNotifications, getUnreadCount, markNotificationAsRead, markAllNotificationsAsRead } from '../../api/notificationApi';
import type { Notification } from '../../api/notificationApi';

// Helper function to format notification time
const formatNotificationTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'เมื่อสักครู่';
  if (diffMins < 60) return `${diffMins} นาทีที่แล้ว`;
  if (diffHours < 24) return `${diffHours} ชั่วโมงที่แล้ว`;
  if (diffDays < 7) return `${diffDays} วันที่แล้ว`;
  
  const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return `${date.getDate()} ${thaiMonths[date.getMonth()]}`;
};

// Navigation menu items
const navItems = [
  {
    path: '/dashboard',
    label: 'หน้าหลัก',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    ),
  },
  {
    path: '/complaints',
    label: 'ตู้จดหมาย',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
  },
  {
    path: '/services',
    label: 'บริการ',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
];

// Get page title based on path
const getPageTitle = (pathname: string): string => {
  if (pathname === '/dashboard' || pathname === '/') return 'หน้าหลัก';
  if (pathname === '/complaints') return 'ตู้จดหมาย';
  if (pathname === '/complaints/new') return 'แจ้งเรื่องร้องเรียน';
  if (pathname.startsWith('/complaints/')) return 'รายละเอียด';
  if (pathname === '/services') return 'บริการ';
  if (pathname === '/track-status') return 'ติดตามสถานะ';
  if (pathname === '/profile') return 'บัญชี';
  if (pathname === '/assigned-complaints') return 'เรื่องที่ได้รับมอบหมาย';
  return 'Report App';
};

export const TopNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, token } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // ใช้ SSE สำหรับ real-time notifications (แทน polling)
  useNotificationSSE();

  // ดึงข้อมูล notifications (initial load only, updates via SSE)
  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications({ limit: 20 }),
    enabled: !!token && !!user, // Only fetch if both token and user exist
    retry: false, // Don't retry on 401 errors
  });

  // ดึงจำนวน unread (initial load only, updates via SSE)
  const { data: unreadCountData } = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount,
    enabled: !!token && !!user, // Only fetch if both token and user exist
    retry: false, // Don't retry on 401 errors
  });

  const notificationCount = unreadCountData || 0;
  const notifications = notificationsData?.items || [];

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read mutation
  const markAllAsReadMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id);
    }
    if (notification.complaintId) {
      navigate(`/complaints/${notification.complaintId}`);
      setShowNotifications(false);
    }
  };

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate();
  };

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isDashboard = location.pathname === '/dashboard' || location.pathname === '/';
  const pageTitle = getPageTitle(location.pathname);

  // Check if route matches
  const isActiveRoute = (path: string): boolean => {
    if (path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    if (path === '/services') {
      return location.pathname === '/services' || 
             location.pathname === '/complaints/new' ||
             location.pathname === '/track-status' ||
             (location.pathname.startsWith('/complaints/') && location.pathname !== '/complaints');
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50" style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
      {/* Glassmorphism Header Background with Rounded Bottom */}
      <div className="absolute inset-0 glass rounded-b-3xl" style={{ borderBottom: 'none', willChange: 'transform', transform: 'translateZ(0)' }} />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 relative z-10">
          {/* Left: Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="group relative"
            >
              {/* Blue gradient icon with shadow */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-12 h-12 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl flex items-center justify-center shadow-lg shadow-[#1A73E8]/30 group-hover:scale-105 transition-transform">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 00-1.06.44z" />
                  </svg>
                </div>
              </div>
            </button>

            {/* Desktop Navigation Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = isActiveRoute(item.path);
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className="relative px-4 py-2 rounded-xl font-medium text-sm transition-all duration-200 group"
                  >
                    {({ isActive: navIsActive }) => {
                      const active = isActive || navIsActive;
                      return (
                        <>
                          {active && (
                            <motion.div
                              layoutId="active-nav"
                              className="absolute inset-0 bg-gradient-to-r from-[#1A73E8]/10 to-[#36D1F9]/15 rounded-xl"
                              initial={false}
                              layout="position"
                              transition={{ 
                                type: "spring", 
                                stiffness: 400, 
                                damping: 30,
                                // Only animate x-axis (left-right), not y-axis
                                layout: {
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 30,
                                }
                              }}
                            />
                          )}
                          <span className={`relative flex items-center gap-2 ${
                            active
                              ? 'text-[#1A73E8]'
                              : 'text-[#0A2342]/70 group-hover:text-[#0A2342]'
                          }`}>
                            <span className="w-4 h-4">{item.icon}</span>
                            {item.label}
                          </span>
                        </>
                      );
                    }}
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* Center: Mobile Page Title */}
          {!isDashboard && (
            <div className="lg:hidden flex-1 text-center">
              <h1 className="text-sm font-bold truncate" style={{ color: '#0A2342' }}>{pageTitle}</h1>
            </div>
          )}

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 rounded-xl hover:bg-white/50 transition-all duration-200 active:scale-95"
                style={{ color: '#0A2342' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                {notificationCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-[#36D1F9] to-[#1A73E8] rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-lg"
                  >
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </motion.div>
                )}
              </button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-2 w-80 glass-strong rounded-2xl shadow-xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-white/20">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold" style={{ color: '#0A2342' }}>การแจ้งเตือน</h3>
                        {notificationCount > 0 && (
                          <button 
                            onClick={handleMarkAllAsRead}
                            className="text-xs font-semibold hover:opacity-70 transition-opacity" 
                            style={{ color: '#1A73E8' }}
                          >
                            อ่านทั้งหมด
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(10, 35, 66, 0.1)' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6" style={{ color: 'rgba(10, 35, 66, 0.5)' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                            </svg>
                          </div>
                          <p className="text-sm" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ยังไม่มีการแจ้งเตือน</p>
                        </div>
                      ) : (
                        <div className="p-2">
                          {notifications.map((notification) => (
                            <button
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full text-left p-3 rounded-xl hover:bg-white/30 transition-colors mb-2 ${
                                !notification.read ? 'bg-[var(--blue-primary-soft)]' : ''
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-[var(--blue-primary)] rounded-full mt-1.5 flex-shrink-0" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm ${notification.read ? 'font-medium' : 'font-semibold'}`} style={{ color: '#0A2342' }}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs mt-1 line-clamp-2" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                                    {notification.message}
                                  </p>
                                  <p className="text-xs mt-1.5" style={{ color: 'rgba(10, 35, 66, 0.5)' }}>
                                    {formatNotificationTime(notification.createdAt)}
                                  </p>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>


            {/* User Menu */}
            {user ? (
              <div className="relative hidden lg:block" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/50 transition-all duration-200 active:scale-95"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-xl flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-[#1A73E8]/30">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 20 20" 
                    fill="currentColor" 
                    className={`w-4 h-4 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`}
                    style={{ color: '#0A2342' }}
                  >
                    <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* User Menu Dropdown */}
                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-2xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-white/20">
                        <div className="font-semibold" style={{ color: '#0A2342' }}>{user.name || 'ผู้ใช้'}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>{user.phoneNumber || 'ไม่มีข้อมูล'}</div>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            navigate('/profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-sm hover:bg-white/30 transition-colors flex items-center gap-3"
                          style={{ color: '#0A2342' }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                          </svg>
                          โปรไฟล์
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-sm hover:bg-red-50 transition-colors flex items-center gap-3 mt-1"
                          style={{ color: '#EF4444' }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                          </svg>
                          ออกจากระบบ
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#1A73E8] to-[#36D1F9] hover:from-[#0056C9] hover:to-[#36D1F9] text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-[#1A73E8]/35 hover:shadow-[#1A73E8]/50 active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                เข้าสู่ระบบ
              </button>
            )}
          </div>
        </div>
      </div>

    </nav>
  );
};
