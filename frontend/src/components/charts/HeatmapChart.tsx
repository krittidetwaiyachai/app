import { useQuery } from '@tanstack/react-query';
import { getDashboardHeatmap } from '../../api/complaintApi';

interface HeatmapData {
  hourly: Array<{ hour: number; count: number }>;
  locations: Array<{ lat: number; lng: number; count: number }>;
}

export function HeatmapChart({ days = 30 }: { days?: number }) {
  const { data, isLoading } = useQuery<HeatmapData>({
    queryKey: ['dashboard', 'heatmap', days],
    queryFn: () => getDashboardHeatmap(days),
  });

  if (isLoading) {
    return (
      <div className="glass rounded-2xl p-6">
        <div className="h-64 flex items-center justify-center text-slate-500">กำลังโหลด...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass rounded-2xl p-6">
        <h3 className="text-lg font-bold mb-4">Heatmap: ช่วงเวลาที่แจ้งเยอะสุด</h3>
        <div className="h-64 flex items-center justify-center text-slate-500">ไม่มีข้อมูล</div>
      </div>
    );
  }

  const maxCount = Math.max(...data.hourly.map(h => h.count), 1);

  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="text-lg font-bold mb-4">Heatmap: ช่วงเวลาที่แจ้งเยอะสุด ({days} วันล่าสุด)</h3>
      <div className="grid grid-cols-12 gap-2">
        {data.hourly.map((item) => {
          const intensity = item.count / maxCount;
          const bgColor = intensity > 0.7 
            ? 'bg-red-500' 
            : intensity > 0.4 
            ? 'bg-orange-500' 
            : intensity > 0.1 
            ? 'bg-yellow-500' 
            : 'bg-slate-200';
          
          return (
            <div key={item.hour} className="text-center">
              <div
                className={`${bgColor} rounded-lg p-2 mb-1 text-white text-xs font-bold`}
                style={{ opacity: Math.max(intensity, 0.3) }}
                title={`${item.hour}:00 - ${item.count} เรื่อง`}
              >
                {item.count}
              </div>
              <div className="text-[10px] text-slate-600">{item.hour}:00</div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-600">
        <span>ช่วงเวลาที่แจ้งเยอะสุด: {data.hourly.reduce((max, h) => h.count > max.count ? h : max, data.hourly[0])?.hour}:00 น.</span>
        <span>รวม: {data.hourly.reduce((sum, h) => sum + h.count, 0)} เรื่อง</span>
      </div>
    </div>
  );
}

