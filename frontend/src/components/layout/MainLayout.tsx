import { Outlet } from 'react-router-dom';
import { BottomNav } from '../navigation/BottomNav';

export const MainLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 relative">
      <Outlet />
      <BottomNav />
    </div>
  );
};
