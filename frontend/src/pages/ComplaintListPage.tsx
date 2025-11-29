import { MobileLayout } from '../components/layout/MobileLayout';

export const ComplaintListPage = () => {
  // Static display only — do not increase mailbox numbers on new submissions.
  const kpi = { new: 0, inProgress: 0, resolved: 0, closed: 0 };

  const MailboxCard = ({ title, count }: { title: string; count: number }) => (
    <div className="bg-white border-l-4 border-blue-500 p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-cyan-50 transition-all cursor-pointer group">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg viewBox="0 0 100 100" className="w-8 h-8">
              <path d="M20 40 L50 20 L80 40 V80 H20 Z" fill="white" />
              <rect x="30" y="50" width="40" height="5" rx="2" fill="#3b82f6" />
              <rect x="15" y="80" width="70" height="8" rx="2" fill="#3b82f6" />
            </svg>
          </div>
          <div>
            <div className="font-bold text-slate-900 text-sm">{title}</div>
            <div className="text-xs text-blue-600">{count} ฉบับ</div>
          </div>
        </div>
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{count}</div>
      </div>
    </div>
  );

  return (
    <MobileLayout 
      variant="profile"
      sheetMarginTop="pt-[30px]"
      headerHeight="h-[180px]"
    >
      {/* Custom Header */}
      <div className="flex flex-col justify-start px-6 pb-4 text-blue-900 relative z-20">
        <div className="text-sm font-medium">ส่วนบุคคล</div>
      </div>

      {/* Main Content Sheet */}
      <div className="bg-white rounded-t-[30px] border-t-2 border-blue-200 min-h-[calc(100vh-100px)]">
        <div className="border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">ตู้จดหมาย</h1>
          <p className="text-sm text-blue-700 mt-1">ของฉัน</p>
        </div>

        <div className="divide-y divide-blue-100">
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
