import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  buttonText?: string;
  onButtonClick?: () => void;
}

export const SuccessModal = ({
  isOpen,
  onClose,
  title = 'ส่งเรื่องสำเร็จ',
  message = 'เรื่องร้องเรียนของคุณถูกส่งเรียบร้อยแล้ว',
  buttonText = 'ตกลง',
  onButtonClick,
}: SuccessModalProps) => {
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      const html = document.documentElement;
      const body = document.body;
      
      // Lock body scroll (only when modal is open)
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.width = '100%';
      body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
      
      return () => {
        // Force restore styles immediately
        body.style.position = '';
        body.style.removeProperty('position');
        body.style.top = '';
        body.style.removeProperty('top');
        body.style.width = '';
        body.style.removeProperty('width');
        body.style.overflow = '';
        body.style.removeProperty('overflow');
        html.style.overflow = '';
        html.style.removeProperty('overflow');
        
        // Restore scroll position with multiple attempts
        const restoreScroll = () => {
          window.scrollTo(0, scrollY);
        };
        requestAnimationFrame(restoreScroll);
        setTimeout(restoreScroll, 0);
        setTimeout(restoreScroll, 10);
        setTimeout(restoreScroll, 50);
      };
    } else {
      // Ensure scroll is enabled when modal is closed
      const body = document.body;
      const html = document.documentElement;
      body.style.position = '';
      body.style.removeProperty('position');
      body.style.top = '';
      body.style.removeProperty('top');
      body.style.width = '';
      body.style.removeProperty('width');
      body.style.overflow = '';
      body.style.removeProperty('overflow');
      html.style.overflow = '';
      html.style.removeProperty('overflow');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleButtonClick = () => {
    if (onButtonClick) {
      onButtonClick();
    } else {
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[99999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
        style={{ animation: 'fadeIn 0.2s ease-out, scaleIn 0.2s ease-out' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Success Icon */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={3}
              stroke="currentColor"
              className="w-10 h-10 text-green-600"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l6 6 9-13.5"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-slate-800 text-center mb-2">
          {title}
        </h2>

        {/* Message */}
        <p className="text-slate-600 text-center mb-6">
          {message}
        </p>

        {/* Button */}
        <button
          onClick={handleButtonClick}
          className="w-full py-3 px-4 rounded-xl bg-gradient-primary hover:opacity-90 text-white font-bold text-sm transition-all transform active:scale-[0.98] shadow-glow"
        >
          {buttonText}
        </button>
      </div>
    </div>,
    document.body
  );
};

