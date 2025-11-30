import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAssignedComplaints, getOfficerStats } from '../api/statsApi';
import { MobileLayout } from '../components/layout/MobileLayout';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import { useAuth } from '../hooks/useAuth';

export const AssignedComplaintsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ['assigned-complaints'],
    queryFn: getAssignedComplaints,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  const { data: stats } = useQuery({
    queryKey: ['officer-stats-assigned', user?.id],
    queryFn: () => getOfficerStats(user?.id || ''),
    enabled: !!user?.id,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  return (
    <MobileLayout
      contentPaddingTop="pt-20"
    >
      <div className="w-full px-0">
        <div className="border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4">
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white hover:bg-blue-100 text-blue-600 transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">งานที่ได้รับมอบหมาย</h1>
              <p className="text-xs text-blue-700">{complaints.length} รายการ</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-b-2 border-blue-100">
          <div className="flex gap-3">
            <div className="flex-1 bg-gradient-to-br from-blue-50 to-cyan-50 border-l-4 border-blue-500 p-3 rounded-r-lg">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">{stats?.assigned ?? 0}</div>
              <div className="text-xs font-medium text-blue-700">ได้รับมอบหมาย</div>
            </div>
            <div className="flex-1 bg-gradient-to-br from-orange-50 to-red-50 border-l-4 border-orange-500 p-3 rounded-r-lg">
              <div className="text-2xl font-bold text-orange-600 mb-1">{stats?.urgent ?? 0}</div>
              <div className="text-xs font-medium text-orange-700">งานด่วน</div>
            </div>
            <div className="flex-1 bg-gradient-to-br from-cyan-50 to-blue-50 border-l-4 border-cyan-500 p-3 rounded-r-lg">
              <div className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-1">{stats?.completed ?? 0}</div>
              <div className="text-xs font-medium text-cyan-700">เสร็จสิ้น</div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4">
          {isLoading ? (
            <div className="text-center py-12 text-slate-400 text-sm">กำลังโหลด...</div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex justify-center mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 text-slate-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-1">ไม่มีงานที่ได้รับมอบหมาย</h3>
              <p className="text-sm text-slate-500">คุณยังไม่มีงานที่ต้องดำเนินการในขณะนี้</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {complaints.map((complaint) => (
                <ComplaintListItem
                  key={complaint.id}
                  item={complaint}
                  onClick={() => navigate(`/complaints/${complaint.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileLayout>
  );
};
