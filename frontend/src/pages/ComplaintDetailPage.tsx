import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { addActivity, getComplaint, updateComplaintStatus, updateComplaintPriority, addInternalNote, assignComplaint, updateActivity, deleteActivity } from '../api/complaintApi';
import { MobileLayout } from '../components/layout/MobileLayout';
import { StatusBadge } from '../components/badges/StatusBadge';
import { formatDate, translatePriority } from '../utils/format';
import { formatDueDate, getSLAStatus, getRemainingHours, formatSLAHours } from '../utils/sla';
import { useState, useRef, useEffect } from 'react';
import { queryClient } from '../store/queryClient';
import { useAuth } from '../hooks/useAuth';
import { useComplaintSSE } from '../hooks/useComplaintSSE';
import { ImageGallery } from '../components/ui/ImageGallery';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { redMarkerIcon } from '../components/ui/MapPicker';

export const ComplaintDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [note, setNote] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState<'bottom' | 'top'>('bottom');
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<{ activityId: string } | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [showPriorityModal, setShowPriorityModal] = useState(false);
  const [newPriority, setNewPriority] = useState<string>('');
  const [priorityReason, setPriorityReason] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // ตรวจสอบว่าเป็น mobile หรือไม่
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  ) || window.innerWidth < 768;

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => getComplaint(id || ''),
    enabled: !!id,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    // Polling เป็น fallback - บน mobile ใช้ 5 วินาที, desktop ใช้ 10 วินาที
    refetchInterval: isMobile ? 5000 : 10000,
  });

  // ใช้ SSE สำหรับรับอัพเดท comments แบบ real-time
  useComplaintSSE(id);

  // Mark complaint as read when viewing
  useEffect(() => {
    if (id) {
      const readIds = (() => {
        try {
          const stored = localStorage.getItem('complaint-read-ids');
          return stored ? new Set(JSON.parse(stored)) : new Set();
        } catch {
          return new Set();
        }
      })();
      
      if (!readIds.has(id)) {
        readIds.add(id);
        localStorage.setItem('complaint-read-ids', JSON.stringify(Array.from(readIds)));
      }
    }
  }, [id]);

  // Prevent body scroll lock when modal is open and improve scroll behavior
  useEffect(() => {
    if (showPriorityModal || deleteConfirm) {
      // Save current scroll position
      const scrollY = window.scrollY;
      const html = document.documentElement;
      const body = document.body;
      
      // Lock body scroll but allow modal to scroll (only when modal is actually open)
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.width = '100%';
      body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
      
      return () => {
        // Force restore immediately
        body.style.position = '';
        body.style.removeProperty('position');
        body.style.top = '';
        body.style.removeProperty('top');
        body.style.width = '';
        body.style.removeProperty('width');
        body.style.overflow = '';
        body.style.removeProperty('overflow');
        html.style.overflow = '';
        html.style.removeProperty('overflow');
        
        // Restore scroll position with multiple attempts
        const restoreScroll = () => {
          window.scrollTo(0, scrollY);
        };
        requestAnimationFrame(restoreScroll);
        setTimeout(restoreScroll, 0);
        setTimeout(restoreScroll, 10);
        setTimeout(restoreScroll, 50);
        setTimeout(restoreScroll, 100);
      };
    } else {
      // Force enable scroll when modals are closed
      const body = document.body;
      const html = document.documentElement;
      body.style.position = '';
      body.style.removeProperty('position');
      body.style.top = '';
      body.style.removeProperty('top');
      body.style.width = '';
      body.style.removeProperty('width');
      body.style.overflow = '';
      body.style.removeProperty('overflow');
      html.style.overflow = '';
      html.style.removeProperty('overflow');
    }
  }, [showPriorityModal, deleteConfirm]);

  const mutation = useMutation({
    mutationFn: () => addActivity(id || '', { action: 'comment', comment: note }),
    onSuccess: () => {
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => updateComplaintStatus(id || '', status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const internalNoteMutation = useMutation({
    mutationFn: () => addInternalNote(id || '', internalNote),
    onSuccess: () => {
      setInternalNote('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const assignMutation = useMutation({
    mutationFn: () => assignComplaint(id || '', user?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const priorityMutation = useMutation({
    mutationFn: (priority: string) => updateComplaintPriority(id || '', priority, priorityReason),
    onSuccess: () => {
      setShowPriorityModal(false);
      setPriorityReason('');
      setNewPriority('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const updateActivityMutation = useMutation({
    mutationFn: ({ activityId, comment }: { activityId: string; comment: string }) => 
      updateActivity(id || '', activityId, comment),
    onSuccess: () => {
      setEditingActivityId(null);
      setEditingComment('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: (activityId: string) => deleteActivity(id || '', activityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      queryClient.refetchQueries({ queryKey: ['complaint', id] });
      queryClient.refetchQueries({ queryKey: ['complaints'] });
    },
  });

  // Close dropdown when clicking outside and calculate position
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    const calculatePosition = () => {
      if (buttonRef.current && isDropdownOpen) {
        const rect = buttonRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        const dropdownHeight = 200; // Approximate dropdown height
        
        if (spaceBelow < dropdownHeight && spaceAbove > spaceBelow) {
          setDropdownPosition('top');
        } else {
          setDropdownPosition('bottom');
        }
      }
    };

    if (isDropdownOpen) {
      calculatePosition();
      // Use passive listener and throttle for better performance
      let ticking = false;
      const throttledCalculate = () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            calculatePosition();
            ticking = false;
          });
          ticking = true;
        }
      };
      window.addEventListener('scroll', throttledCalculate, { passive: true, capture: true });
      window.addEventListener('resize', calculatePosition, { passive: true });
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('scroll', throttledCalculate, true);
        window.removeEventListener('resize', calculatePosition);
      };
    }
  }, [isDropdownOpen]);

  const statusOptions = [
    { value: 'OPEN', label: 'รอดำเนินการ' },
    { value: 'IN_PROGRESS', label: 'กำลังดำเนินการ' },
    { value: 'RESOLVED', label: 'แก้ไขเสร็จสิ้น' },
    { value: 'CLOSED', label: 'ปิดเรื่อง' },
  ];

  const statusLabelMap: Record<string, string> = {
    'OPEN': 'รอดำเนินการ',
    'IN_PROGRESS': 'กำลังดำเนินการ',
    'RESOLVED': 'แก้ไขเสร็จสิ้น',
    'CLOSED': 'ปิดเรื่อง',
  };

  const actionLabelMap: Record<string, string> = {
    'status_changed': 'เปลี่ยนสถานะ',
    'comment': 'เพิ่มความคิดเห็น',
    'internal_note': 'บันทึกภายใน',
  };

  const translateStatusInText = (text: string): string => {
    let translated = text;
    Object.entries(statusLabelMap).forEach(([en, th]) => {
      translated = translated.replace(new RegExp(en, 'g'), th);
    });
    return translated;
  };

  const currentStatus = selectedStatus || data?.status || '';
  const currentStatusLabel = statusOptions.find(opt => opt.value === currentStatus)?.label || currentStatus;

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
    statusMutation.mutate(status);
    setIsDropdownOpen(false);
  };

  const isOfficer = Boolean(user?.role && (user.role === 'OFFICER' || user.role === 'ADMIN'));
  const isAssignedToMe = data?.assigneeId === user?.id;

  // Ensure body scroll is always enabled
  useEffect(() => {
    // Force enable scrolling on mount
    const body = document.body;
    const html = document.documentElement;
    
    // Remove any fixed positioning that might block scrolling
    if (body.style.position === 'fixed') {
      body.style.position = '';
      body.style.top = '';
      body.style.width = '';
    }
    
    // Ensure overflow is not hidden
    if (body.style.overflow === 'hidden') {
      body.style.overflow = '';
    }
    if (html.style.overflow === 'hidden') {
      html.style.overflow = '';
    }
    
    return () => {
      // Cleanup on unmount
    };
  }, []);

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
    >
      {isLoading || !data ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-slate-500">กำลังโหลด...</div>
        </div>
      ) : (
        <div className="w-full px-0">
        {/* Header Section */}
        <div className="border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white hover:bg-blue-100 text-blue-600 transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
            <div className="flex-1">
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent line-clamp-2">{data.title}</h1>
            </div>
            <StatusBadge status={data.status} />
          </div>
          <p className="text-sm text-slate-700 line-clamp-2">{data.description}</p>
          {data.attachments && data.attachments.length > 0 && (
            <button
              onClick={() => {
                setGalleryIndex(0);
                setIsGalleryOpen(true);
              }}
              className="mt-3 flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-100 to-cyan-100 hover:from-blue-200 hover:to-cyan-200 text-blue-700 rounded-lg text-xs font-medium transition-all shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 3.182l-5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 3.182l-1.409 1.409m-1.5-1.5l-1.409-1.409a2.25 2.25 0 01-3.182-3.182l1.409-1.409M6.75 21H3.375c-.621 0-1.125-.504-1.125-1.125V16.5m13.5 4.5H9.75m-4.5 0V9.75m0 0H6m-2.25 0h2.25M6 9.75H3.375c-.621 0-1.125.504-1.125 1.125v6.75c0 .621.504 1.125 1.125 1.125H6m0 0h2.25m-2.25 0v-6.75m0 6.75v6.75m0 0h2.25m-2.25 0H9.75m0 0v-6.75m0 6.75v6.75m0 0h2.25m-2.25 0H9.75" />
              </svg>
              ดูรูปภาพ ({data.attachments.length} รูป)
            </button>
          )}
          {/* SLA Info */}
          {data.dueDate && (data.status === 'OPEN' || data.status === 'IN_PROGRESS') && (
            <div className={`mt-3 p-3 rounded-lg border-2 ${
              data.isOverdue 
                ? 'bg-red-50 border-red-300' 
                : getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning'
                ? 'bg-orange-50 border-orange-300'
                : 'bg-blue-50 border-blue-300'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-5 h-5 ${
                    data.isOverdue ? 'text-red-600' : 
                    getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning' ? 'text-orange-600' : 
                    'text-blue-600'
                  }`}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className={`text-sm font-semibold ${
                    data.isOverdue ? 'text-red-700' : 
                    getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning' ? 'text-orange-700' : 
                    'text-blue-700'
                  }`}>
                    {data.isOverdue ? '⚠️ เกินกำหนด SLA' : `⏰ กำหนด SLA: ${formatDueDate(data.dueDate)}`}
                  </span>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  data.isOverdue ? 'bg-red-200 text-red-800' : 
                  getSLAStatus(data.dueDate, data.isOverdue, data.status) === 'warning' ? 'bg-orange-200 text-orange-800' : 
                  'bg-blue-200 text-blue-800'
                }`}>
                  {data.isOverdue ? 'เกินกำหนด' : `เหลือ ${formatSLAHours(getRemainingHours(data.dueDate))}`}
                </span>
              </div>
              {data.slaHours && (
                <p className="text-xs text-slate-600 mt-1">SLA: {data.slaHours} ชั่วโมง</p>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 space-y-4">

        {/* แผนที่ตำแหน่ง - ถ้ามีพิกัด */}
        {data.latitude && data.longitude && (
          <div className="bg-white rounded-xl p-4 border border-slate-200">
            <div className="font-bold text-sm text-slate-900 mb-3">ตำแหน่งที่เกิดเหตุ</div>
            <div className="w-full h-64 rounded-lg overflow-hidden border-2 border-slate-200">
              <MapContainer
                center={[data.latitude, data.longitude]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[data.latitude, data.longitude]} icon={redMarkerIcon} />
              </MapContainer>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              พิกัด: {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
            </p>
          </div>
        )}

        {/* รายละเอียดผู้แจ้ง - เฉพาะพนักงานขึ้นไป */}
        {isOfficer && (data.createdByName || data.createdBy) && (
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
            <div className="font-bold text-sm text-blue-900 mb-3">รายละเอียดผู้แจ้ง</div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 min-w-[80px]">ชื่อ:</span>
                <span className="text-slate-800">{data.createdByName || data.createdBy?.name || '-'}</span>
              </div>
              {data.createdByPhone && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 min-w-[80px]">เบอร์โทร:</span>
                  <span className="text-slate-800">{data.createdByPhone}</span>
                </div>
              )}
              {data.createdByEmail && (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 min-w-[80px]">อีเมล:</span>
                  <span className="text-slate-800">{data.createdByEmail}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* OFFICER Actions */}
        {isOfficer && (
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-l-4 border-blue-500 p-4 space-y-4 rounded-xl">
            <div className="font-bold text-sm bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-3">การจัดการ (เจ้าหน้าที่)</div>
            
            {/* Self-Assign Button */}
            {!isAssignedToMe && (
              <button
                onClick={() => assignMutation.mutate()}
                disabled={assignMutation.isPending}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-3 text-sm font-bold disabled:opacity-50 transition-all rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30"
              >
                {assignMutation.isPending ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>กำลังรับเรื่อง...</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                    </svg>
                    <span>รับเรื่องนี้</span>
                  </>
                )}
              </button>
            )}

            {/* Status Dropdown - Custom */}
            <div className="relative">
              <label className="text-xs font-semibold text-slate-700 mb-2 block">เปลี่ยนสถานะ</label>
              <button
                ref={buttonRef}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                disabled={statusMutation.isPending}
                className="w-full rounded-xl bg-white border-2 border-blue-200 px-4 py-3 text-sm font-medium text-slate-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between"
              >
                <span className="truncate">{currentStatusLabel}</span>
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 20 20" 
                  fill="currentColor" 
                  className={`w-5 h-5 text-slate-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                >
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div
                  ref={dropdownRef}
                  className={`absolute z-50 w-full bg-white border-2 border-blue-200 rounded-xl shadow-xl overflow-hidden ${
                    dropdownPosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
                  }`}
                  style={{
                    maxHeight: 'min(300px, calc(100vh - 200px))',
                    overflowY: 'auto',
                  }}
                >
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleStatusChange(option.value)}
                      className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-blue-50 ${
                        currentStatus === option.value 
                          ? 'bg-blue-100 text-blue-900 font-semibold' 
                          : 'text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option.label}</span>
                        {currentStatus === option.value && (
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-blue-600">
                            <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.894 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="bg-white border-2 border-slate-200 p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-xs text-slate-500 mb-1">ประเภท</div>
              <div className="font-semibold text-slate-900">{data.category?.name}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">เร่งด่วน</div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="font-semibold text-slate-900">{translatePriority(data.priority)}</div>
                {(isOfficer || isAssignedToMe) && (
                  <button
                    onClick={() => {
                      setNewPriority(data.priority);
                      setShowPriorityModal(true);
                    }}
                    className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg transition-all shadow-sm hover:shadow-md flex items-center gap-1.5 font-medium whitespace-nowrap"
                    title="ปรับความเร่งด่วน"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                    </svg>
                    <span>แก้ไข</span>
                  </button>
                )}
              </div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-slate-500 mb-1">ฝ่าย</div>
              <div className="font-semibold text-slate-900">{data.departmentName || data.category?.department?.name || '-'}</div>
            </div>
            {data.assigneeId && (
              <div className="col-span-2">
                <div className="text-xs text-slate-500 mb-1">ผู้รับผิดชอบ</div>
                <div className="font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">{isAssignedToMe ? 'ฉัน' : data.assigneeName || data.assignee?.name || data.assigneeId}</div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border-2 border-blue-100 rounded-xl p-4 shadow-sm">
          <div className="font-bold mb-4 text-sm bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Timeline</div>
          <div className="space-y-2">
            {data.activities?.map((act) => {
              const isInternal = act.action === 'internal_note';
              const showInternal = isOfficer && isInternal;
              const showPublic = !isInternal;

              if (!showInternal && !showPublic) return null;

              const isEditing = editingActivityId === act.id;
              const canEdit = isOfficer && act.comment && act.action !== 'status_changed';

              return (
                <div 
                  key={act.id} 
                  className={`text-sm rounded p-3 border-l-4 ${
                    isInternal ? 'bg-yellow-50 border-yellow-500' : 'bg-white border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start text-xs text-slate-600">
                    <span>
                      {act.performedBy?.department?.name || act.performedBy?.name || 'ระบบ'}
                      {isInternal && (
                        <span className="ml-2 text-yellow-700 font-semibold flex items-center gap-1">
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                          </svg>
                          บันทึกภายใน
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{formatDate(act.updatedAt || act.createdAt)}</span>
                      {canEdit && !isEditing && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setEditingActivityId(act.id);
                              setEditingComment(act.comment || '');
                            }}
                            className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                            title="แก้ไข"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                            </svg>
                          </button>
                          <button
                            onClick={() => {
                              setDeleteConfirm({ activityId: act.id });
                            }}
                            className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                            title="ลบ"
                            disabled={deleteActivityMutation.isPending}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-1 font-semibold">{actionLabelMap[act.action] || act.action}</div>
                  {isEditing ? (
                    <div className="mt-2 space-y-2">
                      <textarea
                        value={editingComment}
                        onChange={(e) => setEditingComment(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 text-sm"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateActivityMutation.mutate({ activityId: act.id, comment: editingComment });
                          }}
                          disabled={!editingComment.trim() || updateActivityMutation.isPending}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg disabled:opacity-50 hover:bg-blue-700 transition-colors"
                        >
                          {updateActivityMutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
                        </button>
                        <button
                          onClick={() => {
                            setEditingActivityId(null);
                            setEditingComment('');
                          }}
                          disabled={updateActivityMutation.isPending}
                          className="px-3 py-1 bg-slate-200 text-slate-700 text-sm rounded-lg hover:bg-slate-300 transition-colors"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    </div>
                  ) : (
                    act.comment && <div className="text-sm text-slate-700">{translateStatusInText(act.comment)}</div>
                  )}
                </div>
              );
            })}
            {data.activities?.length === 0 && <div className="text-sm text-slate-500">ยังไม่มีบันทึก</div>}
          </div>
        </div>

        {/* Internal Note (OFFICER only) */}
        {isOfficer && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 space-y-3">
            <div className="font-bold text-sm text-yellow-900 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
              บันทึกภายใน
            </div>
            <textarea
              className="w-full border-2 border-slate-300 rounded px-3 py-2 text-sm focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
              rows={3}
              placeholder="บันทึกภายในที่ลูกค้าไม่เห็น..."
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
            />
            <button
              onClick={() => internalNoteMutation.mutate()}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2.5 text-sm font-semibold disabled:opacity-50 transition-colors rounded"
              disabled={!internalNote || internalNoteMutation.isPending}
            >
              {internalNoteMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกภายใน'}
            </button>
          </div>
        )}

        {/* Public Comment (OFFICER/ADMIN) */}
        {isOfficer && (
          <div className="bg-white border-2 border-slate-200 rounded-lg p-4 space-y-3">
            <div className="font-bold text-sm text-slate-900">เพิ่มบันทึก (สาธารณะ)</div>
            <textarea
              className="w-full border-2 border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              rows={3}
              placeholder="บันทึกการดำเนินการที่ลูกค้าเห็นได้..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              onClick={() => mutation.mutate()}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white py-2.5 text-sm font-semibold disabled:opacity-50 transition-all rounded-lg shadow-lg shadow-blue-500/30"
              disabled={!note || mutation.isPending}
            >
              {mutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        )}
        </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {deleteConfirm && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ 
            touchAction: 'pan-y',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDeleteConfirm(null);
            }
          }}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 animate-fade-in my-auto"
            style={{ 
              touchAction: 'pan-y',
              overscrollBehavior: 'contain'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-red-600">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.401 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">ยืนยันการลบ</h3>
                <p className="text-sm text-slate-600 mt-1">คุณต้องการลบ comment นี้หรือไม่?</p>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  deleteActivityMutation.mutate(deleteConfirm.activityId);
                  setDeleteConfirm(null);
                }}
                disabled={deleteActivityMutation.isPending}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleteActivityMutation.isPending ? 'กำลังลบ...' : 'ลบ'}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleteActivityMutation.isPending}
                className="flex-1 px-4 py-2.5 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-colors disabled:opacity-50"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Gallery */}
      {data?.attachments && data.attachments.length > 0 && (
        <ImageGallery
          images={data.attachments}
          isOpen={isGalleryOpen}
          onClose={() => setIsGalleryOpen(false)}
          initialIndex={galleryIndex}
        />
      )}

      {/* Priority Change Modal */}
      {showPriorityModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
          style={{ 
            touchAction: 'pan-y',
            overscrollBehavior: 'contain',
            WebkitOverflowScrolling: 'touch'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowPriorityModal(false);
              setPriorityReason('');
              setNewPriority('');
            }
          }}
        >
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4 animate-fade-in my-auto"
            style={{ 
              touchAction: 'pan-y',
              overscrollBehavior: 'contain'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-blue-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13l4-8 4 8M3 13h18M7 13l4 8 4-8" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">ปรับความเร่งด่วน</h3>
                <p className="text-sm text-slate-600 mt-1">เลือกความเร่งด่วนใหม่และระบุเหตุผล</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">ความเร่งด่วนใหม่</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const).map((priority) => {
                    const labels: Record<typeof priority, string> = {
                      LOW: 'ต่ำ',
                      MEDIUM: 'ปานกลาง',
                      HIGH: 'สูง',
                      URGENT: 'เร่งด่วน',
                    };
                    const colors: Record<typeof priority, string> = {
                      LOW: 'bg-green-50 text-green-700 border-green-300',
                      MEDIUM: 'bg-blue-50 text-blue-700 border-blue-300',
                      HIGH: 'bg-orange-50 text-orange-700 border-orange-300',
                      URGENT: 'bg-red-50 text-red-700 border-red-300',
                    };
                    const isSelected = newPriority === priority;
                    return (
                      <button
                        key={priority}
                        type="button"
                        onClick={() => setNewPriority(priority)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border-2 ${
                          isSelected
                            ? `${colors[priority]} ring-2 ring-offset-2`
                            : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                        }`}
                      >
                        {labels[priority]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  เหตุผลในการปรับ <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={priorityReason}
                  onChange={(e) => setPriorityReason(e.target.value)}
                  placeholder="กรุณาระบุเหตุผลในการปรับความเร่งด่วน (อย่างน้อย 5 ตัวอักษร)"
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
                <p className="text-xs text-slate-500 mt-1">ต้องมีความยาว 5-500 ตัวอักษร</p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  if (newPriority && priorityReason.trim().length >= 5 && priorityReason.trim().length <= 500) {
                    priorityMutation.mutate(newPriority);
                  }
                }}
                disabled={priorityMutation.isPending || !newPriority || priorityReason.trim().length < 5 || priorityReason.trim().length > 500}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {priorityMutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
              <button
                onClick={() => {
                  setShowPriorityModal(false);
                  setPriorityReason('');
                  setNewPriority('');
                }}
                disabled={priorityMutation.isPending}
                className="flex-1 px-4 py-2.5 bg-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-300 transition-colors disabled:opacity-50"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </MobileLayout>
  );
};
