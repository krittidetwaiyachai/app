import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const items = [
  { 
    to: '/dashboard', 
    label: 'หน้าหลัก', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    )
  },
  { 
    to: '/complaints', 
    label: 'ตู้จดหมาย', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    )
  },
  { 
    to: '/services', 
    label: 'บริการ', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    )
  },
  { 
    to: '/profile', 
    label: 'บัญชี', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    )
  },
];

export const BottomNav = () => {
  const location = useLocation();
  const activePillRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Force navbar to stay at bottom of viewport
  useEffect(() => {
    const forceNavbarPosition = () => {
      if (navRef.current) {
        const nav = navRef.current;
        // Force fixed position at bottom
        nav.style.setProperty('position', 'fixed', 'important');
        nav.style.setProperty('bottom', '0', 'important');
        nav.style.setProperty('left', '0', 'important');
        nav.style.setProperty('right', '0', 'important');
        nav.style.setProperty('z-index', '9999', 'important');
        nav.style.setProperty('transform', 'translateZ(0)', 'important');
      }
    };

    // Force position immediately and on every frame
    forceNavbarPosition();
    const interval = setInterval(forceNavbarPosition, 100);
    
    return () => clearInterval(interval);
  }, []);

  // Force y position to 0 on route change
  useEffect(() => {
    const forceYToZero = () => {
      // Find all elements with layout-id="active-nav-pill"
      const elements = document.querySelectorAll('[data-layout-id="active-nav-pill"], [style*="layout-id"]');
      elements.forEach((el) => {
        const htmlEl = el as HTMLElement;
        if (htmlEl) {
          // Force y to 0
          htmlEl.style.transform = htmlEl.style.transform?.replace(/translateY\([^)]*\)/g, '') || '';
          htmlEl.style.transform += ' translateY(0px)';
          htmlEl.style.top = '0';
          htmlEl.style.bottom = '0';
        }
      });
    };

    // Run after a short delay to catch animation
    const timeout = setTimeout(forceYToZero, 0);
    const interval = setInterval(forceYToZero, 50); // Check every 50ms during animation
    
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [location.pathname]);

  const navContent = (
    <nav 
      ref={navRef}
      className="fixed bottom-0 left-0 right-0 z-[9999] pb-safe" 
      style={{ 
        willChange: 'transform', 
        transform: 'translateZ(0)',
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
      }}
    >
      <div className="relative max-w-2xl mx-auto px-4 pb-4">
        {/* Primary Blue Background Container */}
        <div 
          className="relative overflow-hidden"
          style={{ 
            background: 'linear-gradient(135deg, var(--blue-primary), var(--blue-accent))',
            boxShadow: 'none',
            borderRadius: '50px',
            willChange: 'transform',
            transform: 'translateZ(0)'
          }}
        >
          <div className="relative flex justify-around items-center h-16 px-3">
            <LayoutGroup id="bottom-nav-group">
              {items.map((item) => {
                let isActive = false;
                
                if (item.to === '/services') {
                  isActive = location.pathname === '/services' || 
                            location.pathname === '/complaints/new' ||
                            location.pathname === '/track-status' ||
                            (location.pathname.startsWith('/complaints/') && location.pathname !== '/complaints');
                } else if (item.to === '/complaints') {
                  isActive = location.pathname === '/complaints';
                } else {
                  isActive = location.pathname === item.to || (location.pathname.startsWith(item.to) && item.to !== '/dashboard');
                  if (item.to === '/dashboard' && location.pathname === '/dashboard') isActive = true;
                }
                
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className="relative flex items-center justify-center flex-1 h-full group"
                  >
                    <div className="relative flex items-center w-full">
                      {/* Icon Container with Label - Smooth Slide Animation */}
                      <div className="relative flex items-center gap-2 w-full" style={{ borderRadius: '9999px' }}>
                        {/* White Background - Slide Animation (only horizontal) */}
                        {isActive && (
                          <motion.div
                            ref={isActive ? activePillRef : null}
                            key={`active-pill-${item.to}`}
                            className="absolute inset-0 bg-white rounded-full"
                            style={{
                              left: '0',
                              right: '0',
                              top: '0',
                              bottom: '0',
                              y: 0,
                            }}
                            layoutId="active-nav-pill"
                            layout="position"
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 35,
                              mass: 0.8,
                              layout: {
                                type: "spring",
                                stiffness: 500,
                                damping: 35,
                                mass: 0.8,
                              }
                            }}
                            initial={false}
                            animate={{ 
                              y: 0,
                            }}
                            onUpdate={() => {
                              // Force y to 0 on every update
                              if (activePillRef.current) {
                                activePillRef.current.style.transform = activePillRef.current.style.transform?.replace(/translateY\([^)]*\)/g, '') || '';
                                activePillRef.current.style.transform += ' translateY(0px)';
                              }
                            }}
                          />
                        )}
                        
                        {/* Content Container */}
                        <motion.div
                          className="relative flex items-center gap-2 z-10"
                          animate={{
                            paddingLeft: isActive ? '16px' : '8px',
                            paddingRight: isActive ? '16px' : '8px',
                            paddingTop: isActive ? '10px' : '8px',
                            paddingBottom: isActive ? '10px' : '8px',
                          }}
                          transition={{
                            duration: 0.3,
                            ease: [0.25, 0.1, 0.25, 1],
                          }}
                          layout={false}
                        >
                        <motion.div
                          className="w-5 h-5 flex-shrink-0"
                          animate={{
                            color: isActive ? 'var(--blue-primary)' : '#FFFFFF',
                          }}
                          transition={{
                            duration: 0.3,
                            ease: 'easeInOut',
                          }}
                        >
                          {item.icon(isActive)}
                        </motion.div>
                        
                        {/* Label - แสดงเมื่อ active with fade animation */}
                        <AnimatePresence mode="wait">
                          {isActive && (
                            <motion.span
                              initial={{ opacity: 0, width: 0, x: -8 }}
                              animate={{ 
                                opacity: 1, 
                                width: 'auto',
                                x: 0
                              }}
                              exit={{ 
                                opacity: 0, 
                                width: 0,
                                x: -8
                              }}
                              transition={{
                                opacity: { duration: 0.25, ease: 'easeInOut' },
                                width: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
                                x: { duration: 0.25, ease: 'easeOut' },
                              }}
                              className="text-sm font-semibold whitespace-nowrap"
                              style={{ color: 'var(--blue-primary)' }}
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </AnimatePresence>
                        </motion.div>
                      </div>
                    </div>
                  </NavLink>
                );
              })}
            </LayoutGroup>
          </div>
        </div>
      </div>
    </nav>
  );

  // Use portal to render directly to body to avoid any parent transform issues
  if (typeof window !== 'undefined') {
    return createPortal(navContent, document.body);
  }
  
  return navContent;
};
