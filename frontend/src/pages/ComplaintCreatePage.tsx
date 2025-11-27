import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createComplaint, getCategories } from '../api/complaintApi';
import { ComplaintForm } from '../components/forms/ComplaintForm';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useAuth } from '../hooks/useAuth';

export const ComplaintCreatePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: categories = [], isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const mutation = useMutation({
    mutationFn: createComplaint,
    onSuccess: () => {
      navigate('/services');
    },
  });

  return (
    <MobileLayout 
      headerHeight="h-[120px]"
      contentPaddingTop="pt-[140px]"
    >
      <div className="mb-6 animate-fade-in">
        <button 
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-2 text-slate-500 hover:text-brand-navy transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          <span className="font-medium">ย้อนกลับ</span>
        </button>

        <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-700 to-secondary-700 bg-clip-text text-transparent">
          แจ้งเรื่องร้องเรียน
        </h1>
        <p className="text-sm text-slate-500 mt-1">กรอกข้อมูลให้ครบถ้วนเพื่อการดำเนินการที่รวดเร็ว</p>
      </div>

      {isLoading && <div>กำลังโหลดหมวดปัญหา...</div>}
      

      <ComplaintForm
        categories={categories}
        loading={mutation.isPending}
        onSubmit={(payload) => mutation.mutate(payload)}
        isAuthenticated={!!user}
        onRequireAuth={() => navigate('/login')}
      />
      {mutation.isError && <div className="text-sm text-red-600 mt-2">ส่งเรื่องไม่สำเร็จ ลองอีกครั้ง</div>}
    </MobileLayout>
  );
};
