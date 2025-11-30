import { useState } from 'react';
import { MobileLayout } from '../components/layout/MobileLayout';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginRequiredModal } from '../components/ui/LoginRequiredModal';
import { motion } from 'framer-motion';

const services = [
  {
    id: 'track-status',
    title: 'ติดตามสถานะ',
    description: 'ตรวจสอบความคืบหน้าของเรื่องร้องเรียน',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
      </svg>
    ),
    gradient: 'from-[var(--blue-primary)] to-[var(--blue-accent)]',
    route: '/track-status',
    requiresAuth: true,
  },
  {
    id: 'new-complaint',
    title: 'แจ้งเรื่องร้องเรียน',
    description: 'ส่งเรื่องถึงเจ้าหน้าที่โดยตรง',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
    gradient: 'from-[var(--blue-accent)] to-[var(--blue-primary)]',
    route: '/complaints/new',
    requiresAuth: true,
  },
];

export const ServicesPage = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');

  const handleServiceClick = (service: typeof services[0]) => {
    if (service.requiresAuth && (!user || !token)) {
      setLoginModalMessage(`คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถ${service.title.toLowerCase()}ได้`);
      setShowLoginModal(true);
      return;
    }
    navigate(service.route);
  };

  const handleLoginConfirm = () => {
    setShowLoginModal(false);
    navigate('/login');
  };

  return (
    <>
      <MobileLayout 
        contentPaddingTop="pt-20"
        contentPaddingX="px-0"
      >
        <div className="w-full">
          {/* Header Section */}
          <div className="px-6 py-6">
            <h1 className="text-2xl font-bold text-[var(--blue-dark)] mb-2">บริการ</h1>
            <p className="text-sm text-slate-500">เลือกบริการที่ต้องการใช้งาน</p>
          </div>

          {/* Services Grid - Bento Style */}
          <div className="px-6 pb-6 space-y-4">
            {services.map((service, index) => (
              <motion.button
                key={service.id}
                onClick={() => handleServiceClick(service)}
                className="group w-full text-left glass rounded-3xl p-6 hover:shadow-xl transition-all duration-300 flex items-center justify-between hover:-translate-y-0.5 border border-white/35"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Icon Container */}
                  <div className="relative flex-shrink-0">
                    <div className={`absolute inset-0 bg-gradient-to-br ${service.gradient} rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity`} />
                    <div className={`relative w-14 h-14 bg-gradient-to-br ${service.gradient} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[var(--blue-primary)]/30 group-hover:scale-105 transition-transform`}>
                      {service.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-[var(--blue-dark)] mb-1">{service.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2">{service.description}</p>
                  </div>
                </div>

                {/* Arrow Icon */}
                <div className="flex-shrink-0 ml-4">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    strokeWidth={2.5} 
                    stroke="currentColor" 
                    className="w-5 h-5 text-[var(--blue-primary)] group-hover:translate-x-1 transition-transform"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </MobileLayout>

      {/* Login Required Modal */}
      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onConfirm={handleLoginConfirm}
        message={loginModalMessage}
      />
    </>
  );
};
