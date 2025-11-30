import type { PropsWithChildren, ReactNode } from 'react';
import { TopNav } from '../navigation/TopNav';

type MobileLayoutProps = PropsWithChildren<{
  customHeader?: ReactNode;
  sheetMarginTop?: string;
  headerHeight?: string;
  variant?: 'default' | 'profile';
  contentPaddingTop?: string;
  contentPaddingX?: string;
  showTopNav?: boolean;
}>;

export const MobileLayout = ({ 
  children, 
  customHeader, 
  sheetMarginTop = 'mt-[220px]',
  headerHeight = 'h-[280px]',
  variant = 'default',
  contentPaddingTop = 'pt-[300px]',
  contentPaddingX = 'px-4',
  showTopNav = true
}: MobileLayoutProps) => {
  const isProfile = variant === 'profile';

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden font-sans text-[var(--blue-dark)] bg-[var(--surface-base)]">
      {/* Layered glass gradient background */}
      <div className="absolute inset-0 -z-10" style={{ willChange: 'transform', transform: 'translateZ(0)' }}>
        <div className="absolute inset-0 bg-[var(--surface-base)]" />
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[85vw] h-[45vh] bg-gradient-to-br from-[rgba(26,115,232,0.25)] via-transparent to-transparent blur-[100px]" style={{ willChange: 'transform', transform: 'translateZ(0)' }} />
        <div className="absolute bottom-[-5%] right-0 w-[60vw] h-[35vh] bg-gradient-to-tr from-[rgba(54,209,249,0.15)] via-transparent to-transparent blur-[80px]" style={{ willChange: 'transform', transform: 'translateZ(0)' }} />
      </div>
      
      {/* Modern Top Navigation */}
      {showTopNav && <TopNav />}
      
      {/* Header - Modern Glassmorphism Design (for custom headers) */}
      {customHeader && (
        <div 
          className={`fixed top-16 left-0 w-full ${headerHeight} overflow-hidden z-30
            transform-gpu will-change-transform
          `}
          style={{ transform: 'translateZ(0)' }}
        >
          {/* Glassmorphism background */}
          <div className="absolute inset-0 bg-white/70 backdrop-blur-2xl border-b border-slate-200/60 shadow-sm" />
          
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/60 to-transparent pointer-events-none" />
          
          {/* Custom Header Content */}
          <div className="absolute top-0 left-0 w-full h-full z-10">
            {customHeader}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main 
        className={`flex-1 pb-32 relative z-10 
          ${isProfile 
            ? `${sheetMarginTop}` 
            : showTopNav && !customHeader
              ? `bg-transparent ${contentPaddingX} pt-24`
              : customHeader
                ? `bg-transparent ${contentPaddingX} ${contentPaddingTop}`
                : `bg-transparent ${contentPaddingX} ${contentPaddingTop}`
          }
        `}
        style={{ willChange: 'transform', transform: 'translateZ(0)' }}
      >
        {children}
      </main>
      
    </div>
  );
};
