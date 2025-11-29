import type { Status } from '../../types/complaint';

const statusConfig: Record<
  Status,
  {
    label: string;
    classes: string;
    dot: string;
  }
> = {
  OPEN: {
    label: 'รอดำเนินการ',
    classes: 'bg-gradient-to-r from-[#FFE3E3]/80 to-white text-[#B42318] border border-[#FECACA]/70 shadow-[0_10px_25px_rgba(244,63,94,0.15)]',
    dot: 'bg-[#F43F5E]',
  },
  IN_PROGRESS: {
    label: 'กำลังดำเนินการ',
    classes: 'bg-gradient-to-r from-[#FFF4E1]/80 to-white text-[#B45309] border border-[#FCD34D]/70 shadow-[0_10px_25px_rgba(249,115,22,0.12)]',
    dot: 'bg-[#F97316]',
  },
  RESOLVED: {
    label: 'แก้ไขเสร็จสิ้น',
    classes: 'bg-gradient-to-r from-[#E0FBE2]/80 to-white text-[#047857] border border-[#6EE7B7]/60 shadow-[0_10px_25px_rgba(16,185,129,0.18)]',
    dot: 'bg-[#10B981]',
  },
  CLOSED: {
    label: 'ปิดเรื่อง',
    classes: 'bg-gradient-to-r from-[#E2E8F0]/80 to-white text-[#0F172A] border border-[#CBD5F5]/70 shadow-[0_10px_25px_rgba(15,23,42,0.12)]',
    dot: 'bg-[#0F172A]',
  },
};

const fallback = {
  label: 'ไม่ระบุ',
  classes: 'bg-white/80 border border-white/60 text-[var(--blue-dark)]',
  dot: 'bg-[var(--blue-primary)]',
};

export const StatusBadge = ({ status }: { status: Status }) => {
  const config = statusConfig[status] || fallback;

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wide ${config.classes}`}>
      <span className={`w-2 h-2 rounded-full ${config.dot}`} aria-hidden />
      {config.label}
    </span>
  );
};
