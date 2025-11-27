import { useState, useEffect } from 'react';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import dashboardBackground from '../assets/backgrounds/dashboard-background.webp';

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
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <MobileLayout 
      headerHeight="h-[120px]"
      contentPaddingTop="pt-[140px]"
    >
      <div 
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${dashboardBackground})`,
        }}
      ></div>
      
      <div className="relative -mx-4 flex flex-col" style={{ minHeight: 'calc(100vh - 140px)' }}>

        <div className="relative z-10 flex flex-col" style={{ minHeight: 'calc(100vh - 140px)' }}>
          {/* Welcome Section */}
          <div className="px-6 py-8 space-y-2">
            <div className="text-3xl font-bold text-slate-800">สวัสดี</div>
            <div className="text-2xl font-bold text-slate-800">คุณ{user?.name || 'ผู้ใช้'}</div>
            <div className="text-sm text-slate-600 mt-2">{formatThaiDate(currentTime)}</div>
          </div>

          {/* Complaint Card */}
          <div className="bg-slate-100 rounded-t-3xl flex-1 p-6 shadow-xl relative overflow-hidden w-full -mt-4" style={{ minHeight: 'calc(100vh - 140px - 120px)', marginBottom: 0 }}>
            {/* Curved decorative elements */}
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-pink-200 rounded-full blur-2xl opacity-40 transform translate-x-1/4 translate-y-1/4"></div>
            
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="text-brand-navy font-bold text-lg mb-1">แจ้งเรื่องร้องเรียน</div>
                  <div className="text-slate-500 text-sm">ส่งเรื่องถึงเจ้าหน้าที่โดยตรง</div>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-2xl ml-4">
                  📢
                </div>
              </div>
              <button 
                onClick={() => navigate('/complaints/new')}
                className="w-full bg-brand-red text-white px-6 py-3 rounded-full font-semibold text-base hover:bg-red-600 transition-colors shadow-md mt-4"
              >
                เริ่มแจ้งเรื่อง
              </button>
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
};
