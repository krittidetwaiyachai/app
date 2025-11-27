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
  });

  const { data: stats } = useQuery({
    queryKey: ['officer-stats-assigned', user?.id],
    queryFn: () => getOfficerStats(user?.id || ''),
    enabled: !!user?.id,
  });

  return (
    <MobileLayout
      headerHeight="h-[120px]"
      contentPaddingTop="pt-[140px]"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="text-slate-500 hover:text-brand-navy transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>
          <div>
            <h1 className="text-2xl font-bold text-brand-navy">งานที่ได้รับมอบหมาย</h1>
            <p className="text-slate-500 text-sm">{complaints.length} รายการ</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="text-3xl font-bold text-brand-navy mb-1">{stats?.assigned ?? 0}</div>
            <div className="text-sm text-slate-500">งานที่ได้รับมอบหมาย</div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
            <div className="text-3xl font-bold text-brand-red mb-1">{stats?.urgent ?? 0}</div>
            <div className="text-sm text-slate-500">งานด่วน (SLA)</div>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 col-span-2">
            <div className="text-3xl font-bold text-green-600 mb-1">{stats?.completed ?? 0}</div>
            <div className="text-sm text-slate-500">งานที่เสร็จสิ้น</div>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-slate-500">กำลังโหลด...</div>
        ) : complaints.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">ไม่มีงานที่ได้รับมอบหมาย</h3>
            <p className="text-slate-500">คุณยังไม่มีงานที่ต้องดำเนินการในขณะนี้</p>
          </div>
        ) : (
          <div className="space-y-3">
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
    </MobileLayout>
  );
};
