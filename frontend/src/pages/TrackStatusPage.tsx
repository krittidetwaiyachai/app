import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getComplaints, getCategories } from '../api/complaintApi';
import { ComplaintListItem } from '../components/lists/ComplaintListItem';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useAuth } from '../hooks/useAuth';
import { useState, useMemo, useEffect, useRef } from 'react';
import type { Complaint } from '../types/complaint';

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
  
  const { data, isLoading } = useQuery({
    queryKey: ['complaints'],
    queryFn: () => getComplaints({ limit: 100 }),
  });

  // กรองและเรียงลำดับ complaints
  const filteredItems = useMemo(() => {
    // Backend จะกรองให้แล้ว แต่ถ้าไม่มี departmentId ใน user อาจต้องกรองเพิ่ม
    let items = data?.items || [];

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

  return (
    <MobileLayout 
      headerHeight="h-[120px]"
      contentPaddingTop="pt-[140px]"
    >
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <button
              onClick={() => navigate(-1)}
              className="mb-2 flex items-center gap-2 text-slate-500 hover:text-brand-navy transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              <span className="font-medium">ย้อนกลับ</span>
            </button>
            <h1 className="text-2xl font-bold text-brand-navy">ติดตามสถานะ</h1>
            <p className="text-sm text-slate-500">รายการคำร้องทั้งหมดของคุณ</p>
          </div>
        </div>

        {/* Search Box */}
        <div className="mb-3">
          <div className="relative">
            <input
              type="text"
              placeholder="ค้นหารหัสอ้างอิง..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2.5 pl-10 pr-4 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filter and Sort Buttons */}
        <div className="flex gap-2">
          {/* Category Filter */}
          <div className="relative flex-1" ref={categoryRef}>
            <button
              onClick={() => setIsCategoryOpen(!isCategoryOpen)}
              className="w-full flex items-center justify-between gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
            >
              <span className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
                </svg>
                <span>{selectedCategory ? categoriesData?.find(c => c.id === selectedCategory)?.name || 'เลือกประเภท' : 'เลือกประเภท'}</span>
              </span>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 20 20" 
                fill="currentColor" 
                className={`w-4 h-4 transition-transform ${isCategoryOpen ? 'rotate-180' : ''}`}
              >
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Category Dropdown */}
            {isCategoryOpen && (
              <div className="absolute top-full left-0 mt-2 w-full bg-white border border-slate-300 rounded-lg shadow-lg z-50 overflow-hidden max-h-60 overflow-y-auto">
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setIsCategoryOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                    !selectedCategory
                      ? 'bg-blue-50 text-blue-700 font-semibold' 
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
                    className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                      selectedCategory === category.id
                        ? 'bg-blue-50 text-blue-700 font-semibold' 
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sort Button */}
          <div className="relative" ref={sortRef}>
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h9.75m4.5-4.5v12m0 0l-3.75-3.75M17.25 21L21 17.25" />
              </svg>
              <span>เรียงตาม</span>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 20 20" 
                fill="currentColor" 
                className={`w-4 h-4 transition-transform ${isSortOpen ? 'rotate-180' : ''}`}
              >
                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Sort Dropdown */}
            {isSortOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-300 rounded-lg shadow-lg z-50 overflow-hidden">
                <button
                  onClick={() => {
                    setSortBy('date-desc');
                    setIsSortOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                    sortBy === 'date-desc' 
                      ? 'bg-blue-50 text-blue-700 font-semibold' 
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
                  className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                    sortBy === 'date-asc' 
                      ? 'bg-blue-50 text-blue-700 font-semibold' 
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  วันที่เก่าที่สุด → ล่าสุด
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {isLoading && <div className="text-center py-8 text-slate-400">กำลังโหลด...</div>}
      
      <div className="space-y-3">
        {!isLoading && filteredItems.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            ยังไม่มีรายการคำร้อง
          </div>
        )}
        {filteredItems.map((c) => (
          <ComplaintListItem key={c.id} item={c} onClick={() => navigate(`/complaints/${c.id}`)} />
        ))}
      </div>
    </MobileLayout>
  );
};
