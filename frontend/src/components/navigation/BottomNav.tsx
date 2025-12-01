import { NavLink, useLocation } from 'react-router-dom';
import { LayoutGroup, motion } from 'framer-motion';

type NavItem = {
  to: string;
  label: string;
  icon: (active: boolean) => JSX.Element;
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
    label: 'ค้นหา',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="5" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
        <path d="m15.5 15.5 3 3" strokeLinecap="round" className={active ? 'text-[#0B6CFF]' : 'text-white'} />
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
        <LayoutGroup id="bottom-nav" initial={false}>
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
                  className="relative flex items-center justify-center h-[52px] rounded-full px-5 w-full"
                  whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.9 }}
                    layout
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full"
                        style={{
                          backgroundColor: '#ffffff',
                          boxShadow: '0 10px 24px rgba(11,108,255,0.35)',
                          zIndex: 1,
                        }}
                        initial={{ opacity: 1, scale: 1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 260, damping: 26, mass: 1 }}
                      />
                    )}
                    <div className="relative flex items-center justify-center gap-2 z-10 w-full">
                      <span className={active ? 'text-[#0B6CFF]' : 'text-white'}>{item.icon(active)}</span>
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
