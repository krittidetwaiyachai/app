import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGroup, motion } from 'framer-motion';
import React from 'react';

type NavItem = {
  to: string;
  label: string;
  icon: (active: boolean) => React.ReactElement;
};

const items: NavItem[] = [
  {
    to: '/dashboard',
    label: 'หน้าหลัก',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
        <path
          d="M3 10.5 11.293 3.2a1 1 0 0 1 1.414 0L21 10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={active ? 'text-[#0B6CFF]' : 'text-white'}
        />
        <path
          d="M5.5 9.5v9a1 1 0 0 0 1 1H10v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5h3.5a1 1 0 0 0 1-1v-9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={active ? 'text-[#0B6CFF]' : 'text-white'}
        />
      </svg>
    ),
  },
  {
    to: '/complaints',
    label: 'ตู้จดหมาย',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <polyline points="22,6 12,13 2,6" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
      </svg>
    ),
  },
  {
    to: '/services',
    label: 'บริการ',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3.5" y="3.5" width="6" height="6" rx="1.5" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <rect x="14.5" y="3.5" width="6" height="6" rx="1.5" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <rect x="3.5" y="14.5" width="6" height="6" rx="1.5" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <rect x="14.5" y="14.5" width="6" height="6" rx="1.5" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
      </svg>
    ),
  },
  {
    to: '/profile',
    label: 'โปรไฟล์',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="8" r="3" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <path
          d="M6 19c0-2.761 2.686-5 6-5s6 2.239 6 5"
          strokeLinecap="round"
          className={active ? 'text-[#0B6CFF]' : 'text-white'}
        />
      </svg>
    ),
  },
];

export const BottomNav = () => {
  const location = useLocation();

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';

  const isActive = (to: string) => {
    const normalizedTo = to.replace(/\/+$/, '') || '/';

    if (normalizedTo === '/services') {
      return (
        normalizedPath === '/services' ||
        normalizedPath.startsWith('/services') ||
        normalizedPath === '/complaints/new' ||
        normalizedPath === '/track-status' ||
        (normalizedPath.startsWith('/complaints/') && normalizedPath !== '/complaints')
      );
    }

    if (normalizedTo === '/complaints') return normalizedPath === '/complaints';
    if (normalizedTo === '/dashboard') return normalizedPath === '/dashboard' || normalizedPath === '/';
    return normalizedPath === normalizedTo || normalizedPath.startsWith(normalizedTo);
  };


  const activeKey = items.find((item) => isActive(item.to))?.to || '/dashboard';

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[9999]"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="max-w-2xl mx-auto px-4 pb-4">
        <LayoutGroup id="bottom-nav">
          <motion.div
            className="relative flex items-center gap-3 rounded-full p-3 shadow-[0_18px_48px_-28px_rgba(10,35,66,0.4)] overflow-hidden backdrop-blur-md"
            style={{
              background: 'linear-gradient(135deg, rgba(11,108,255,0.75), rgba(24,144,255,0.65))',
              border: '1px solid rgba(255,255,255,0.28)',
            }}
            initial={false}
          >
            {items.map((item) => {
              const active = item.to === activeKey;
              return (
                <NavLink key={item.to} to={item.to} className="flex-1 min-w-0">
                <motion.div
                  className="relative flex items-center justify-center h-[52px] rounded-full w-full"
                  whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.9 }}
                    layout
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute rounded-full"
                        style={{
                          backgroundColor: '#ffffff',
                          boxShadow: '0 10px 24px rgba(11,108,255,0.35)',
                          zIndex: 1,
                          top: '2px',
                          bottom: '2px',
                          left: '2px',
                          right: '2px',
                          willChange: 'transform',
                        }}
                        initial={{ opacity: 1, scale: 1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ 
                          type: 'spring', 
                          stiffness: 500, 
                          damping: 30, 
                          mass: 0.8,
                          layout: {
                            type: 'spring',
                            stiffness: 500,
                            damping: 30,
                            mass: 0.8,
                          }
                        }}
                        layout
                      />
                    )}
                    <div className="relative flex items-center justify-center gap-2 z-10 w-full px-2 sm:px-3 md:px-4 lg:px-5">
                      <span className={active ? 'text-[#0B6CFF]' : 'text-white flex-shrink-0'}>{item.icon(active)}</span>
                      <motion.span
                        className="text-sm font-semibold whitespace-nowrap"
                        style={{ color: '#0B6CFF' }}
                        initial={{
                          opacity: active ? 1 : 0,
                          x: active ? 0 : -6,
                          scale: active ? 1 : 0.95,
                        }}
                        animate={{
                          opacity: active ? 1 : 0,
                          x: active ? 0 : -6,
                          scale: active ? 1 : 0.95,
                        }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        {active ? item.label : ''}
                      </motion.span>
                    </div>
                  </motion.div>
                </NavLink>
              );
            })}
          </motion.div>
        </LayoutGroup>
      </div>
    </nav>
  );
};
