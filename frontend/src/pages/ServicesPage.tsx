import { useState } from 'react';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginRequiredModal } from '../components/ui/LoginRequiredModal';

export const ServicesPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');

  const handleTrackStatusClick = () => {
    if (!user || !token) {
      setLoginModalMessage('คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถติดตามสถานะได้');
      setShowLoginModal(true);
      return;
    }
    navigate('/track-status');
  };

  const handleComplaintClick = () => {
    if (!user || !token) {
      setLoginModalMessage('คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถแจ้งเรื่องร้องเรียนได้');
      setShowLoginModal(true);
      return;
    }
    navigate('/complaints/new');
  };

  const handleLoginConfirm = () => {
    setShowLoginModal(false);
    navigate('/login');
  };

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
    >
      <div className="w-full px-0">
        <div className="border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">บริการ</h1>
        </div>

        <div className="divide-y-2 divide-blue-100">
          <button
            onClick={handleTrackStatusClick}
            className="w-full text-left px-6 py-5 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all flex items-center justify-between border-l-4 border-transparent hover:border-blue-500 group"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-7 h-7">
                  <path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-lg">ติดตามสถานะ</div>
                <div className="text-sm text-blue-600">ตรวจสอบความคืบหน้า</div>
              </div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-blue-500 group-hover:translate-x-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>

          <button
            onClick={handleComplaintClick}
            className="w-full text-left px-6 py-5 hover:bg-gradient-to-r hover:from-cyan-50 hover:to-blue-50 transition-all flex items-center justify-between border-l-4 border-transparent hover:border-cyan-500 group"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-7 h-7">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <div>
                <div className="font-bold text-slate-900 text-lg">แจ้งเรื่องร้องเรียน</div>
                <div className="text-sm text-cyan-600">ส่งเรื่องถึงเจ้าหน้าที่โดยตรง</div>
              </div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-cyan-500 group-hover:translate-x-1 transition-transform">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Login Required Modal */}
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onConfirm={handleLoginConfirm}
        message={loginModalMessage}
      />
    </MobileLayout>
  );
};
