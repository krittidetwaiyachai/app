import { useParams, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { addActivity, getComplaint, updateComplaintStatus, addInternalNote, assignComplaint, updateActivity, deleteActivity } from '../api/complaintApi';
import { MobileLayout } from '../components/layout/MobileLayout';
import { StatusBadge } from '../components/badges/StatusBadge';
import { formatDate, translatePriority } from '../utils/format';
import { useState, useRef, useEffect } from 'react';
import { queryClient } from '../store/queryClient';
import { useAuth } from '../hooks/useAuth';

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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => getComplaint(id || ''),
    enabled: !!id,
  });

  const mutation = useMutation({
    mutationFn: () => addActivity(id || '', { action: 'comment', comment: note }),
    onSuccess: () => {
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => updateComplaintStatus(id || '', status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
    },
  });

  const internalNoteMutation = useMutation({
    mutationFn: () => addInternalNote(id || '', internalNote),
    onSuccess: () => {
      setInternalNote('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
    },
  });

  const assignMutation = useMutation({
    mutationFn: () => assignComplaint(id || '', user?.id || ''),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
    },
  });

  const updateActivityMutation = useMutation({
    mutationFn: ({ activityId, comment }: { activityId: string; comment: string }) => 
      updateActivity(id || '', activityId, comment),
    onSuccess: () => {
      setEditingActivityId(null);
      setEditingComment('');
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
    },
  });

  const deleteActivityMutation = useMutation({
    mutationFn: (activityId: string) => deleteActivity(id || '', activityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complaint', id] });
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
      window.addEventListener('scroll', calculatePosition, true);
      window.addEventListener('resize', calculatePosition);
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('scroll', calculatePosition, true);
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

  const isOfficer = ['OFFICER', 'ADMIN'].includes(user?.role || '');
  const isAssignedToMe = data?.assigneeId === user?.id;

  return (
    <MobileLayout 
      headerHeight="h-[120px]"
      contentPaddingTop="pt-[140px]"
    >
      {isLoading || !data ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-slate-500">กำลังโหลด...</div>
        </div>
      ) : (
      <div className="space-y-3">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-2 text-slate-500 hover:text-brand-navy transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          <span className="font-medium">ย้อนกลับ</span>
        </button>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-lg font-semibold">{data.title}</h1>
            <p className="text-sm text-slate-600">{data.description}</p>
            <div className="text-[11px] text-slate-500 mt-1">อัปเดต: {formatDate(data.updatedAt)}</div>
          </div>
          <StatusBadge status={data.status} />
        </div>

        {/* รายละเอียดผู้แจ้ง - เฉพาะพนักงานขึ้นไป */}
        {isOfficer && (data.createdByName || data.createdBy) && (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-4 shadow-lg">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                  <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="font-bold text-base text-purple-900">รายละเอียดผู้แจ้ง</div>
            </div>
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
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-4 shadow-lg space-y-4 relative overflow-visible">
            {/* Header with icon */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                  <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003c.001.021.001.042.001.063a.75.75 0 01-.363.684l-1.5.75a.75.75 0 11-.672-1.342l1.5-.75H3.75a.75.75 0 01-.75-.75v-.063zM17.25 19.125l-.75.75a.75.75 0 11-1.342-.672l.75-.75h1.342z" />
                </svg>
              </div>
              <div className="font-bold text-base text-blue-900">การจัดการ (เจ้าหน้าที่)</div>
            </div>
            
            {/* Self-Assign Button */}
            {!isAssignedToMe && (
              <button
                onClick={() => assignMutation.mutate()}
                disabled={assignMutation.isPending}
                className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 text-sm font-semibold disabled:opacity-50 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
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

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="px-2 py-1 bg-slate-100 rounded-full">ประเภท: {data.category?.name}</span>
          <span className="px-2 py-1 bg-slate-100 rounded-full">เร่งด่วน: {translatePriority(data.priority)}</span>
          <span className="px-2 py-1 bg-slate-100 rounded-full">
            ฝ่าย: {data.departmentName || data.category?.department?.name || '-'}
          </span>
          {data.assigneeId && (
            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">
              ผู้รับผิดชอบ: {isAssignedToMe ? 'ฉัน' : data.assigneeName || data.assignee?.name || data.assigneeId}
            </span>
          )}
        </div>

        <div className="bg-white border rounded-xl p-3">
          <div className="font-semibold mb-2 text-sm">Timeline</div>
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
                  className={`text-sm rounded-lg p-2 border ${
                    isInternal ? 'bg-yellow-50 border-yellow-200' : 'bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start text-xs text-slate-600">
                    <span>
                      {act.performedBy?.department?.name || act.performedBy?.name || 'ระบบ'}
                      {isInternal && <span className="ml-2 text-yellow-700 font-semibold">🔒 บันทึกภายใน</span>}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{formatDate(act.createdAt)}</span>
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
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 space-y-2">
            <div className="font-semibold text-sm text-yellow-900">🔒 บันทึกภายใน (เจ้าหน้าที่เท่านั้น)</div>
            <textarea
              className="w-full border rounded-lg px-3 py-2 text-sm"
              rows={3}
              placeholder="บันทึกภายในที่ลูกค้าไม่เห็น..."
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
            />
            <button
              onClick={() => internalNoteMutation.mutate()}
              className="w-full rounded-lg bg-yellow-600 text-white py-2 text-sm disabled:opacity-50 hover:bg-yellow-700 transition-colors"
              disabled={!internalNote || internalNoteMutation.isPending}
            >
              {internalNoteMutation.isPending ? 'กำลังบันทึก...' : 'บันทึกภายใน'}
            </button>
          </div>
        )}

        {/* Public Comment (OFFICER/ADMIN) */}
        {isOfficer && (
          <div className="bg-white border rounded-xl p-3 space-y-2">
            <div className="font-semibold text-sm">เพิ่มบันทึก (สาธารณะ)</div>
            <textarea
              className="w-full border rounded-lg px-3 py-2 text-sm"
              rows={3}
              placeholder="บันทึกการดำเนินการที่ลูกค้าเห็นได้..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button
              onClick={() => mutation.mutate()}
              className="w-full rounded-lg bg-brand-navy text-white py-2 text-sm disabled:opacity-50 hover:bg-blue-700 transition-colors"
              disabled={!note || mutation.isPending}
            >
              {mutation.isPending ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        )}
      </div>
      )}

      {/* Confirmation Dialog */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 animate-fade-in">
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
    </MobileLayout>
  );
};
