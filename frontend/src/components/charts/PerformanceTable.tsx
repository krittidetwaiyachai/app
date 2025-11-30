import { useQuery } from '@tanstack/react-query';
import { getDashboardPerformance } from '../../api/complaintApi';

interface PerformanceData {
  officerId: string;
  officerName: string;
  department: string | null;
  total: number;
  completed: number;
  inProgress: number;
  overdue: number;
  avgResolutionHours: number | null;
  onTimeRate: number;
}

export function PerformanceTable() {
  const { data, isLoading } = useQuery<PerformanceData[]>({
    queryKey: ['dashboard', 'performance'],
    queryFn: () => getDashboardPerformance(),
  });

  if (isLoading) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="h-64 flex items-center justify-center text-slate-500">กำลังโหลด...</div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="glass rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-4">Performance KPI: จัดอันดับเจ้าหน้าที่</h3>
        <div className="h-64 flex items-center justify-center text-slate-500">ไม่มีข้อมูล</div>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4">Performance KPI: จัดอันดับเจ้าหน้าที่</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-slate-200">
              <th className="text-left p-2">อันดับ</th>
              <th className="text-left p-2">ชื่อ</th>
              <th className="text-center p-2">ทั้งหมด</th>
              <th className="text-center p-2">เสร็จ</th>
              <th className="text-center p-2">กำลังทำ</th>
              <th className="text-center p-2">เกินกำหนด</th>
              <th className="text-center p-2">อัตรา On-Time</th>
              <th className="text-center p-2">เวลาเฉลี่ย</th>
            </tr>
          </thead>
          <tbody>
            {data.map((officer, index) => (
              <tr
                key={officer.officerId}
                className={`border-b border-slate-100 hover:bg-slate-50 ${
                  officer.overdue > 0 ? 'bg-red-50/50' : ''
                }`}
              >
                <td className="p-2">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                    index === 0 ? 'bg-yellow-400 text-yellow-900' :
                    index === 1 ? 'bg-slate-300 text-slate-700' :
                    index === 2 ? 'bg-orange-300 text-orange-900' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {index + 1}
                  </span>
                </td>
                <td className="p-2 font-semibold">{officer.officerName}</td>
                <td className="p-2 text-center">{officer.total}</td>
                <td className="p-2 text-center text-green-600 font-semibold">{officer.completed}</td>
                <td className="p-2 text-center text-blue-600">{officer.inProgress}</td>
                <td className={`p-2 text-center font-bold ${
                  officer.overdue > 0 ? 'text-red-600' : 'text-slate-400'
                }`}>
                  {officer.overdue > 0 ? `⚠️ ${officer.overdue}` : '-'}
                </td>
                <td className="p-2 text-center">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    officer.onTimeRate >= 90 ? 'bg-green-100 text-green-700' :
                    officer.onTimeRate >= 70 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {officer.onTimeRate.toFixed(1)}%
                  </span>
                </td>
                <td className="p-2 text-center text-slate-600">
                  {officer.avgResolutionHours 
                    ? `${Math.round(officer.avgResolutionHours)} ชม.`
                    : '-'
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

