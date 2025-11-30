import { useQuery } from '@tanstack/react-query';
import { getDashboardTrends } from '../../api/complaintApi';

interface TrendData {
  date: string;
  total: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
}

export function TrendChart({ days = 30 }: { days?: number }) {
  const { data, isLoading } = useQuery<TrendData[]>({
    queryKey: ['dashboard', 'trends', days],
    queryFn: () => getDashboardTrends(days),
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
        <h3 className="text-lg font-bold mb-4">แนวโน้มการแจ้งเรื่อง</h3>
        <div className="h-64 flex items-center justify-center text-slate-500">ไม่มีข้อมูล</div>
      </div>
    );
  }

  const maxTotal = Math.max(...data.map(d => d.total), 1);
  const chartHeight = 200;

  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4">แนวโน้มการแจ้งเรื่อง ({days} วันล่าสุด)</h3>
      <div className="relative h-64">
        <svg viewBox={`0 0 ${data.length * 40} ${chartHeight + 40}`} className="w-full h-full">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <line
              key={ratio}
              x1="0"
              y1={chartHeight * ratio + 20}
              x2={data.length * 40}
              y2={chartHeight * ratio + 20}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}
          
          {/* Trend line */}
          <polyline
            points={data.map((d, i) => `${i * 40 + 20},${chartHeight - (d.total / maxTotal) * chartHeight + 20}`).join(' ')}
            fill="none"
            stroke="#1A73E8"
            strokeWidth="3"
          />
          
          {/* Data points */}
          {data.map((d, i) => (
            <g key={d.date}>
              <circle
                cx={i * 40 + 20}
                cy={chartHeight - (d.total / maxTotal) * chartHeight + 20}
                r="4"
                fill="#1A73E8"
              />
              <text
                x={i * 40 + 20}
                y={chartHeight + 35}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
                transform={`rotate(-45 ${i * 40 + 20} ${chartHeight + 35})`}
              >
                {new Date(d.date).toLocaleDateString('th-TH', { month: 'short', day: 'numeric' })}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
        <span>รวม: {data.reduce((sum, d) => sum + d.total, 0)} เรื่อง</span>
        <span>เฉลี่ย: {Math.round(data.reduce((sum, d) => sum + d.total, 0) / data.length)} เรื่อง/วัน</span>
      </div>
    </div>
  );
}

