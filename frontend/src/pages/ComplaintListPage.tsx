import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useMemo } from 'react';
import { getComplaints } from '../api/complaintApi';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import type { Complaint } from '../types/complaint';

const READ_STORAGE_KEY = 'complaint-read-ids';

const getReadIds = (): Set<string> => {
  try {
    const stored = localStorage.getItem(READ_STORAGE_KEY);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

const markAsRead = (id: string) => {
  const readIds = getReadIds();
  readIds.add(id);
  localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(Array.from(readIds)));
};

export const ComplaintListPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [readIds, setReadIds] = useState<Set<string>>(getReadIds());
  
  const filterStatus = searchParams.get('status') || null;
  const filterType = searchParams.get('type') || null; // 'new', 'unread', 'all'

  useEffect(() => {
    loadComplaints();
  }, []);

  useEffect(() => {
    // Reload readIds when navigating back
    setReadIds(getReadIds());
  }, [searchParams]);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      const response = await getComplaints({ limit: 100 });
      setComplaints(response.items);
    } catch (error) {
      console.error('Failed to load complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter complaints based on selected filter
  const filteredComplaints = useMemo(() => {
    let filtered = [...complaints];

    // Filter by type
    if (filterType === 'new' || filterType === 'unread') {
      // จดหมายใหม่ และ รออ่าน = OPEN status ที่ยังไม่ได้อ่าน
      filtered = filtered.filter(c => c.status === 'OPEN' && !readIds.has(c.id));
    } else if (filterType === 'all') {
      // จดหมายทั้งหมด = ทุกอย่างที่อ่านแล้ว
      filtered = filtered.filter(c => readIds.has(c.id));
    } else if (filterStatus) {
      // Filter by status
      filtered = filtered.filter(c => c.status === filterStatus);
    }

    return filtered;
  }, [complaints, filterStatus, filterType, readIds]);

  // Calculate KPI
  const kpi = useMemo(() => {
    const newUnread = complaints.filter(c => c.status === 'OPEN' && !readIds.has(c.id)).length;
    const inProgress = complaints.filter(c => c.status === 'IN_PROGRESS').length;
    const resolved = complaints.filter(c => c.status === 'RESOLVED').length;
    const closed = complaints.filter(c => c.status === 'CLOSED').length;
    const allRead = complaints.filter(c => readIds.has(c.id)).length;

    return {
      new: newUnread,
      unread: newUnread, // รออ่าน = จดหมายใหม่
      inProgress,
      resolved,
      closed,
      all: allRead, // จดหมายทั้งหมด
    };
  }, [complaints, readIds]);

  const handleComplaintClick = (complaint: Complaint) => {
    // Mark as read when clicked
    if (!readIds.has(complaint.id)) {
      markAsRead(complaint.id);
      setReadIds(new Set([...readIds, complaint.id]));
    }
    navigate(`/complaints/${complaint.id}`);
  };

  const MailboxCard = ({ 
    title, 
    count, 
    onClick,
    active = false
  }: { 
    title: string; 
    count: number; 
    onClick?: () => void;
    active?: boolean;
  }) => (
    <button
      onClick={onClick}
      className={`group w-full text-left rounded-2xl p-5 hover:shadow-xl transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5 ${
        active ? 'glass-strong border-2 border-[#1A73E8]/50' : 'glass'
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
          <div className="relative w-12 h-12 bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] rounded-2xl flex items-center justify-center shadow-lg shadow-[#1A73E8]/30">
            <svg viewBox="0 0 100 100" className="w-6 h-6">
              <path d="M20 40 L50 20 L80 40 V80 H20 Z" fill="white" />
              <rect x="30" y="50" width="40" height="5" rx="2" fill="#1A73E8" />
              <rect x="15" y="80" width="70" height="8" rx="2" fill="#1A73E8" />
            </svg>
          </div>
        </div>
        <div>
          <div className="font-bold text-sm mb-0.5" style={{ color: '#0A2342' }}>{title}</div>
          <div className="text-xs" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>{count} ฉบับ</div>
        </div>
      </div>
      <div className="text-2xl font-bold text-gradient-primary">{count}</div>
    </button>
  );

  const handleCardClick = (type: string | null, status: string | null) => {
    const params = new URLSearchParams();
    if (type) {
      params.set('type', type);
    } else if (status) {
      params.set('status', status);
    }
    setSearchParams(params);
  };

  return (
    <MobileLayout 
      variant="profile"
      sheetMarginTop="pt-[30px]"
      headerHeight="h-[180px]"
    >
      {/* Custom Header */}
      <div className="flex flex-col justify-start px-6 pb-4 relative z-20">
        <div className="glass rounded-2xl p-4 mb-4">
          <div className="text-sm font-medium mb-1" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ส่วนบุคคล</div>
          <h1 className="text-xl font-bold text-gradient-primary">ตู้จดหมาย</h1>
          <p className="text-sm mt-1" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ของฉัน</p>
        </div>
      </div>

      {/* Main Content Sheet */}
      <div className="glass-strong rounded-t-[30px] min-h-[calc(100vh-100px)] p-6" style={{ boxShadow: 'none', border: 'none' }}>
        {/* Mailbox Cards */}
        <div className="space-y-3 mb-6">
          <MailboxCard 
            title="จดหมายใหม่" 
            count={kpi.new}
            onClick={() => handleCardClick('new', null)}
            active={filterType === 'new'}
          />
          <MailboxCard 
            title="รออ่าน" 
            count={kpi.unread}
            onClick={() => handleCardClick('unread', null)}
            active={filterType === 'unread'}
          />
          <MailboxCard 
            title="รอพิจารณา" 
            count={kpi.inProgress}
            onClick={() => handleCardClick(null, 'IN_PROGRESS')}
            active={filterStatus === 'IN_PROGRESS'}
          />
          <MailboxCard 
            title="แก้ไขแล้ว" 
            count={kpi.resolved}
            onClick={() => handleCardClick(null, 'RESOLVED')}
            active={filterStatus === 'RESOLVED'}
          />
          <MailboxCard 
            title="ปิดแล้ว" 
            count={kpi.closed}
            onClick={() => handleCardClick(null, 'CLOSED')}
            active={filterStatus === 'CLOSED'}
          />
          <MailboxCard 
            title="จดหมายทั้งหมด" 
            count={kpi.all}
            onClick={() => handleCardClick('all', null)}
            active={filterType === 'all'}
          />
        </div>

        {/* Complaint List - แสดงเมื่อมี filter */}
        {(filterStatus || filterType) && !loading && filteredComplaints.length > 0 && (
          <div className="mb-4">
            <div className="space-y-3">
              {filteredComplaints.map((complaint) => (
                <ComplaintListItem
                  key={complaint.id}
                  complaint={complaint}
                  onClick={() => handleComplaintClick(complaint)}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </MobileLayout>
  );
};
