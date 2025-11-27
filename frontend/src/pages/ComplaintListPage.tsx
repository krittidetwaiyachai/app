import { MobileLayout } from '../components/layout/MobileLayout';

export const ComplaintListPage = () => {
  // Static display only — do not increase mailbox numbers on new submissions.
  const kpi = { new: 0, inProgress: 0, resolved: 0, closed: 0 };

  const MailboxCard = ({ title, count }: { title: string; count: number }) => (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-2 aspect-[4/5]">
      <div className="w-32 h-32 relative">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
          <path d="M20 40 L50 20 L80 40 V80 H20 Z" fill="#EA3323" />
          <rect x="30" y="50" width="40" height="5" rx="2" fill="#1E2958" />
          <rect x="15" y="80" width="70" height="8" rx="2" fill="#1E2958" />
        </svg>
      </div>
      <div className="text-center">
        <div className="font-bold text-slate-800 text-sm">{title}</div>
        <div className="text-xs text-slate-500">{count} ฉบับ</div>
      </div>
    </div>
  );

  return (
    <MobileLayout 
      variant="profile"
      sheetMarginTop="pt-[30px]"
      headerHeight="h-[240px]"
    >
      {/* Custom Header */}
      <div className="flex flex-col justify-start px-6 pb-6 text-white relative z-20">
        <div className="text-xl font-medium opacity-90 mb-1">ส่วนบุคคล</div>
      </div>

      {/* Main Content Sheet */}
      <div className="bg-slate-50/85 backdrop-blur-sm rounded-t-[32px] p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] min-h-[calc(100vh-100px)]">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h1 className="text-2xl font-bold text-brand-navy">ตู้จดหมาย</h1>
            <p className="text-slate-500">ของฉัน</p>
          </div>
          <span className="text-brand-blue text-sm font-medium">
            ดูทั้งหมด
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <MailboxCard title="จดหมายใหม่" count={kpi.new} />
          <MailboxCard title="รออ่าน" count={0} />
          <MailboxCard title="รอพิจารณา" count={kpi.inProgress} />
          <MailboxCard title="รอตอบกลับ" count={0} />
          <MailboxCard title="รอลงนาม" count={0} />
          <MailboxCard title="รอชำระ" count={0} />
        </div>
      </div>
    </MobileLayout>
  );
};
