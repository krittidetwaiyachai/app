import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'framer-motion';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login: saveAuth } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mutation = useMutation({
    mutationFn: () => login(phoneNumber),
    onSuccess: (data) => {
      saveAuth(data.user, data.token);
      navigate('/dashboard');
    },
    onError: () => {
      setIsSubmitting(false);
    },
  });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || mutation.isPending) return;
    
    setIsSubmitting(true);
    mutation.mutate();
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
      },
    },
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans bg-[var(--surface-base)]">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[85vw] h-[45vh] bg-gradient-to-br from-[rgba(26,115,232,0.25)] via-transparent to-transparent blur-[160px]" />
        <div className="absolute bottom-[-5%] right-0 w-[60vw] h-[35vh] bg-gradient-to-tr from-[rgba(54,209,249,0.15)] via-transparent to-transparent blur-[120px]" />
        <div className="absolute top-1/2 left-[-10%] w-[50vw] h-[30vh] bg-gradient-to-r from-[rgba(26,115,232,0.1)] via-transparent to-transparent blur-[100px]" />
      </div>

      {/* Back Button */}
      <motion.button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 z-20 p-3 glass rounded-2xl border border-white/30 hover:bg-white/50 transition-all group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-[var(--blue-primary)] group-hover:-translate-x-1 transition-transform">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
      </motion.button>

      <motion.div
        className="w-full max-w-sm relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Logo & Welcome Section */}
        <motion.div className="mb-8 text-center" variants={itemVariants}>
          <div className="flex justify-center mb-6">
            <div className="relative">
              {/* Glow Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-3xl blur-2xl opacity-40 animate-pulse" />
              {/* Glassmorphism Container */}
              <div className="relative glass-strong rounded-3xl p-6 border border-white/30">
                <div className="w-20 h-20 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10 text-white">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 00-1.06.44z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gradient-primary mb-2">ยินดีต้อนรับ</h1>
          <p className="text-sm" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>เข้าสู่ระบบเพื่อใช้งาน Report App</p>
        </motion.div>

        {/* Login Form */}
        <motion.div
          className="glass-strong rounded-3xl p-6 sm:p-8 border border-white/30"
          variants={itemVariants}
          style={{ boxShadow: 'none' }}
        >
          <form onSubmit={onSubmit} className="space-y-6">
            <AnimatePresence>
              {mutation.isError && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="glass rounded-2xl p-4 border border-red-200/50 bg-red-50/50 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-3 text-red-700 text-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 flex-shrink-0">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                    </svg>
                    <span>ไม่พบผู้ใช้งานหมายเลขนี้</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-sm font-semibold mb-2" style={{ color: '#0A2342' }}>
                หมายเลขโทรศัพท์
              </label>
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
                className="w-full panel-solid rounded-2xl py-3.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--blue-primary)]/40 transition-all"
                style={{ color: '#0A2342' }}
                placeholder="08X-XXX-XXXX"
                required
                disabled={mutation.isPending}
              />
            </div>

            {/* Submit Button with Animation */}
            <motion.button
              type="submit"
              disabled={mutation.isPending || !phoneNumber}
              className="w-full relative overflow-hidden group"
              whileHover={{ scale: mutation.isPending ? 1 : 1.02 }}
              whileTap={{ scale: mutation.isPending ? 1 : 0.98 }}
              transition={{ duration: 0.2 }}
            >
              {/* Button Glow */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl blur-lg opacity-50"
                animate={{
                  opacity: mutation.isPending ? 0.3 : [0.5, 0.7, 0.5],
                }}
                transition={{
                  duration: mutation.isPending ? 0 : 2,
                  repeat: mutation.isPending ? 0 : Infinity,
                }}
              />

              {/* Ripple Effect */}
              <AnimatePresence>
                {isSubmitting && (
                  <motion.div
                    className="absolute inset-0 bg-white/30 rounded-2xl"
                    initial={{ scale: 0, opacity: 0.8 }}
                    animate={{
                      scale: [0, 1.5, 2],
                      opacity: [0.8, 0.4, 0],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.6,
                      times: [0, 0.5, 1],
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Button Content */}
              <div className="relative bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
                <AnimatePresence mode="wait">
                  {mutation.isPending ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-3"
                    >
                      <motion.div
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                      <span>กำลังส่งรหัส OTP...</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="submit"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center gap-2"
                    >
                      <span>รับรหัส OTP</span>
                      <motion.svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-5 h-5"
                        animate={{ x: [0, 4, 0] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      >
                        <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                      </motion.svg>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
};
