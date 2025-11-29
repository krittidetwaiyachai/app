import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const RedirectToLogin = () => {
  const { user, token } = useAuth();
  
  if (!user || !token) {
    return <Navigate to="/login" replace />;
  }
  
  return <Navigate to="/dashboard" replace />;
};

