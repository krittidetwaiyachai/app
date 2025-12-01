import { Outlet } from 'react-router-dom';
import { BottomNav } from '../navigation/BottomNav';

export const MainLayout = () => {
  return (
    <div className="min-h-screen relative" style={{ background: 'var(--surface-base)' }}>
      {/* Subtle background pattern with Primary Blue theme */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div 
          className="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl animate-pulse-slow" 
          style={{ 
            background: 'radial-gradient(circle, rgba(26, 115, 232, 0.12), transparent 70%)'
          }} 
        />
        <div 
          className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-3xl animate-pulse-slow" 
          style={{ 
            background: 'radial-gradient(circle, rgba(54, 209, 249, 0.12), transparent 70%)',
            animationDelay: '1s' 
          }} 
        />
      </div>
      
      <div 
        className="w-full max-w-7xl mx-auto relative z-0"
        style={{ 
          paddingBottom: 'calc(80px + env(safe-area-inset-bottom, 0px))',
          minHeight: '100vh'
        }}
      >
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
};
