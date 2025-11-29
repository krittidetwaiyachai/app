import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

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
  return 'เคหะ Connect';
};

export const TopNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [notificationCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setShowMobileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setShowMobileMenu(false);
  }, [location.pathname]);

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
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="absolute inset-0 bg-[var(--surface-card)]/90 backdrop-blur-2xl border-b border-white/40 shadow-[0_8px_32px_rgba(10,35,66,0.08)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-transparent pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo & Desktop Navigation */}
          <div className="flex items-center gap-8">
            {/* Logo */}
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-3 group"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-xl blur-md opacity-35 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-10 h-10 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-xl flex items-center justify-center shadow-lg shadow-[rgba(26,115,232,0.35)] group-hover:scale-105 transition-transform">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 00-1.06.44z" />
                  </svg>
                </div>
              </div>
              <div className="hidden sm:block">
                <div className="font-bold text-lg bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent">
                  เคหะ Connect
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
                              className="absolute inset-0 bg-gradient-to-r from-[var(--blue-primary)]/10 to-[var(--blue-accent)]/15 rounded-xl"
                              initial={false}
                              transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            />
                          )}
                          <span className={`relative flex items-center gap-2 ${
                            active
                              ? 'text-[var(--blue-primary)]'
                              : 'text-slate-600 group-hover:text-[var(--blue-dark)]'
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
              <h1 className="text-sm font-bold text-slate-900 truncate">{pageTitle}</h1>
            </div>
          )}

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-xl hover:bg-slate-100/60 transition-all duration-200 active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                {notificationCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-[var(--blue-accent)] to-[var(--blue-primary)] rounded-full flex items-center justify-center text-white text-[10px] font-bold shadow-lg"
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
                    className="absolute right-0 top-full mt-2 w-80 bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-slate-200/60">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-900">การแจ้งเตือน</h3>
                        {notificationCount > 0 && (
                          <button className="text-xs text-[var(--blue-primary)] font-semibold hover:text-[var(--blue-accent)]">
                            อ่านทั้งหมด
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notificationCount === 0 ? (
                        <div className="p-8 text-center">
                          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-slate-400">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                            </svg>
                          </div>
                          <p className="text-sm text-slate-500">ยังไม่มีการแจ้งเตือน</p>
                        </div>
                      ) : (
                        <div className="p-2">
                          <div className="p-3 rounded-xl hover:bg-slate-50 transition-colors">
                            <p className="text-sm text-slate-900 font-medium">ตัวอย่างการแจ้งเตือน</p>
                            <p className="text-xs text-slate-500 mt-1">2 นาทีที่แล้ว</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden p-2 rounded-xl hover:bg-slate-100/60 transition-all duration-200 active:scale-95"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-6 h-6 text-slate-700"
              >
                {showMobileMenu ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>

            {/* User Menu */}
            {user ? (
              <div className="relative hidden lg:block" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100/60 transition-all duration-200 active:scale-95"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-xl flex items-center justify-center text-white font-semibold text-sm shadow-lg shadow-[rgba(26,115,232,0.3)]">
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 20 20" 
                    fill="currentColor" 
                    className={`w-4 h-4 text-slate-600 transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`}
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
                      className="absolute right-0 top-full mt-2 w-56 bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-4 border-b border-slate-200/60">
                        <div className="font-semibold text-slate-900">{user.name || 'ผู้ใช้'}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{user.phoneNumber || 'ไม่มีข้อมูล'}</div>
                      </div>
                      <div className="p-2">
                        <button
                          onClick={() => {
                            navigate('/profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-3"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                          </svg>
                          โปรไฟล์
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-3 mt-1"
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
                className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] hover:from-[#0056C9] hover:to-[var(--blue-accent)] text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-[rgba(26,115,232,0.35)] hover:shadow-[rgba(26,115,232,0.5)] active:scale-95"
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

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {showMobileMenu && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileMenu(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            />
            
            {/* Mobile Menu Panel */}
            <motion.div
              ref={mobileMenuRef}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-16 right-0 bottom-0 w-80 max-w-[85vw] bg-white/95 backdrop-blur-2xl border-l border-white/50 shadow-2xl z-50 overflow-y-auto lg:hidden"
            >
              <div className="p-4">
                {/* User Info (Mobile) */}
                {user ? (
                  <div className="mb-6 pb-6 border-b border-slate-200/60">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg shadow-[rgba(26,115,232,0.35)]">
                        {user.name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{user.name || 'ผู้ใช้'}</div>
                        <div className="text-xs text-slate-500">{user.phoneNumber || 'ไม่มีข้อมูล'}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          navigate('/profile');
                          setShowMobileMenu(false);
                        }}
                        className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-medium text-slate-700 transition-colors"
                      >
                        โปรไฟล์
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex-1 px-4 py-2 bg-red-50 hover:bg-red-100 rounded-xl text-sm font-medium text-red-600 transition-colors"
                      >
                        ออกจากระบบ
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 pb-6 border-b border-slate-200/60">
                    <button
                      onClick={() => {
                        navigate('/login');
                        setShowMobileMenu(false);
                      }}
                      className="w-full px-4 py-3 bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] hover:from-[#0056C9] hover:to-[var(--blue-accent)] text-white font-semibold rounded-xl transition-all shadow-lg shadow-[rgba(26,115,232,0.35)]"
                    >
                      เข้าสู่ระบบ
                    </button>
                  </div>
                )}

                {/* Mobile Navigation Links */}
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const isActive = isActiveRoute(item.path);
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onClick={() => setShowMobileMenu(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-[var(--blue-primary)]/10 to-[var(--blue-accent)]/10 text-[var(--blue-primary)]'
                            : 'text-slate-600 hover:bg-white/70'
                        }`}
                      >
                        <span className="w-5 h-5">{item.icon}</span>
                        {item.label}
                        {isActive && (
                          <motion.div
                            layoutId="mobile-active-indicator"
                            className="ml-auto w-2 h-2 bg-[var(--blue-primary)] rounded-full"
                            initial={false}
                          />
                        )}
                      </NavLink>
                    );
                  })}
                </div>

                {/* Additional Mobile Menu Items */}
                {user && (
                  <div className="mt-6 pt-6 border-t border-slate-200/60 space-y-1">
                    <NavLink
                      to="/track-status"
                      onClick={() => setShowMobileMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                      </svg>
                      ติดตามสถานะ
                    </NavLink>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};
