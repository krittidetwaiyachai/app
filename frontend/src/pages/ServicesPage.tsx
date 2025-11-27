import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import dashboardBackground from '../assets/backgrounds/dashboard-background.webp';

export const ServicesPage = () => {
  const navigate = useNavigate();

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

        <div className="relative z-10 flex flex-col space-y-4">
          {/* Outer Card - Track Status */}
          <div className="bg-white rounded-3xl p-4 shadow-lg relative overflow-hidden w-full">
            {/* Inner Card - Track Status */}
            <div className="mb-4">
              <div className="text-xl font-bold text-brand-navy"> • ติดตามสถานะ</div>
            </div>

            <div 
              onClick={() => navigate('/track-status')}
              className="bg-white rounded-3xl p-4 shadow-lg flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center border border-green-200 flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-green-600">
                  <path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="font-bold text-brand-navy text-base mb-1">ติดตามสถานะ</div>
                <div className="text-sm text-slate-500">ตรวจสอบความคืบหน้า</div>
              </div>
            </div>
          </div>

          {/* Outer Card - Complaint */}
          <div className="bg-white rounded-3xl p-4 shadow-lg relative overflow-hidden w-full">
            {/* Header Section */}
            <div className="mb-4">
              <div className="text-xl font-bold text-brand-navy">• แจ้งเรื่องร้องเรียน</div>
            </div>

            {/* Inner Card - Complaint */}
            <div 
              onClick={() => navigate('/complaints/new')}
              className="bg-white rounded-3xl p-4 shadow-lg flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center border border-red-200 flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-6 h-6 text-red-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="font-bold text-brand-navy text-base mb-1">แจ้งเรื่องร้องเรียน</div>
                <div className="text-sm text-slate-500">ส่งเรื่องถึงเจ้าหน้าที่โดยตรง</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MobileLayout>
  );
};
