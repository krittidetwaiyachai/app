import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getComplaints, getCategories } from '../api/complaintApi';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useAuth } from '../hooks/useAuth';
import { useState, useMemo, useEffect, useRef } from 'react';
import { formatDate } from '../utils/format';

type SortOption = 'date-desc' | 'date-asc';

export const TrackStatusPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  
  // ดึงข้อมูล categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  // ปิด dropdown เมื่อคลิกข้างนอก
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setIsCategoryOpen(false);
      }
    };

    if (isSortOpen || isCategoryOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isSortOpen, isCategoryOpen]);
  
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints({ limit: 100 }),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // กรองและเรียงลำดับ complaints
  const filteredItems = useMemo(() => {
    // Backend จะกรองให้แล้ว แต่ถ้าไม่มี departmentId ใน user อาจต้องกรองเพิ่ม
    let items = data?.items || [];
    
    // Debug: log ข้อมูลที่ได้
    if (data?.items) {
      console.log('Complaints from API:', data.items.length, 'items');
      console.log('User:', user?.id, user?.role, user?.departmentId);
    }

    // กรองตามประเภทที่เลือก
    if (selectedCategory) {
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
  }, [data?.items, user?.departmentId, sortBy, selectedCategory, searchTerm]);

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
    const categoryMap: Record<string, { name: string; total: number }> = {};

    items.forEach((item) => {
      if (item.status === 'OPEN') base.open += 1;
      if (item.status === 'IN_PROGRESS') base.inProgress += 1;
      if (item.status === 'RESOLVED') base.resolved += 1;
      if (item.status === 'CLOSED') base.closed += 1;
      if (item.priority === 'URGENT') base.urgent += 1;

      if (!latestUpdate || new Date(item.updatedAt).getTime() > new Date(latestUpdate).getTime()) {
        latestUpdate = item.updatedAt;
      }

      if (item.categoryName) {
        if (!categoryMap[item.categoryName]) {
          categoryMap[item.categoryName] = { name: item.categoryName, total: 0 };
        }
        categoryMap[item.categoryName].total += 1;
      }
    });

    const topCategories = Object.values(categoryMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);

    const active = base.open + base.inProgress;

    return {
      ...base,
      latestUpdate,
      topCategories,
      active,
      resolvedRate: base.total ? Math.round(((base.resolved + base.closed) / base.total) * 100) : 0,
    };
  }, [data?.items]);

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
    >
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-[32px] glass-strong text-white px-6 py-8 sm:px-8 sm:py-10">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-10 -right-12 w-64 h-64 bg-gradient-to-br from-[var(--blue-accent)]/40 to-white/5 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-[var(--blue-primary)]/30 to-transparent blur-3xl" />
          </div>
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="mb-4 inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/20 text-white font-medium hover:bg-white/30 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                ย้อนกลับ
              </button>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2">ติดตามสถานะคำร้อง</h1>
              <p className="text-sm sm:text-base text-white/80 max-w-2xl">
                มอนิเตอร์การดำเนินงานทั้งหมดในรูปแบบ Bento Dashboard พร้อมข้อมูลสรุปแบบเรียลไทม์
              </p>
            </div>
            <div className="text-sm sm:text-base text-white/80">
              <p className="uppercase tracking-[0.2em] text-xs font-semibold">อัปเดตล่าสุด</p>
              <p className="text-xl font-semibold mt-1">{summary.latestUpdate ? formatDate(summary.latestUpdate) : 'ยังไม่มีข้อมูล'}</p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 mt-3 rounded-full bg-white/15 text-white">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                ซิงค์ {summary.total} รายการ
              </div>
            </div>
          </div>
          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
            {[
              { label: 'ทั้งหมด', value: summary.total },
              { label: 'กำลังดำเนินการ', value: summary.active },
              { label: 'เร่งด่วน', value: summary.urgent },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/15 border border-white/20 px-4 py-4">
                <p className="text-xs tracking-wide uppercase text-white/70">{item.label}</p>
                <p className="text-3xl font-semibold mt-1">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bento-grid">
          <article className="bento-card bento-card--xl glass">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="bento-card__headline">ภาพรวมสถานะ</p>
                <p className="text-sm text-slate-500">จัดลำดับความสำคัญจากสถานะล่าสุดของคำร้อง</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">อัตราปิดงาน</p>
                <p className="bento-card__metric">{summary.resolvedRate}%</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              {[
                { label: 'ทั้งหมด', value: summary.total },
                { label: 'เปิดใหม่', value: summary.open },
                { label: 'กำลังดำเนินการ', value: summary.inProgress },
                { label: 'ปิดแล้ว', value: summary.resolved + summary.closed },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl p-4 bg-white/75 border border-white/60 backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{stat.label}</p>
                  <p className="text-3xl font-bold text-[var(--blue-dark)] mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="bento-card bento-card--md panel-solid">
            <p className="bento-card__headline">คิวเร่งด่วน</p>
            <p className="bento-card__metric text-[var(--blue-dark)]">{summary.urgent}</p>
            <p className="text-sm text-slate-500">คำร้องที่ตั้งค่าเร่งด่วนและต้องการการตอบสนองไว</p>
            <div className="bento-card__meta">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                กำลังดำเนินการ {summary.active} รายการ
              </div>
            </div>
          </article>

          <article className="bento-card bento-card--md glass-dark">
            <p className="bento-card__headline text-white">ซิงค์ข้อมูล</p>
            <p className="text-2xl font-semibold">{summary.latestUpdate ? formatDate(summary.latestUpdate) : 'ยังไม่มีข้อมูล'}</p>
            <p className="text-sm text-white/70 mt-2">ข้อมูลอัปเดตอัตโนมัติเมื่อเปิดหน้านี้ หรือคลิกรีเฟรช</p>
            <div className="bento-card__cta">
              <button onClick={() => refetch()} className="cta-link">
                รีเฟรชข้อมูล
                {isFetching && (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" d="M4 12a8 8 0 018-8v3l4-4-4-4v3C7.373 2 4 5.373 4 9h4z" fill="currentColor"></path>
                  </svg>
                )}
              </button>
            </div>
          </article>

          <article className="bento-card bento-card--lg glass">
            <p className="bento-card__headline">ประเภทที่พบบ่อย</p>
            <p className="text-sm text-slate-500">เรียงตามจำนวนคำร้องล่าสุด</p>
            <div className="mt-5 space-y-4">
              {(summary.topCategories.length ? summary.topCategories : [{ name: 'ยังไม่มีข้อมูล', total: 0 }]).map((category, index) => (
                <div key={`${category.name}-${index}`}>
                  <div className="flex items-center justify-between text-sm font-medium text-slate-600">
                    <span>{category.name}</span>
                    <span>{category.total}</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)]"
                      style={{ width: summary.total ? `${Math.max(12, (category.total / summary.total) * 100)}%` : '12%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="bento-card bento-card--sm panel-solid-dark">
            <p className="text-sm font-semibold text-white">ปรับแต่งการค้นหา</p>
            <p className="text-xs text-white/70 mt-1">
              ใช้ตัวกรองและการเรียงลำดับเพื่อโฟกัสคำร้องที่สำคัญที่สุด
            </p>
            <div className="bento-card__cta justify-start">
              <button onClick={() => setIsCategoryOpen(true)} className="cta-link">
                เปิดตัวกรอง
              </button>
            </div>
          </article>
        </section>

        <section className="glass rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="relative">
            <input
              type="text"
              placeholder="ค้นหารหัสอ้างอิง..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-5 py-3.5 pl-12 pr-12 bg-white/80 backdrop-blur-xl border border-white/60 rounded-2xl text-sm text-[var(--blue-dark)] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--blue-primary)]/40 focus:border-[var(--blue-primary)]/40"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1" ref={categoryRef}>
              <button
                onClick={() => setIsCategoryOpen(!isCategoryOpen)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-white/80 border border-white/50 text-sm font-semibold text-[var(--blue-dark)] hover:bg-white"
              >
                <span className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 text-[var(--blue-primary)]">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
                  </svg>
                  <span className="truncate">{selectedCategory ? categoriesData?.find(c => c.id === selectedCategory)?.name || 'เลือกประเภท' : 'เลือกประเภท'}</span>
                </span>
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 20 20" 
                  fill="currentColor" 
                  className={`w-4 h-4 transition-transform duration-300 ${isCategoryOpen ? 'rotate-180' : ''}`}
                >
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>

              {isCategoryOpen && (
                <div className="absolute top-full left-0 mt-2 w-full bg-white/95 backdrop-blur-xl border border-white/70 rounded-2xl shadow-large z-50 overflow-hidden max-h-60 overflow-y-auto">
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setIsCategoryOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-all ${
                      !selectedCategory
                        ? 'bg-[var(--blue-primary-soft)] text-[var(--blue-dark)] font-semibold' 
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    ทั้งหมด
                  </button>
                  {categoriesData?.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => {
                        setSelectedCategory(category.id);
                        setIsCategoryOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-all ${
                        selectedCategory === category.id
                          ? 'bg-[var(--blue-primary-soft)] text-[var(--blue-dark)] font-semibold' 
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative" ref={sortRef}>
              <button
                onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/80 border border-white/50 text-sm font-semibold text-[var(--blue-dark)] hover:bg-white"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 text-[var(--blue-primary)]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h9.75m4.5-4.5v12m0 0l-3.75-3.75M17.25 21L21 17.25" />
                </svg>
                <span>เรียงตาม</span>
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 20 20" 
                  fill="currentColor" 
                  className={`w-4 h-4 transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`}
                >
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>

              {isSortOpen && (
                <div className="absolute top-full right-0 mt-2 w-52 bg-white/95 backdrop-blur-xl border border-white/70 rounded-2xl shadow-large z-50 overflow-hidden">
                  <button
                    onClick={() => {
                      setSortBy('date-desc');
                      setIsSortOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-all ${
                      sortBy === 'date-desc' 
                        ? 'bg-[var(--blue-primary-soft)] text-[var(--blue-dark)] font-semibold' 
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    วันที่ล่าสุด → เก่าที่สุด
                  </button>
                  <button
                    onClick={() => {
                      setSortBy('date-asc');
                      setIsSortOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-all ${
                      sortBy === 'date-asc' 
                        ? 'bg-[var(--blue-primary-soft)] text-[var(--blue-dark)] font-semibold' 
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    วันที่เก่าที่สุด → ล่าสุด
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="w-12 h-12 border-4 border-[var(--blue-primary)]/20 border-t-[var(--blue-primary)] rounded-full animate-spin mb-3" />
              <div className="text-sm text-slate-500 font-medium">กำลังโหลด...</div>
            </div>
          )}

          {!isLoading && filteredItems.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 glass rounded-3xl text-center">
              <div className="w-16 h-16 bg-[var(--blue-primary-soft)] rounded-2xl flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-[var(--blue-dark)]/60">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                </svg>
              </div>
              <div className="text-[var(--blue-dark)] font-semibold">ยังไม่มีรายการคำร้อง</div>
              <div className="text-xs text-slate-500 mt-1">ลองค้นหาหรือเปลี่ยนประเภท</div>
            </div>
          )}

          {filteredItems.map((c) => (
            <ComplaintListItem key={c.id} item={c} onClick={() => navigate(`/complaints/${c.id}`)} />
          ))}
        </section>
      </div>
    </MobileLayout>
  );
};
