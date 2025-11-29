import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';

import { LoginPage } from './pages/LoginPage';
import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Lazy load pages for code splitting
const ComplaintListPage = lazy(() => import('./pages/ComplaintListPage').then(m => ({ default: m.ComplaintListPage })));
const ComplaintCreatePage = lazy(() => import('./pages/ComplaintCreatePage').then(m => ({ default: m.ComplaintCreatePage })));
const ComplaintDetailPage = lazy(() => import('./pages/ComplaintDetailPage').then(m => ({ default: m.ComplaintDetailPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then(m => ({ default: m.ServicesPage })));
const TrackStatusPage = lazy(() => import('./pages/TrackStatusPage').then(m => ({ default: m.TrackStatusPage })));
const AssignedComplaintsPage = lazy(() => import('./pages/AssignedComplaintsPage').then(m => ({ default: m.AssignedComplaintsPage })));

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="text-slate-500">กำลังโหลด...</div>
  </div>
);

function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route element={<MainLayout />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="/dashboard"
            element={
              <Suspense fallback={<PageLoader />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="/complaints"
            element={
              <Suspense fallback={<PageLoader />}>
                <ComplaintListPage />
              </Suspense>
            }
          />
          <Route
            path="/complaints/new"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <ComplaintCreatePage />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints/:id"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <ComplaintDetailPage />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <Suspense fallback={<PageLoader />}>
                <ProfilePage />
              </Suspense>
            }
          />
          <Route
            path="/services"
            element={
              <Suspense fallback={<PageLoader />}>
                <ServicesPage />
              </Suspense>
            }
          />
          <Route
            path="/track-status"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <TrackStatusPage />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route
            path="/assigned-complaints"
            element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <AssignedComplaintsPage />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
