import { useState } from 'react';
import type { Complaint } from '../../types/complaint';
import { StatusBadge } from '../badges/StatusBadge';
import { formatDate, translatePriority } from '../../utils/format';
import { ImageGallery } from '../ui/ImageGallery';
import { getSLAStatus, getRemainingHours, formatSLAHours } from '../../utils/sla';

export const ComplaintListItem = ({
  item,
  complaint,
  onClick,
}: {
  item?: Complaint & { categoryName?: string; attachments?: { id: string; fileUrl: string; fileType: string }[] };
  complaint?: Complaint & { categoryName?: string; attachments?: { id: string; fileUrl: string; fileType: string }[] };
  onClick: () => void;
}) => {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  
  const data = complaint || item;
  if (!data) return null;

  const hasImages = data.attachments && data.attachments.length > 0;

  const handleImageClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    setGalleryIndex(index);
    setIsGalleryOpen(true);
  };

  return (
    <>
      <button
        onClick={onClick}
        className="group relative w-full text-left glass rounded-3xl px-6 py-5 sm:px-8 sm:py-6 border border-white/35 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue-primary)]/40 transition-all"
      >
        <span className="absolute inset-y-5 left-5 w-1 rounded-full bg-gradient-to-b from-[var(--blue-primary)] to-[var(--blue-accent)]" aria-hidden />
        <div className="min-w-0 flex-1 pl-6">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-400">
                  #{data.id.slice(0, 8).toUpperCase()}
                </p>
                {data.isOverdue && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500 text-white animate-pulse">
                    เกินกำหนด
                  </span>
                )}
                {!data.isOverdue && data.dueDate && getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning' && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500 text-white">
                    ใกล้กำหนด
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-lg text-[var(--blue-dark)] line-clamp-2">{data.title}</h3>
            </div>
            <StatusBadge status={data.status} />
          </div>
          <p className="text-sm text-slate-600 line-clamp-3 mb-3">{data.description}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--blue-primary-soft)] text-[var(--blue-dark)]">
              เร่งด่วน: {translatePriority(data.priority)}
            </span>
            {data.categoryName && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/60 text-[var(--blue-dark)]">
                ประเภท: {data.categoryName}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-[var(--blue-primary)]">
                <path d="M5 2a1 1 0 00-1 1v1h12V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1H5z" />
                <path fillRule="evenodd" d="M3 7.5A1.5 1.5 0 014.5 6h11A1.5 1.5 0 0117 7.5v8.75A1.75 1.75 0 0115.25 18H4.75A1.75 1.75 0 013 16.25V7.5zm3 2a.5.5 0 00-.5.5V12a.5.5 0 001 0V10h3v2a.5.5 0 001 0V10h3v2a.5.5 0 001 0V10a.5.5 0 00-.5-.5H6z" clipRule="evenodd" />
              </svg>
              อัปเดต: {formatDate(data.updatedAt)}
            </span>
            {data.dueDate && (data.status === 'OPEN' || data.status === 'IN_PROGRESS') && (
              <span className={`flex items-center gap-1 font-semibold ${
                data.isOverdue ? 'text-red-600' : 
                getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning' ? 'text-orange-600' : 
                'text-slate-600'
              }`}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {data.isOverdue ? 'เกินกำหนด' : `เหลือ ${formatSLAHours(getRemainingHours(data.dueDate))}`}
              </span>
            )}
            <span className="flex items-center gap-1 font-mono text-[var(--blue-dark)]/70">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5 text-[var(--blue-primary)]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 17l-4 4m0 0l-4-4m4 4V3" />
              </svg>
              {data.departmentName || 'ไม่ระบุ'}
            </span>
          </div>
          {hasImages && (
            <button
              onClick={(e) => handleImageClick(e, 0)}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] text-white text-xs font-semibold shadow-soft hover:shadow-large transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 3.182l-5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 3.182l-1.409 1.409m-1.5-1.5l-1.409 1.409a2.25 2.25 0 01-3.182-3.182l1.409-1.409M6.75 21H3.375c-.621 0-1.125-.504-1.125-1.125V16.5m13.5 4.5H9.75m-4.5 0V9.75m0 0H6m-2.25 0h2.25M6 9.75H3.375c-.621 0-1.125.504-1.125 1.125v6.75c0 .621.504 1.125 1.125 1.125H6m0 0h2.25m-2.25 0v-6.75m0 6.75v6.75m0 0h2.25m-2.25 0H9.75m0 0v-6.75m0 6.75v6.75m0 0h2.25m-2.25 0H9.75" />
              </svg>
              ดูรูปภาพ ({data.attachments?.length || 0})
            </button>
          )}
        </div>
      </button>

      {hasImages && (
        <ImageGallery
          images={data.attachments || []}
          isOpen={isGalleryOpen}
          onClose={() => setIsGalleryOpen(false)}
          initialIndex={galleryIndex}
        />
      )}
    </>
  );
};
