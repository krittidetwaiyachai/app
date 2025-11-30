import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getComplaints, getCategories } from '../api/complaintApi';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useAuth } from '../hooks/useAuth';
import { useState, useMemo } from 'react';
import { formatDate } from '../utils/format';
import { Select } from '../components/ui/Select';

type SortOption = 'date-desc' | 'date-asc';

const formatThaiDateTime = (date: Date | string) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear() + 543; // Buddhist era
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds().toString().padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

export const TrackStatusPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // ดึงข้อมูล categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints({ limit: 100 }),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // กรองและเรียงลำดับ complaints
  const filteredItems = useMemo(() => {
    let items = data?.items || [];
    
    // กรองตามประเภทที่เลือก
    if (selectedCategory && selectedCategory !== '') {
      items = items.filter((item) => item.categoryId === selectedCategory);
    }

    // กรองตามรหัสอ้างอิง (search)
    if (searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase().trim();
      items = items.filter((item) => {
        const refCode = item.id.slice(0, 8).toUpperCase();
        return refCode.includes(searchLower.toUpperCase()) || item.id.toLowerCase().includes(searchLower);
      });
    }

    // Sort items
    const sorted = [...items].sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        case 'date-asc':
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        default:
          return 0;
      }
    });

    return sorted;
  }, [data?.items, sortBy, selectedCategory, searchTerm]);

  const summary = useMemo(() => {
    const items = data?.items || [];
    const base = {
      total: items.length,
      open: 0,
      inProgress: 0,
      resolved: 0,
      closed: 0,
      urgent: 0,
    };

    let latestUpdate: string | null = null;

    items.forEach((item) => {
      if (item.status === 'OPEN') base.open += 1;
      if (item.status === 'IN_PROGRESS') base.inProgress += 1;
      if (item.status === 'RESOLVED') base.resolved += 1;
      if (item.status === 'CLOSED') base.closed += 1;
      if (item.priority === 'URGENT') base.urgent += 1;

      if (!latestUpdate || new Date(item.updatedAt).getTime() > new Date(latestUpdate).getTime()) {
        latestUpdate = item.updatedAt;
      }
    });

    const active = base.open + base.inProgress;

    return {
      ...base,
      latestUpdate,
      active,
    };
  }, [data?.items]);

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
      contentPaddingX="px-4 lg:px-6"
    >
      <div className="w-full max-w-7xl mx-auto space-y-6">
        {/* Header Section with Rounded Top and Bottom - Enhanced Contrast */}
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
            <h1 className="text-3xl sm:text-4xl font-bold mb-6 text-white drop-shadow-lg">ติดตามสถานะคำร้อง</h1>

            {/* Latest Update Section */}
            <div className="mb-6">
              <p className="text-xs font-bold uppercase tracking-wider text-white/90 mb-2">อัปเดตล่าสุด</p>
              <p className="text-xl font-bold text-white drop-shadow-md">
                {summary.latestUpdate ? formatThaiDateTime(summary.latestUpdate) : 'ยังไม่มีข้อมูล'}
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'ทั้งหมด', value: summary.total },
                { label: 'กำลังดำเนินการ', value: summary.active },
                { label: 'เร่งด่วน', value: summary.urgent },
              ].map((item) => (
                <div 
                  key={item.label} 
                  className="rounded-2xl px-5 py-5 border-2 border-white/30 backdrop-blur-md shadow-xl"
                  style={{ background: 'rgba(255, 255, 255, 0.25)' }}
                >
                  <p className="text-xs font-bold tracking-wide uppercase text-white/90 mb-2">{item.label}</p>
                  <p className="text-4xl font-bold text-white drop-shadow-lg">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search and Filter Section */}
        <section className="glass rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="relative">
            <input
              type="text"
              placeholder="ค้นหารหัสอ้างอิง..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-5 py-3.5 pl-12 pr-12 panel-solid rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/40 focus:border-[#1A73E8]/40"
              style={{ color: '#0A2342' }}
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'rgba(10, 35, 66, 0.5)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/70 transition-all"
                style={{ color: 'rgba(10, 35, 66, 0.5)' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex-1">
              <Select
                options={[
                  { value: '', label: 'ทั้งหมด' },
                  ...(categoriesData?.map(c => ({ value: c.id, label: c.name })) || [])
                ]}
                value={selectedCategory}
                onChange={(value) => setSelectedCategory(value)}
                placeholder="เลือกประเภท"
              />
            </div>

            <div className="w-full md:w-auto">
              <Select
                options={[
                  { value: 'date-desc', label: 'วันที่ล่าสุด → เก่าที่สุด' },
                  { value: 'date-asc', label: 'วันที่เก่าที่สุด → ล่าสุด' },
                ]}
                value={sortBy}
                onChange={(value) => setSortBy(value as SortOption)}
                placeholder="เรียงตาม"
              />
            </div>
          </div>
        </section>

        {/* Complaint List */}
        <section className="space-y-4">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-12 h-12 border-4 rounded-full animate-spin mb-3" style={{ borderColor: 'rgba(26, 115, 232, 0.2)', borderTopColor: '#1A73E8' }} />
              <div className="text-sm font-medium" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>กำลังโหลด...</div>
            </div>
          )}

          {!isLoading && filteredItems.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 glass rounded-3xl text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(26, 115, 232, 0.15)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                </svg>
              </div>
              <div className="font-semibold" style={{ color: '#0A2342' }}>ยังไม่มีรายการคำร้อง</div>
              <div className="text-xs mt-1" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>ลองค้นหาหรือเปลี่ยนประเภท</div>
            </div>
          )}

          {filteredItems.map((c) => (
            <ComplaintListItem key={c.id} complaint={c} onClick={() => navigate(`/complaints/${c.id}`)} />
          ))}
        </section>
      </div>
    </MobileLayout>
  );
};
