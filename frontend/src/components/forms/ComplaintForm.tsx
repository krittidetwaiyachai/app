import { useState } from 'react';
import type { ComplaintPayload, Priority } from '../../types/complaint';
import { Select } from '../ui/Select';
import { translatePriority } from '../../utils/format';
import { uploadImage } from '../../api/complaintApi';

type Props = {
  categories: { id: string; name: string; departmentId?: string; departmentName?: string }[];
  onSubmit: (payload: ComplaintPayload) => void;
  loading?: boolean;
  defaultProjectId?: string;
  isAuthenticated?: boolean;
  onRequireAuth?: () => void;
};

const priorities: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export const ComplaintForm = ({
  categories,
  onSubmit,
  loading,
  defaultProjectId,
  isAuthenticated = false,
  onRequireAuth,
}: Props) => {
  const [step, setStep] = useState(0);
  const [showError, setShowError] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [form, setForm] = useState<ComplaintPayload>({
    title: '',
    description: '',
    categoryId: '',
    priority: 'MEDIUM',
    departmentId: '',
    projectId: defaultProjectId || '',
    attachments: [],
  });
  
  // เก็บ file objects แยกจาก attachments
  const [fileObjects, setFileObjects] = useState<Map<number, File>>(new Map());

  const canNext = step === 0 
    ? form.title && form.title.trim().length >= 3 && form.categoryId 
    : step === 1
    ? form.projectId && form.projectId.trim() !== ''
    : true;

  const handleNext = () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    if (!form.projectId || form.projectId.trim() === '') {
      setShowError(true);
      return;
    }
    if (!form.title || form.title.trim().length < 3) {
      setShowError(true);
      return;
    }
    
    // อัพโหลดรูปภาพไปยัง server ก่อน
    if (form.attachments && form.attachments.length > 0) {
      setUploadingImages(true);
      try {
        const uploadedAttachments = await Promise.all(
          form.attachments.map(async (att, index) => {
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
        onSubmit({ ...form, attachments: uploadedAttachments });
      } catch (error) {
        console.error('Error uploading images:', error);
        setShowError(true);
        setUploadingImages(false);
        return;
      }
    } else {
      onSubmit(form);
    }
  };

  return (

    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="relative flex items-center justify-between px-2 mb-6">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-2 bg-slate-200/60 rounded-full -z-10" />
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-2 bg-gradient-primary rounded-full -z-10 transition-all duration-500 ease-out shadow-sm"
          style={{ width: `${(step / 2) * 100}%` }}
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

      <div className="glass rounded-3xl shadow-large border border-white/40 p-6 animate-slide-up">
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">หัวข้อเรื่อง</label>
              <input
                className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all outline-none shadow-sm hover:border-slate-300"
                placeholder="สรุปปัญหาสั้น ๆ"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">ประเภทปัญหา</label>
              <div className="relative">
                <Select
                  options={categories.map(c => ({ value: c.id, label: c.name }))}
                  value={form.categoryId}
                  onChange={(value) => {
                    const selected = categories.find((c) => c.id === value);
                    setForm({ ...form, categoryId: value, departmentId: selected?.departmentId });
                  }}
                  placeholder="กรุณาเลือกประเภทปัญหา"
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">รายละเอียด</label>
              <textarea
                className="w-full px-4 py-3.5 rounded-xl border-2 border-slate-200 bg-white focus:bg-white focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 transition-all outline-none resize-none shadow-sm hover:border-slate-300"
                placeholder="อธิบายปัญหาให้เจ้าหน้าที่เข้าใจ"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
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
                      onClick={() => setForm({ ...form, priority: p })}
                      className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all border-2 ${
                        form.priority === p 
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
                {form.attachments && form.attachments.length > 0 && (
                  <span className="text-xs text-slate-500 ml-2">
                    ({form.attachments.length}/10)
                  </span>
                )}
              </label>
              <div className="flex items-center gap-4">
                <label className={`flex-1 cursor-pointer ${(form.attachments?.length || 0) >= 10 ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <div className={`w-full h-32 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center bg-slate-50 transition-colors ${
                    (form.attachments?.length || 0) >= 10 ? '' : 'hover:bg-slate-100'
                  }`}>
                    <div className="text-3xl mb-2">📷</div>
                    <span className="text-sm text-slate-500">
                      {(form.attachments?.length || 0) >= 10 
                        ? 'อัพโหลดครบ 10 รูปแล้ว' 
                        : 'กดเพื่อถ่ายรูปหรืออัปโหลด'}
                    </span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      multiple
                      className="hidden" 
                      disabled={(form.attachments?.length || 0) >= 10}
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        const currentCount = form.attachments?.length || 0;
                        const remainingSlots = 10 - currentCount;
                        
                        if (remainingSlots <= 0) {
                          return;
                        }
                        
                        const filesToAdd = files.slice(0, remainingSlots);
                        const currentIndex = form.attachments?.length || 0;
                        const newFileObjects = new Map(fileObjects);
                        const newAttachments = filesToAdd.map((file, idx) => {
                          const url = URL.createObjectURL(file);
                          const attachmentIndex = currentIndex + idx;
                          newFileObjects.set(attachmentIndex, file);
                          return { url, type: 'image' };
                        });
                        
                        setFileObjects(newFileObjects);
                        setForm({ 
                          ...form, 
                          attachments: [...(form.attachments || []), ...newAttachments]
                        });
                        
                        // Reset input
                        e.target.value = '';
                      }}
                    />
                  </div>
                </label>
              </div>
              {form.attachments && form.attachments.length > 0 && (
                <div className="flex gap-2 mt-2 overflow-x-auto pb-2">
                  {form.attachments.map((att, i) => (
                    <div key={i} className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200">
                      <img src={att.url} alt={`preview ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          const newAtts = [...(form.attachments || [])];
                          // Revoke blob URL ถ้าเป็น blob URL
                          if (newAtts[i]?.url.startsWith('blob:')) {
                            URL.revokeObjectURL(newAtts[i].url);
                          }
                          newAtts.splice(i, 1);
                          // ลบ file object
                          const newFileObjects = new Map(fileObjects);
                          newFileObjects.delete(i);
                          // ปรับ index ของ file objects ที่เหลือ
                          const adjustedFileObjects = new Map();
                          newFileObjects.forEach((file, idx) => {
                            if (idx < i) {
                              adjustedFileObjects.set(idx, file);
                            } else if (idx > i) {
                              adjustedFileObjects.set(idx - 1, file);
                            }
                          });
                          setFileObjects(adjustedFileObjects);
                          setForm({ ...form, attachments: newAtts });
                        }}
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
              <input
                className={`w-full px-4 py-3 rounded-xl border transition-all outline-none ${
                  step === 1 && (!form.projectId || form.projectId.trim() === '')
                    ? 'border-red-300 bg-red-50/50 focus:ring-2 focus:ring-red-500/20 focus:border-red-500'
                    : 'border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500'
                }`}
                placeholder="ใส่รหัส/ชื่อโครงการ"
                value={form.projectId || ''}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                required
              />
              {step === 1 && (!form.projectId || form.projectId.trim() === '') && (
                <p className="mt-1 text-xs text-red-600">กรุณาใส่ชื่อโครงการ</p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-slate-50/50 rounded-xl p-4 space-y-3 border border-slate-100">
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                <span className="text-slate-500 text-sm">หัวข้อ</span>
                <span className="font-semibold text-slate-800">{form.title || '-'}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                <span className="text-slate-500 text-sm">ประเภท</span>
                <span className="font-semibold text-slate-800">
                  {categories.find((c) => c.id === form.categoryId)?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                <span className="text-slate-500 text-sm">ความเร่งด่วน</span>
                <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                  form.priority === 'URGENT' ? 'bg-red-100 text-red-700' :
                  form.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' :
                  form.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-green-100 text-green-700'
                }`}>
                  {translatePriority(form.priority)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-200/50">
                <span className="text-slate-500 text-sm">ฝ่ายที่ดูแล</span>
                <span className="font-semibold text-slate-800">
                  {categories.find((c) => c.id === form.categoryId)?.departmentName || '—'}
                </span>
              </div>
              <div>
                <div className="text-slate-500 text-sm mb-1">รายละเอียด</div>
                <div className="text-slate-800 bg-white p-3 rounded-lg border border-slate-100 text-sm whitespace-pre-wrap">
                  {form.description || '-'}
                </div>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-500 text-sm">โครงการ</span>
                <span className="font-semibold text-slate-800">{form.projectId || '-'}</span>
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
          
          {step < 2 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-8 py-3 rounded-xl bg-gradient-primary hover:opacity-90 text-white text-sm font-bold shadow-glow transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
              disabled={!canNext}
            >
              ถัดไป
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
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

      {/* Error Dialog */}
      {showError && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-red-600">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.401 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">ข้อมูลไม่ครบ</h3>
                <p className="text-sm text-slate-600 mt-1">กรุณาใส่ชื่อโครงการ</p>
              </div>
            </div>
            <button
              onClick={() => setShowError(false)}
              className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
            >
              ตกลง
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
