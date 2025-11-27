import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login: saveAuth } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');

  const mutation = useMutation({
    mutationFn: () => login(phoneNumber),
    onSuccess: (data) => {
      saveAuth(data.user, data.token);
      navigate('/dashboard');
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    mutation.mutate();
  };

  return (
    <div className="min-h-screen bg-brand-navy flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Elements */}
      <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-brand-red/20 via-brand-navy to-brand-navy pointer-events-none" />
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-red/20 rounded-full blur-[100px]" />
      <div className="absolute top-1/2 -left-20 w-72 h-72 bg-blue-500/10 rounded-full blur-[80px]" />

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 shadow-2xl relative z-10 animate-fade-in">
        <div className="text-center mb-10">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gradient-to-br to-slate-100 rounded-2xl flex items-center justify-center shadow-xl transform rotate-3 border border-white/50">
              <span className="text-4xl">📦</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-3 tracking-tight">ยินดีต้อนรับ</h1>
          <p className="text-slate-300 text-base">เข้าสู่ระบบเพื่อใช้งาน Prompt Post</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          {mutation.isError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 text-red-200 text-sm animate-shake backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 flex-shrink-0">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              ไม่พบผู้ใช้งานหมายเลขนี้
            </div>
          )}

          <div className="space-y-2">
            <label className="text-slate-300 text-sm font-medium ml-1">หมายเลขโทรศัพท์</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-slate-400 group-focus-within:text-white transition-colors">
                  <path fillRule="evenodd" d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 006.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 011.767-1.052l3.223.716A1.5 1.5 0 0118 15.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 012.43 8.326 13.019 13.019 0 012 5V3.5z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  if (value.length <= 10) {
                    setPhoneNumber(value);
                  }
                }}
                maxLength={10}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-11 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-red/50 focus:border-transparent transition-all hover:bg-white/10"
                placeholder="08X-XXX-XXXX"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-gradient-to-r from-brand-red to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-brand-red/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
          >
            {mutation.isPending ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>รับรหัส OTP</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
