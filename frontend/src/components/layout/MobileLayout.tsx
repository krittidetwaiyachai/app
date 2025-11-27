import type { PropsWithChildren, ReactNode } from 'react';


type MobileLayoutProps = PropsWithChildren<{
  customHeader?: ReactNode;
  sheetMarginTop?: string;
  headerHeight?: string;
  variant?: 'default' | 'profile';
  contentPaddingTop?: string;
}>;

export const MobileLayout = ({ 
  children, 
  customHeader, 
  sheetMarginTop = 'mt-[220px]',
  headerHeight = 'h-[280px]',
  variant = 'default',
  contentPaddingTop = 'pt-[300px]'
}: MobileLayoutProps) => {
  const isProfile = variant === 'profile';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative overflow-hidden font-sans">
      {/* Bottom filler so background extends under fixed navbar */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-slate-50 z-0" />
      {/* Header */}
      <div 
        className={`fixed top-0 left-0 w-full ${headerHeight} overflow-hidden
          ${isProfile ? 'z-0' : 'z-30 rounded-b-[32px] shadow-lg'}
          transform-gpu will-change-transform
        `}
        style={{ transform: 'translateZ(0)' }}
      >
        <div className="absolute top-0 left-0 w-full h-full bg-brand-navy" />
        <div 
          className="absolute top-0 right-0 w-[80%] h-full bg-brand-red transform skew-x-[-30deg] translate-x-[20%]" 
        />
        
        {/* Logo/Brand Area */}
        <div className="absolute top-0 left-0 w-full h-full p-4 flex justify-between items-start z-10 pointer-events-none">
          {/* Show Logo if NO custom header AND NOT profile page */}
          {customHeader === undefined && !isProfile && (
            <>
              <div className="text-white pointer-events-auto mt-6 ml-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white/10 p-2 rounded-xl backdrop-blur-sm">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-bold text-2xl leading-none">Prompt</div>
                    <div className="font-bold text-2xl leading-none">Post</div>
                  </div>
                </div>
              </div>
              <div className="text-white pointer-events-auto mt-6 mr-4">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
              </div>
            </>
          )}
        </div>

        {/* Custom Header Content */}
        {customHeader && (
          <div className="absolute top-0 left-0 w-full h-full z-10">
            {customHeader}
          </div>
        )}
      </div>

      {/* Main Content */}
      <main 
        className={`flex-1 pb-24 relative z-10 
          ${isProfile 
            ? `${sheetMarginTop}` 
            : `bg-transparent px-4 ${contentPaddingTop}`
          }
        `}
      >
        {children}
      </main>
      
    </div>
  );
};
