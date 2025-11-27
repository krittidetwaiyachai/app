import type { Complaint } from '../../types/complaint';
import { StatusBadge } from '../badges/StatusBadge';
import { formatDate, translatePriority } from '../../utils/format';

export const ComplaintListItem = ({
  item,
  onClick,
}: {
  item: Complaint & { categoryName?: string };
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="w-full text-left bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition"
  >
    <div className="flex justify-between items-start gap-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-sm line-clamp-2">{item.title}</h3>
        </div>
        <p className="text-xs text-slate-600 line-clamp-2 mt-1">{item.description}</p>
        <div className="text-[11px] text-slate-500 mt-1">
          <span className="font-medium text-slate-600">รหัสอ้างอิง:</span> {item.id.slice(0, 8).toUpperCase()}
        </div>
        <div className="text-[11px] text-slate-500 mt-1">อัปเดต: {formatDate(item.updatedAt)}</div>
      </div>
      <StatusBadge status={item.status} />
    </div>
    <div className="flex flex-wrap gap-2 mt-3 text-[11px] text-slate-600">
      <span className="px-2 py-1 bg-slate-100 rounded-full">เร่งด่วน: {translatePriority(item.priority)}</span>
      <span className="px-2 py-1 bg-slate-100 rounded-full">ประเภท: {item.categoryName}</span>
    </div>
  </button>
);
