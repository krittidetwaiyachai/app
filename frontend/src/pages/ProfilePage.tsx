import { useAuth } from '../hooks/useAuth';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import React from 'react';
import type { Role } from '../types/user';
import { motion } from 'framer-motion';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-6">
    <h3 className="text-xs font-bold uppercase tracking-wider mb-3 px-1" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
      {title}
    </h3>
    <div className="glass rounded-2xl overflow-hidden border border-white/30">
      {children}
    </div>
  </div>
);

const MenuItem = ({ 
  icon, 
  label, 
  value, 
  hasArrow = true, 
  isToggle = false, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value?: string; 
  hasArrow?: boolean; 
  isToggle?: boolean;
  onClick?: () => void;
}) => (
  <motion.div 
    onClick={onClick}
    className="flex items-center justify-between p-4 border-b border-white/20 last:border-0 cursor-pointer group"
    whileTap={{ scale: 0.98 }}
    transition={{ duration: 0.1 }}
  >
    <div className="flex items-center gap-3 flex-1">
      <div className="w-10 h-10 bg-gradient-to-br from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 rounded-xl flex items-center justify-center group-hover:from-[var(--blue-primary)]/30 group-hover:to-[var(--blue-accent)]/30 transition-all">
        <div className="text-[var(--blue-primary)]">{icon}</div>
      </div>
      <div className="flex-1">
        <div className="font-semibold text-sm" style={{ color: '#0A2342' }}>{label}</div>
        {value && <div className="text-xs mt-0.5" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>{value}</div>}
      </div>
    </div>
    <div className="flex items-center gap-2">
      {isToggle ? (
        <div className="w-11 h-6 bg-slate-200 rounded-full relative transition-colors group-hover:bg-slate-300">
          <div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform" />
        </div>
      ) : hasArrow ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 group-hover:translate-x-1 transition-transform" style={{ color: 'rgba(10, 35, 66, 0.4)' }}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      ) : null}
    </div>
  </motion.div>
);

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const roleLabel = (role?: Role) => {
    switch (role) {
      case 'ADMIN':
        return 'Admin';
      case 'OFFICER':
        return 'Employee';
      case 'RESIDENT':
        return 'User';
      default:
        return undefined;
    }
  };

  const displayName = roleLabel(user?.role) || user?.name || 'User';
  const displayInitial = displayName.charAt(0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <MobileLayout
      variant="profile"
      sheetMarginTop="pt-24"
      headerHeight="h-[240px]"
    >
      {user && (
        <motion.div
          className="flex flex-col justify-start px-6 pb-6 relative z-20"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="glass rounded-2xl p-5 border border-white/30">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl blur-lg opacity-40" />
                <div className="relative w-16 h-16 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl flex items-center justify-center text-2xl font-bold text-white">
                  {displayInitial}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-bold text-gradient-primary mb-1">{displayName}</h1>
                <p className="text-sm font-medium" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>{user.phoneNumber}</p>
                {user.role && (
                  <div className="mt-2">
                    <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-gradient-to-r from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 text-[var(--blue-primary)]">
                      {roleLabel(user.role)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="glass-strong rounded-t-[30px] min-h-[calc(100vh-200px)]" style={{ boxShadow: 'none', border: 'none' }}>
        {!user ? (
          <div className="flex flex-col items-center justify-center min-h-[calc(100vh-300px)] px-6 py-12">
            {/* Decorative Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-br from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 rounded-full blur-3xl" />
              <div className="absolute bottom-20 right-1/4 w-48 h-48 bg-gradient-to-tr from-[var(--blue-accent)]/15 to-transparent rounded-full blur-2xl" />
            </div>

            {/* Main Content */}
            <div className="relative z-10 w-full max-w-sm space-y-8">
              {/* Icon Container with Glassmorphism */}
              <div className="flex justify-center">
                <div className="relative">
                  {/* Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-3xl blur-2xl opacity-40 animate-pulse" />
                  {/* Glassmorphism Container */}
                  <div className="relative glass-strong rounded-3xl p-6 border border-white/30">
                    <div className="w-20 h-20 bg-gradient-to-br from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-10 h-10 text-white">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Text Content */}
              <div className="text-center space-y-3">
                <h2 className="text-2xl font-bold text-gradient-primary">ยังไม่ได้เข้าสู่ระบบ</h2>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(10, 35, 66, 0.7)' }}>
                  กรุณาเข้าสู่ระบบเพื่อเข้าถึงข้อมูลส่วนตัว<br />และใช้งานฟีเจอร์ต่างๆ ของแอปพลิเคชัน
                </p>
              </div>

              {/* Benefits Cards */}
              <div className="space-y-3">
                <div className="glass rounded-2xl p-4 border border-white/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--blue-primary)]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold mb-1" style={{ color: '#0A2342' }}>ดูตู้จดหมาย</h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
                        ตรวจสอบและจัดการเรื่องร้องเรียนทั้งหมดของคุณ
                      </p>
                    </div>
                  </div>
                </div>

                <div className="glass rounded-2xl p-4 border border-white/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--blue-primary)]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h11.25c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold mb-1" style={{ color: '#0A2342' }}>ติดตามสถานะ</h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
                        ติดตามความคืบหน้าของเรื่องร้องเรียนแบบเรียลไทม์
                      </p>
                    </div>
                  </div>
                </div>

                <div className="glass rounded-2xl p-4 border border-white/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-[var(--blue-primary)]/20 to-[var(--blue-accent)]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[var(--blue-primary)]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold mb-1" style={{ color: '#0A2342' }}>แจ้งเรื่องร้องเรียน</h3>
                      <p className="text-xs leading-relaxed" style={{ color: 'rgba(10, 35, 66, 0.6)' }}>
                        ส่งเรื่องร้องเรียนใหม่ได้ทันทีผ่านระบบออนไลน์
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Login Button */}
              <button
                onClick={() => navigate('/login')}
                className="w-full relative group"
              >
                {/* Button Glow */}
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                {/* Button */}
                <div className="relative bg-gradient-to-r from-[var(--blue-primary)] to-[var(--blue-accent)] text-white font-semibold py-4 px-6 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>
                  <span>เข้าสู่ระบบ</span>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 px-6 py-4">
            {/* Account Settings */}
            <Section title="บัญชีผู้ใช้">
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>}
                label="ข้อมูลส่วนตัว"
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>}
                label="ตั้งค่าความปลอดภัย"
              />
              
              {user.role === 'OFFICER' && (
                <MenuItem 
                  icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" /></svg>}
                  label="สถานะการทำงาน (Online)"
                  isToggle
                />
              )}

              {user.role === 'ADMIN' && (
                <MenuItem 
                  icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                  label="จัดการระบบ"
                />
              )}
            </Section>

            <Section title="การแจ้งเตือน">
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>}
                label="การแจ้งเตือนทั้งหมด"
                isToggle
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" /></svg>}
                label="การแจ้งพัสดุมาใหม่อัตโนมัติ"
                isToggle
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>}
                label="การเปิดรับเอกสารจากหน่วยงาน"
              />
            </Section>

            <Section title="ทั่วไป">
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" /></svg>}
                label="ภาษา"
                value="ไทย | EN"
                hasArrow={false}
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg>}
                label="คำถามที่พบบ่อย"
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" /></svg>}
                label="ติดต่อเจ้าหน้าที่"
              />
            </Section>

            <Section title="นโยบาย">
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>}
                label="นโยบายการคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy)"
              />
              <MenuItem 
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" /></svg>}
                label="เงื่อนไขและข้อกำหนดการใช้บริการ"
              />
            </Section>

            <motion.button 
              onClick={handleLogout}
              className="w-full relative group overflow-hidden mb-8"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Button Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
              {/* Button */}
              <div className="relative bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
                <span>ออกจากระบบ</span>
              </div>
            </motion.button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};
