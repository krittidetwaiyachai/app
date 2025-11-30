import { useState, useEffect } from 'react';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginRequiredModal } from '../components/ui/LoginRequiredModal';
import { getDashboardSummary, getDashboardByCategory, getDashboardOverdue } from '../api/complaintApi';
import { SimpleBarChart } from '../components/charts/SimpleBarChart';
import { TrendChart } from '../components/charts/TrendChart';
import { HeatmapChart } from '../components/charts/HeatmapChart';
import { PerformanceTable } from '../components/charts/PerformanceTable';

const formatThaiDate = (date: Date) => {
  const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const year = date.getFullYear() + 543;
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
  const [summary, setSummary] = useState({ new: 0, inProgress: 0, resolved: 0, closed: 0 });
  const [byCategory, setByCategory] = useState<{ categoryId: string; name: string; total: number }[]>([]);
  const [overdueCount, setOverdueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (token && user) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [token, user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryData, categoryData, overdueData] = await Promise.all([
        getDashboardSummary(),
        getDashboardByCategory(),
        getDashboardOverdue().catch(() => ({ count: 0 }))
      ]);
      setSummary(summaryData);
      setByCategory(categoryData);
      setOverdueCount(overdueData.count);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const total = summary.new + summary.inProgress + summary.resolved + summary.closed;

  return (
    <>
      <MobileLayout 
        contentPaddingTop="pt-20"
        contentPaddingX="px-4 lg:px-6"
      >
        <div className="w-full max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-6">
            <div className="glass rounded-3xl p-6">
              <div className="mb-2">
                <div className="text-2xl font-bold text-gradient-primary">
                  สวัสดี, {user?.name || 'ผู้ใช้'}
                </div>
                <div className="text-sm font-medium mt-1" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  {formatThaiDate(currentTime)}
                </div>
              </div>
            </div>
          </div>

          {/* Main Action Button */}
          <div className="mb-6">
            <button 
              onClick={handleComplaintClick}
              className="group relative w-full bg-gradient-to-r from-[#1A73E8] via-[#1A73E8] to-[#36D1F9] hover:from-[#0056C9] hover:via-[#1A73E8] hover:to-[#36D1F9] text-white font-bold text-lg py-5 rounded-2xl transition-all duration-300 shadow-lg shadow-[#1A73E8]/40 hover:shadow-[#1A73E8]/60 flex items-center justify-center gap-3 active:scale-[0.98] overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6 relative z-10">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="relative z-10">แจ้งเรื่องร้องเรียน</span>
            </button>
          </div>

          {/* Bento Grid Layout */}
          <div className="bento-grid mb-6">
            {/* XL Block - Dashboard Summary */}
            <div className="bento-card bento-card--xl glass card-hover" style={{ padding: '1rem', paddingBottom: '1rem', minHeight: 'auto' }}>
              <div className="flex items-start justify-between mb-3">
                <h2 className="text-sm font-bold" style={{ color: '#0A2342' }}>ภาพรวมทั้งหมด</h2>
                <button 
                  onClick={() => navigate('/complaints')}
                  className="px-4 py-2 bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
                >
                  ดูทั้งหมด
                </button>
              </div>
              <div className="text-5xl font-bold mb-2 text-gradient-primary">
                {loading ? '...' : total.toLocaleString()}
              </div>
              <div className="text-sm" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                <span>เรื่องร้องเรียนทั้งหมด</span>
              </div>
            </div>

            {/* LG Block - By Category Chart */}
            {byCategory.length > 0 && (
              <div className="bento-card bento-card--lg glass card-hover">
                <h3 className="bento-card__headline mb-3">แยกตามหมวดหมู่</h3>
                <div>
                  <SimpleBarChart 
                    data={byCategory.map(cat => ({ label: cat.name, value: cat.total }))}
                  />
                </div>
              </div>
            )}

            {/* MD Blocks - Status Cards (2x2 Grid) */}
            <div className="grid grid-cols-2 gap-3 lg:col-span-12">
              <div className="bg-white rounded-2xl p-4 border border-slate-200/50">
                <h3 className="text-sm font-semibold mb-2" style={{ color: '#0A2342' }}>ใหม่</h3>
                <div className="text-4xl font-bold mb-2" style={{ color: '#1A73E8' }}>
                  {loading ? '...' : summary.new}
                </div>
                <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  <span>เรื่องร้องเรียนใหม่</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200/50">
                <h3 className="text-sm font-semibold mb-2" style={{ color: '#0A2342' }}>กำลังดำเนินการ</h3>
                <div className="text-4xl font-bold mb-2" style={{ color: '#1A73E8' }}>
                  {loading ? '...' : summary.inProgress}
                </div>
                <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  <span>กำลังดำเนินการ</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200/50">
                <h3 className="text-sm font-semibold mb-2" style={{ color: '#0A2342' }}>แก้ไขแล้ว</h3>
                <div className="text-4xl font-bold mb-2" style={{ color: '#1A73E8' }}>
                  {loading ? '...' : summary.resolved}
                </div>
                <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  <span>แก้ไขแล้ว</span>
                </div>
              </div>

              <div className={`rounded-2xl p-4 border-2 ${
                overdueCount > 0 ? 'bg-red-50 border-red-300' : 'bg-white border-slate-200/50'
              }`}>
                <h3 className="text-sm font-semibold mb-2" style={{ color: '#0A2342' }}>
                  {overdueCount > 0 ? '⚠️ เกินกำหนด' : 'ปิดแล้ว'}
                </h3>
                <div className={`text-4xl font-bold mb-2 ${
                  overdueCount > 0 ? 'text-red-600' : 'text-[#1A73E8]'
                }`}>
                  {loading ? '...' : overdueCount > 0 ? overdueCount : summary.closed}
                </div>
                <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  <span>{overdueCount > 0 ? 'เกินกำหนด SLA' : 'ปิดแล้ว'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Analytics - สำหรับ ADMIN/OFFICER */}
          {(user?.role === 'ADMIN' || user?.role === 'OFFICER') && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  การวิเคราะห์ขั้นสูง
                </div>
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] text-white hover:opacity-90 transition-opacity"
                >
                  {showAdvanced ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              {showAdvanced && (
                <div className="space-y-6">
                  <TrendChart days={30} />
                  <HeatmapChart days={30} />
                  <PerformanceTable />
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          <div className="mb-6">
            <div className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
              บริการด่วน
            </div>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/services')}
                className="group w-full text-left glass rounded-2xl p-5 hover:shadow-xl transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative w-14 h-14 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl flex items-center justify-center shadow-lg shadow-[#1A73E8]/30">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-base mb-0.5" style={{ color: '#0A2342' }}>ติดตามสถานะ</div>
                    <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ตรวจสอบความคืบหน้า</div>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 transition-all duration-300" style={{ color: 'rgba(10, 35, 66, 0.5)' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>

              <button
                onClick={() => navigate('/complaints')}
                className="group w-full text-left glass rounded-2xl p-5 hover:shadow-xl transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#36D1F9] to-[#1A73E8] rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative w-14 h-14 bg-gradient-to-br from-[#36D1F9] to-[#1A73E8] rounded-2xl flex items-center justify-center shadow-lg shadow-[#36D1F9]/30">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-base mb-0.5" style={{ color: '#0A2342' }}>ตู้จดหมาย</div>
                    <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ดูเรื่องร้องเรียนทั้งหมด</div>
                  </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 transition-all duration-300" style={{ color: 'rgba(10, 35, 66, 0.5)' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </MobileLayout>

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onConfirm={handleLoginConfirm}
        message="คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถแจ้งเรื่องร้องเรียนได้"
      />
    </>
  );
};
