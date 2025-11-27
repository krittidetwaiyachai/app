import type { Status } from '../../types/complaint';

const colorMap: Record<Status, string> = {
  OPEN: 'bg-red-100 text-red-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-green-100 text-green-700',
  CLOSED: 'bg-slate-100 text-slate-700',
};

const labelMap: Record<Status, string> = {
  OPEN: 'รอดำเนินการ',
  IN_PROGRESS: 'กำลังดำเนินการ',
  RESOLVED: 'แก้ไขเสร็จสิ้น',
  CLOSED: 'ปิดเรื่อง',
};

export const StatusBadge = ({ status }: { status: Status }) => (
  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorMap[status] || 'bg-slate-100'}`}>
    {labelMap[status] || status}
  </span>
);
