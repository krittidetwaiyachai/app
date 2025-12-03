import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect, useMemo, useRef } from 'react';
import { getComplaints } from '../api/complaintApi';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../api/client';
import type { Complaint } from '../types/complaint';

// Use user-specific storage key to track read complaints per user
const getReadStorageKey = (userId: string | null) => {
  return userId ? `complaint-read-ids-${userId}` : 'complaint-read-ids';
};

const getReadIds = (userId: string | null): Set<string> => {
  try {
    const key = getReadStorageKey(userId);
    const stored = localStorage.getItem(key);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

const markAsRead = (id: string, userId: string | null) => {
  const readIds = getReadIds(userId);
  readIds.add(id);
  const key = getReadStorageKey(userId);
  localStorage.setItem(key, JSON.stringify(Array.from(readIds)));
};

export const ComplaintListPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [readIds, setReadIds] = useState<Set<string>>(getReadIds(user?.id || null));
  const [showExportModal, setShowExportModal] = useState(false);
  const mailboxCardsRef = useRef<HTMLDivElement>(null);
  
  const filterStatus = searchParams.get('status') || null;
  const filterType = searchParams.get('type') || null; // 'new', 'unread', 'all'

  useEffect(() => {
    // Only load complaints if user is authenticated
    if (user) {
      loadComplaints();
      // Reload readIds when user changes
      setReadIds(getReadIds(user.id));
    } else {
      setLoading(false);
      setReadIds(new Set());
    }
  }, [user]);

  useEffect(() => {
    // Reload readIds when navigating back or user changes
    if (user) {
      setReadIds(getReadIds(user.id));
    }
  }, [searchParams, user]);

  // Prevent scroll jump when filter changes to avoid navbar animation issues
  useEffect(() => {
    if (filterStatus || filterType) {
      // Save current scroll position
      const currentScroll = window.pageYOffset;
      
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        // Restore scroll position immediately to prevent navbar from being pulled down
        if (Math.abs(window.pageYOffset - currentScroll) > 10) {
          window.scrollTo({
            top: currentScroll,
            behavior: 'auto' // Use instant scroll to prevent animation issues
          });
        }
      });
    }
  }, [filterStatus, filterType]);

  const loadComplaints = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const response = await getComplaints({ limit: 100 });
      setComplaints(response.items);
    } catch (error) {
      console.error('Failed to load complaints:', error);
      // Don't show error if it's just unauthorized (user not logged in)
      if ((error as any)?.response?.status !== 401) {
        console.error('Failed to load complaints:', error);
      }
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
    // Mark as read when clicked (per user)
    if (user && !readIds.has(complaint.id)) {
      markAsRead(complaint.id, user.id);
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
  }) => {
    const getIcon = (title: string) => {
      const iconClass = active ? 'text-white' : 'text-[#1A73E8]';
      const size = 'w-6 h-6';
      
      switch (title) {
        case 'จดหมายใหม่':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          );
        case 'รออ่าน':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          );
        case 'รอพิจารณา':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case 'แก้ไขแล้ว':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case 'ปิดแล้ว':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          );
        case 'ทั้งหมด':
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
            </svg>
          );
        default:
          return (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`${size} ${iconClass}`}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          );
      }
    };

    return (
      <button
        onClick={onClick}
        className={`group w-full text-left rounded-2xl p-4 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${
          active 
            ? 'bg-gradient-to-br from-[#1A73E8] to-[#36D1F9] text-white border-2 border-white/30' 
            : 'bg-white border-2 border-slate-200 hover:border-[#1A73E8]/30'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center justify-center w-8 h-8">
            {getIcon(title)}
          </div>
          <div className={`text-2xl font-bold ${active ? 'text-white' : 'text-gradient-primary'}`}>
            {count}
          </div>
        </div>
        <div className={`font-bold text-sm ${active ? 'text-white' : ''}`} style={!active ? { color: '#0A2342' } : {}}>
          {title}
        </div>
        <div className={`text-xs mt-0.5 ${active ? 'text-white/90' : ''}`} style={!active ? { color: 'rgba(10, 35, 66, 0.7)' } : {}}>
          {count} ฉบับ
        </div>
      </button>
    );
  };

  const handleCardClick = (type: string | null, status: string | null) => {
    const params = new URLSearchParams();
    if (type) {
      params.set('type', type);
    } else if (status) {
      params.set('status', status);
    }
    setSearchParams(params);
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterType === 'new' || filterType === 'unread') {
        // Export only new/unread complaints
      }

      const url = `/api/export/${format}?${params.toString()}`;
      const response = await apiClient.get(url, { responseType: 'blob' });
      
      const blob = new Blob([response.data]);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `complaints-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
      alert('เกิดข้อผิดพลาดในการส่งออกข้อมูล');
    }
  };

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
      contentPaddingX="px-4 lg:px-6"
    >
      <div className="w-full max-w-7xl mx-auto space-y-6">
        {/* Header Section with Gradient Background */}
        <section className="relative overflow-hidden rounded-t-3xl rounded-b-3xl px-6 py-8" style={{ 
          background: 'linear-gradient(135deg, #1A73E8 0%, #36D1F9 100%)'
        }}>
          {/* Background Gradient Overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute -top-10 -right-12 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full blur-3xl" />
          </div>

          <div className="relative z-10 text-white">
            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="mb-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/25 backdrop-blur-sm text-white font-semibold hover:bg-white/35 transition-all shadow-lg"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              ย้อนกลับ
            </button>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-white drop-shadow-lg">ตู้จดหมาย</h1>
            <p className="text-sm text-white/90 mb-6">ของฉัน</p>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { 
                  label: 'จดหมายใหม่', 
                  value: kpi.new, 
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  )
                },
                { 
                  label: 'รอพิจารณา', 
                  value: kpi.inProgress, 
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )
                },
                { 
                  label: 'แก้ไขแล้ว', 
                  value: kpi.resolved, 
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-white">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )
                },
              ].map((item) => (
                <div 
                  key={item.label} 
                  className="rounded-2xl px-4 py-4 border-2 border-white/30 backdrop-blur-md shadow-xl"
                  style={{ background: 'rgba(255, 255, 255, 0.25)' }}
                >
                  <p className="text-xs font-bold tracking-wide text-white/90 mb-1">{item.label}</p>
                  <div className="flex items-center gap-2">
                    {item.icon}
                    <p className="text-3xl font-bold text-white drop-shadow-lg">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Export Button - สำหรับ ADMIN/OFFICER */}
        {(user?.role === 'ADMIN' || user?.role === 'OFFICER') && (
          <section className="glass rounded-3xl p-5">
            <button
              onClick={() => setShowExportModal(true)}
              className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              ส่งออกรายงาน
            </button>
          </section>
        )}

        {/* Mailbox Cards - Modern Grid Layout */}
        <section ref={mailboxCardsRef} className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg font-bold mb-4" style={{ color: '#0A2342' }}>หมวดหมู่</h2>
          <div className="grid grid-cols-2 gap-3">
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
              title="ทั้งหมด" 
              count={kpi.all}
              onClick={() => handleCardClick('all', null)}
              active={filterType === 'all'}
            />
          </div>
        </section>

        {/* Complaint List - แสดงเมื่อมี filter */}
        {(filterStatus || filterType) && (
          <section className="space-y-4">
            {loading && (
              <div className="flex flex-col items-center justify-center py-16 glass rounded-3xl">
                <div className="w-12 h-12 border-4 rounded-full animate-spin mb-3" style={{ borderColor: 'rgba(26, 115, 232, 0.2)', borderTopColor: '#1A73E8' }} />
                <div className="text-sm font-medium" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>กำลังโหลด...</div>
              </div>
            )}

            {!loading && filteredComplaints.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 glass rounded-3xl text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(26, 115, 232, 0.15)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                  </svg>
                </div>
                <div className="font-semibold" style={{ color: '#0A2342' }}>ยังไม่มีรายการ</div>
                <div className="text-xs mt-1" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ลองเลือกหมวดหมู่อื่น</div>
              </div>
            )}

            {!loading && filteredComplaints.length > 0 && (
              <div className="space-y-3">
                {filteredComplaints.map((complaint) => (
                  <ComplaintListItem
                    key={complaint.id}
                    complaint={complaint}
                    onClick={() => handleComplaintClick(complaint)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* Empty State - เมื่อยังไม่เลือก filter */}
        {!filterStatus && !filterType && (
          <section className="glass rounded-3xl p-8 text-center">
            {!user ? (
              <>
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(26, 115, 232, 0.15)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10" style={{ color: '#1A73E8' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: '#0A2342' }}>กรุณาเข้าสู่ระบบ</h3>
                <p className="text-sm mb-4" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>คุณต้องเข้าสู่ระบบเพื่อดูตู้จดหมาย</p>
                <button
                  onClick={() => navigate('/login')}
                  className="px-6 py-2.5 bg-gradient-to-r from-[#1A73E8] to-[#36D1F9] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
                >
                  เข้าสู่ระบบ
                </button>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(26, 115, 232, 0.15)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10" style={{ color: '#1A73E8' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold mb-2" style={{ color: '#0A2342' }}>เลือกหมวดหมู่เพื่อดูรายการ</h3>
                <p className="text-sm" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>กดที่การ์ดด้านบนเพื่อกรองและดูรายการคำร้อง</p>
              </>
            )}
          </section>
        )}
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">ส่งออกรายงาน</h3>
            <p className="text-sm text-slate-600">เลือกรูปแบบไฟล์ที่ต้องการส่งออก</p>
            <div className="space-y-2">
              <button
                onClick={() => handleExport('excel')}
                className="w-full px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                ส่งออกเป็น Excel (.xlsx)
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="w-full px-4 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                ส่งออกเป็น PDF (.pdf)
              </button>
            </div>
            <button
              onClick={() => setShowExportModal(false)}
              className="w-full px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              ยกเลิก
            </button>
          </div>
        </div>
      )}
    </MobileLayout>
  );
};
