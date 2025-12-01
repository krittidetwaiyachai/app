import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createComplaint, getCategories } from '../api/complaintApi';
import { ComplaintForm } from '../components/forms/ComplaintForm';
import { MobileLayout } from '../components/layout/MobileLayout';
import { SuccessModal } from '../components/ui/SuccessModal';
import { useAuth } from '../hooks/useAuth';
import { queryClient } from '../store/queryClient';

export const ComplaintCreatePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const mutation = useMutation({
    mutationFn: createComplaint,
    onSuccess: () => {
      // Invalidate complaints cache เพื่อให้ refresh ข้อมูลใหม่
      queryClient.invalidateQueries({ queryKey: ['complaints'] });
      // แสดง success modal
      setShowSuccessModal(true);
    },
  });

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    navigate('/services');
  };

  return (
    <MobileLayout 
      contentPaddingTop="pt-20"
    >
      <div className="w-full px-0">
        <div className="border-b-2 border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-6 py-4">
          <div className="flex items-center gap-3 mb-2">
            <button 
              onClick={() => navigate(-1)}
              className="w-10 h-10 flex items-center justify-center rounded-xl bg-white hover:bg-blue-100 text-blue-600 transition-colors shadow-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">แจ้งเรื่องร้องเรียน</h1>
              <p className="text-xs text-blue-700 mt-0.5">กรอกข้อมูลให้ครบถ้วน</p>
            </div>
          </div>
        </div>
        <div className="px-6 py-4" style={{ overflow: 'visible' }}>

          {isLoading && <div className="text-sm text-slate-400 text-center py-4">กำลังโหลดหมวดปัญหา...</div>}
          
          <ComplaintForm
            categories={categories}
            loading={mutation.isPending}
            onSubmit={(payload) => mutation.mutate(payload)}
            isAuthenticated={!!user}
            onRequireAuth={() => navigate('/login')}
          />
          {mutation.isError && <div className="text-sm text-red-600 mt-3 p-3 bg-red-50 border-l-4 border-red-500 rounded">ส่งเรื่องไม่สำเร็จ ลองอีกครั้ง</div>}
        </div>
      </div>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        title="ส่งเรื่องสำเร็จ"
        message="เรื่องร้องเรียนของคุณถูกส่งเรียบร้อยแล้ว ทีมงานจะดำเนินการติดต่อกลับในเร็วๆ นี้"
        buttonText="ตกลง"
        onButtonClick={handleSuccessModalClose}
      />
    </MobileLayout>
  );
};
