import { useState, useEffect } from 'react';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginRequiredModal } from '../components/ui/LoginRequiredModal';

const formatThaiDate = (date: Date) => {
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const year = date.getFullYear() + 543; // Convert to Buddhist era
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} น.`;
  return `${day} ${month} ${year} ${timeStr}`;
};

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleComplaintClick = () => {
    if (!user || !token) {
      setShowLoginModal(true);
      return;
    }
    navigate('/complaints/new');
  };

  const handleLoginConfirm = () => {
    setShowLoginModal(false);
    navigate('/login');
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <MobileLayout 
        contentPaddingTop="pt-20"
        contentPaddingX="px-0"
      >
        <div className="w-full">
          {/* Welcome Section */}
          <div className="px-6 py-6">
            <div className="mb-2">
              <div className="text-2xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent">
                สวัสดี, {user?.name || 'ผู้ใช้'}
              </div>
              <div className="text-sm text-slate-500 mt-1 font-medium">{formatThaiDate(currentTime)}</div>
            </div>
          </div>

          {/* Main Action - Modern Button with Enhanced Shadow */}
          <div className="px-6 py-8">
            <button 
              onClick={handleComplaintClick}
              className="group relative w-full bg-gradient-to-r from-primary-600 via-primary-500 to-secondary-500 hover:from-primary-700 hover:via-primary-600 hover:to-secondary-600 text-white font-bold text-lg py-5 rounded-2xl transition-all duration-300 shadow-2xl shadow-primary-500/40 hover:shadow-primary-500/60 flex items-center justify-center gap-3 active:scale-[0.98] overflow-hidden"
            >
              {/* Shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 relative z-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="relative z-10">แจ้งเรื่องร้องเรียน</span>
            </button>
          </div>

          {/* Quick Stats - Modern Cards */}
          <div className="px-6 pb-6">
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-4">บริการด่วน</div>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/services')}
                className="group w-full text-left bg-white/80 backdrop-blur-xl border border-slate-200/60 p-5 rounded-2xl hover:bg-white hover:shadow-xl hover:shadow-primary-500/10 transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative w-14 h-14 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-base mb-0.5">ติดตามสถานะ</div>
                    <div className="text-xs text-slate-500">ตรวจสอบความคืบหน้า</div>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all duration-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>

              <button
                onClick={() => navigate('/complaints')}
                className="group w-full text-left bg-white/80 backdrop-blur-xl border border-slate-200/60 p-5 rounded-2xl hover:bg-white hover:shadow-xl hover:shadow-secondary-500/10 transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary-500 to-primary-500 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative w-14 h-14 bg-gradient-to-br from-secondary-500 to-primary-500 rounded-2xl flex items-center justify-center shadow-lg shadow-secondary-500/30">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-base mb-0.5">ตู้จดหมาย</div>
                    <div className="text-xs text-slate-500">ดูเรื่องร้องเรียนทั้งหมด</div>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-400 group-hover:text-secondary-500 group-hover:translate-x-1 transition-all duration-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </MobileLayout>

      {/* Login Required Modal */}
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onConfirm={handleLoginConfirm}
        message="คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถแจ้งเรื่องร้องเรียนได้"
      />
    </>
  );
};
