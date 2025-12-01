import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import type { ComplaintPayload, Priority } from '../../types/complaint';
import { Select } from '../ui/Select';
import { ComboboxSelect } from '../ui/ComboboxSelect';
import { MapPicker } from '../ui/MapPicker';
import { translatePriority } from '../../utils/format';
import { uploadImage, getProjects } from '../../api/complaintApi';

type Props = {
  categories: { id: string; name: string; departmentId?: string; departmentName?: string }[];
  onSubmit: (payload: ComplaintPayload) => void;
  loading?: boolean;
  defaultProjectId?: string;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
};

const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

// Zod schema สำหรับ validation
const complaintSchema = z.object({
  title: z.string().min(3, 'หัวข้อต้องมีอย่างน้อย 3 ตัวอักษร'),
  categoryId: z.string().min(1, 'กรุณาเลือกประเภทปัญหา'),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  projectId: z.string().min(1, 'กรุณาใส่ชื่อโครงการ'),
  attachments: z.array(z.object({
    url: z.string(),
    type: z.string(),
  })),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

type ComplaintFormData = z.infer<typeof complaintSchema>;

export const ComplaintForm = ({
  categories,
  onSubmit,
  loading,
  defaultProjectId,
  isAuthenticated = false,
  onRequireAuth,
}: Props) => {
  const [step, setStep] = useState(0);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [fileObjects, setFileObjects] = useState<Map<number, File>>(new Map());

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    trigger,
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      title: '',
      categoryId: '',
      description: '',
      priority: 'MEDIUM',
      projectId: defaultProjectId || '',
      attachments: [],
      latitude: null,
      longitude: null,
    },
    mode: 'onChange',
  });

  const formValues = watch();
  const selectedCategory = categories.find(c => c.id === formValues.categoryId);

  // Fetch projects for dropdown
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: getProjects,
  });

  const projectOptions = projects.map(p => ({ value: p.id, label: p.name }));

  // Check if projectId is valid (exists in options)
  const isValidProject = (projectId: string): boolean => {
    if (!projectId || projectId.trim() === '') return false;
    return projectOptions.some(opt => opt.value === projectId);
  };

  // Validation สำหรับแต่ละ step
  const validateStep = async (stepNumber: number): Promise<boolean> => {
    if (stepNumber === 0) {
      const isValid = await trigger(['title', 'categoryId']);
      return isValid;
    } else if (stepNumber === 1) {
      // Validate that projectId is selected from dropdown
      if (!isValidProject(formValues.projectId || '')) {
        await trigger(['projectId']);
        return false;
      }
      const isValid = await trigger(['projectId']);
      return isValid && isValidProject(formValues.projectId || '');
    }
    return true;
  };

  // Check if current step is valid (for button disabled state)
  const isStepValid = (stepNumber: number): boolean => {
    if (stepNumber === 0) {
      return !!(formValues.title && formValues.title.trim().length >= 3 && formValues.categoryId);
    } else if (stepNumber === 1) {
      // Must select from dropdown, not type custom value
      return isValidProject(formValues.projectId || '');
    }
    return true;
  };

  const handleNext = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }

    const isValid = await validateStep(step);
    if (isValid) {
      if (step === 0) {
        setStep(1);
      } else if (step === 1) {
        setStep(2);
      }
      // Don't go beyond step 2
    }
  };

  const onSubmitForm = async (data: ComplaintFormData) => {
    // Prevent submission if not on step 2 (confirmation)
    if (step !== 2) {
      return;
    }

    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }

    // อัพโหลดรูปภาพไปยัง server ก่อน
    if (data.attachments && data.attachments.length > 0) {
      setUploadingImages(true);
      try {
        const uploadedAttachments = await Promise.all(
          data.attachments.map(async (att, index) => {
            // ถ้าเป็น blob URL ให้อัพโหลด
            if (att.url.startsWith('blob:')) {
              const file = fileObjects.get(index);
              if (file) {
                const uploaded = await uploadImage(file);
                return { url: uploaded.url, type: uploaded.type };
              }
            }
            // ถ้าเป็น URL ที่แท้จริงแล้ว ให้ใช้เลย
            return att;
          })
        );

        setUploadingImages(false);
        onSubmit({ 
          ...data, 
          description: data.description || '', 
          attachments: uploadedAttachments,
          departmentId: selectedCategory?.departmentId 
        });
      } catch (error) {
        console.error('Error uploading images:', error);
        setUploadingImages(false);
        return;
      }
    } else {
      onSubmit({ 
        ...data, 
        description: data.description || '', 
        departmentId: selectedCategory?.departmentId 
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const currentAttachments = formValues.attachments || [];
    const currentCount = currentAttachments.length;
    const remainingSlots = 10 - currentCount;

    if (remainingSlots <= 0) {
      return;
    }

    const filesToAdd = files.slice(0, remainingSlots);
    const newFileObjects = new Map(fileObjects);
    const newAttachments = filesToAdd.map((file, idx) => {
      const url = URL.createObjectURL(file);
      const attachmentIndex = currentCount + idx;
      newFileObjects.set(attachmentIndex, file);
      return { url, type: 'image' };
    });

    setFileObjects(newFileObjects);
    setValue('attachments', [...currentAttachments, ...newAttachments], { shouldValidate: true });

    // Reset input
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    const newAtts = [...(formValues.attachments || [])];
    // Revoke blob URL ถ้าเป็น blob URL
    if (newAtts[index]?.url.startsWith('blob:')) {
      URL.revokeObjectURL(newAtts[index].url);
    }
    newAtts.splice(index, 1);

    // ลบ file object
    const newFileObjects = new Map();
    fileObjects.forEach((file, idx) => {
      if (idx < index) {
        newFileObjects.set(idx, file);
      } else if (idx > index) {
        newFileObjects.set(idx - 1, file);
      }
    });
    setFileObjects(newFileObjects);
    setValue('attachments', newAtts, { shouldValidate: true });
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="relative flex items-center justify-between px-2 mb-6">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-slate-200/60 rounded-full -z-10" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-primary rounded-full -z-10 transition-all duration-500 ease-out shadow-sm"
          style={{ width: `${((step + 1) / 3) * 100}%` }}
        />

        {['ข้อมูล', 'เพิ่มเติม', 'ยืนยัน'].map((label, index) => (
          <div key={label} className="flex flex-col items-center gap-2 bg-transparent px-2 z-10">
            <div
              className={`h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 shadow-medium ${
                index <= step
                  ? 'bg-gradient-primary text-white scale-110 shadow-glow'
                  : 'bg-white text-slate-400 border-2 border-slate-200'
              }`}
            >
              {index + 1}
            </div>
            <span className={`text-xs font-semibold transition-colors duration-300 ${index <= step ? 'text-primary-600' : 'text-slate-400'}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} noValidate>
        <div className="glass rounded-3xl shadow-large border border-white/40 p-6 animate-slide-up relative" style={{ overflow: 'visible' }}>
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  หัวข้อเรื่อง <span className="text-red-500">*</span>
                </label>
                <input
                  {...register('title')}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 transition-all outline-none shadow-sm ${
                    errors.title
                      ? 'border-red-300 bg-red-50/50 focus:ring-2 focus:ring-red-500/30 focus:border-red-500'
                      : 'border-slate-200 bg-white focus:bg-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 hover:border-slate-300'
                  }`}
                  placeholder="สรุปปัญหาสั้น ๆ"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  ประเภทปัญหา <span className="text-red-500">*</span>
                </label>
                <div className="relative" style={{ zIndex: 1000 }}>
                  <Select
                    options={categories.map(c => ({ value: c.id, label: c.name }))}
                    value={formValues.categoryId}
                    onChange={(value) => {
                      const selected = categories.find((c) => c.id === value);
                      setValue('categoryId', value, { shouldValidate: true });
                      if (selected?.departmentId) {
                        // departmentId จะถูกส่งไปใน onSubmit
                      }
                    }}
                    placeholder="กรุณาเลือกประเภทปัญหา"
                  />
                </div>
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-600">{errors.categoryId.message}</p>
                )}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">รายละเอียด</label>
                <textarea
                  {...register('description')}
                  className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all outline-none resize-none shadow-sm hover:border-slate-300"
                  placeholder="อธิบายปัญหาให้เจ้าหน้าที่เข้าใจ"
                  rows={4}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  ตำแหน่งที่เกิดเหตุ <span className="text-xs font-normal text-slate-500">(คลิกบนแผนที่เพื่อระบุตำแหน่ง)</span>
                </label>
                <MapPicker
                  latitude={formValues.latitude}
                  longitude={formValues.longitude}
                  onLocationChange={(lat, lng) => {
                    setValue('latitude', lat, { shouldValidate: true });
                    setValue('longitude', lng, { shouldValidate: true });
                  }}
                />
                {formValues.latitude && formValues.longitude && (
                  <p className="mt-2 text-xs text-slate-600">
                    พิกัด: {formValues.latitude.toFixed(6)}, {formValues.longitude.toFixed(6)}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">ความเร่งด่วน</label>
                <div className="flex flex-wrap gap-2">
                  {priorities.map((p) => {
                    const label = {
                      LOW: 'ต่ำ',
                      MEDIUM: 'ปานกลาง',
                      HIGH: 'สูง',
                      URGENT: 'เร่งด่วน'
                    }[p];

                    const priorityColors: Record<Priority, string> = {
                      LOW: 'bg-green-50 text-green-700 ring-green-500 border-green-200',
                      MEDIUM: 'bg-blue-50 text-blue-700 ring-blue-500 border-blue-200',
                      HIGH: 'bg-orange-50 text-orange-700 ring-orange-500 border-orange-200',
                      URGENT: 'bg-red-50 text-red-700 ring-red-500 border-red-200',
                    };

                    return (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setValue('priority', p, { shouldValidate: true })}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border-2 ${
                          formValues.priority === p
                            ? `${priorityColors[p]} ring-2 ring-offset-2 shadow-sm`
                            : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  รูปภาพประกอบ (สูงสุด 10 รูป)
                  {formValues.attachments && formValues.attachments.length > 0 && (
                    <span className="text-xs text-slate-500 ml-2">
                      ({formValues.attachments.length}/10)
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-4">
                  <label className={`flex-1 cursor-pointer ${(formValues.attachments?.length || 0) >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <div className={`w-full h-32 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 transition-colors ${
                      (formValues.attachments?.length || 0) >= 10 ? '' : 'hover:bg-slate-100'
                    }`}>
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8 text-slate-400 mb-2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                      </svg>
                      <span className="text-sm text-slate-500">
                        {(formValues.attachments?.length || 0) >= 10
                          ? 'อัพโหลดครบ 10 รูปแล้ว'
                          : 'กดเพื่ออัปโหลดรูป'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        disabled={(formValues.attachments?.length || 0) >= 10}
                        onChange={handleFileChange}
                      />
                    </div>
                  </label>
                </div>
                {formValues.attachments && formValues.attachments.length > 0 && (
                  <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
                    {formValues.attachments.map((att: { url: string; type: string }, i: number) => (
                      <div key={i} className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200">
                        <img src={att.url} alt={`preview ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeAttachment(i)}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  โครงการ <span className="text-red-500">*</span>
                </label>
                <div className="relative" style={{ zIndex: 999 }}>
                  <ComboboxSelect
                    options={projectOptions}
                    value={formValues.projectId}
                    onChange={(value) => {
                      setValue('projectId', value, { shouldValidate: true });
                    }}
                    placeholder="ค้นหาหรือกรอกชื่อโครงการ..."
                  />
                </div>
                {errors.projectId && (
                  <p className="mt-1 text-xs text-red-600">{errors.projectId.message}</p>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-slate-50/50 rounded-xl p-4 space-y-3 border border-slate-100">
                <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                  <span className="text-slate-500 text-sm">หัวข้อ</span>
                  <span className="font-semibold text-slate-800">{formValues.title || '-'}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                  <span className="text-slate-500 text-sm">ประเภท</span>
                  <span className="font-semibold text-slate-800">
                    {categories.find((c) => c.id === formValues.categoryId)?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                  <span className="text-slate-500 text-sm">ความเร่งด่วน</span>
                  <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                    formValues.priority === 'URGENT' ? 'bg-red-100 text-red-700' :
                    formValues.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                    formValues.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {translatePriority(formValues.priority)}
                  </span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                  <span className="text-slate-500 text-sm">ฝ่ายที่ดูแล</span>
                  <span className="font-semibold text-slate-800">
                    {selectedCategory?.departmentName || '—'}
                  </span>
                </div>
                <div>
                  <div className="text-slate-500 text-sm mb-1">รายละเอียด</div>
                  <div className="text-slate-800 bg-white p-3 rounded-lg border border-slate-100 text-sm whitespace-pre-wrap">
                    {formValues.description || '-'}
                  </div>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-slate-500 text-sm">โครงการ</span>
                  <span className="font-semibold text-slate-800">{formValues.projectId || '-'}</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6 mt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(s - 1, 0))}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                step === 0 || loading
                  ? 'text-slate-300 cursor-not-allowed'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              disabled={step === 0 || loading}
            >
              ย้อนกลับ
            </button>

            {step === 0 || step === 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-8 py-3 rounded-xl bg-gradient-primary hover:opacity-90 text-white text-sm font-bold shadow-glow transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                disabled={!isStepValid(step) || loading}
              >
                ถัดไป
              </button>
            ) : (
              <button
                type="submit"
                className="px-8 py-3 rounded-xl bg-gradient-primary hover:opacity-90 text-white text-sm font-bold shadow-glow transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none min-w-[120px]"
                disabled={loading || uploadingImages}
              >
                {loading || uploadingImages ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {uploadingImages ? 'กำลังอัพโหลดรูปภาพ...' : 'กำลังส่ง...'}
                  </span>
                ) : (
                  'ส่งเรื่อง'
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
