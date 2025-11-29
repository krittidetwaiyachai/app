import { NavLink, useLocation } from 'react-router-dom';
import { motion, LayoutGroup } from 'framer-motion';

const items = [
  { 
    to: '/dashboard', 
    label: 'หน้าหลัก', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
      </svg>
    )
  },
  { 
    to: '/complaints', 
    label: 'ตู้จดหมาย', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    )
  },
  { 
    to: '/services', 
    label: 'บริการ', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    )
  },
  { 
    to: '/profile', 
    label: 'บัญชี', 
    icon: (active: boolean) => (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    )
  },
];

export const BottomNav = () => {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-4 px-4">
      <div className="relative max-w-2xl mx-auto">
        {/* Floating container with elevated shadow */}
        <div className="relative bg-white/90 backdrop-blur-2xl rounded-3xl border border-slate-200/60 shadow-[0_-8px_32px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.05)]">
          {/* Enhanced gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/60 to-white/40 rounded-3xl pointer-events-none" />
          
          {/* Subtle inner glow */}
          <div className="absolute inset-0 bg-gradient-to-t from-primary-500/5 via-transparent to-transparent rounded-3xl pointer-events-none" />
          
          <div className="relative flex justify-around items-center h-20 px-2">
        <LayoutGroup>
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
                className="relative flex flex-col items-center justify-center gap-1.5 flex-1 h-full transition-all duration-300 group"
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500 rounded-full"
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                
                <motion.div
                  className={`relative flex flex-col items-center gap-1.5 ${
                    isActive 
                      ? 'text-primary-600' 
                      : 'text-slate-500 group-hover:text-slate-700'
                  } transition-all duration-300`}
                  whileTap={{ scale: 0.9 }}
                >
                  <motion.div 
                    className={`relative p-2 rounded-2xl transition-all duration-300 ${
                      isActive 
                        ? 'bg-gradient-to-br from-primary-50 to-secondary-50 shadow-lg shadow-primary-500/20' 
                        : 'group-hover:bg-slate-100/50'
                    }`}
                    animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    {item.to === '/complaints' ? (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={isActive ? "currentColor" : "none"} stroke="currentColor" strokeWidth={isActive ? 0 : 2} className="w-5 h-5">
                        <path fillRule="evenodd" d="M5.625 1.5H9a3.75 3.75 0 013.75 3.75v1.875c0 1.036.84 1.875 1.875 1.875H16.5a3.75 3.75 0 013.75 3.75v7.875c0 1.035-.84 1.875-1.875 1.875H5.625a1.875 1.875 0 01-1.875-1.875V3.375c0-1.036.84-1.875 1.875-1.875zM12.75 12a.75.75 0 00-1.5 0v2.25H9a.75.75 0 000 1.5h2.25V18a.75.75 0 001.5 0v-2.25H15a.75.75 0 000-1.5h-2.25V12z" clipRule="evenodd" />
                        <path d="M14.25 5.25a5.23 5.23 0 00-1.279-3.434 9.768 9.768 0 016.963 6.963A5.23 5.23 0 0016.5 7.5h-1.875a.375.375 0 01-.375-.375V5.25z" />
                      </svg>
                    ) : (
                      <div className="w-5 h-5">
                        {item.icon(isActive)}
                      </div>
                    )}
                  </motion.div>
                  <span className={`text-[10px] font-semibold tracking-wide transition-all duration-300 ${
                    isActive ? 'scale-105' : ''
                  }`}>
                    {item.label}
                  </span>
                </motion.div>
              </NavLink>
            );
          })}
        </LayoutGroup>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Force update
