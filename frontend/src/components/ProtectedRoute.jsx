import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Usage: <ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>
// Omit allowedRoles to just require "logged in, any role".
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};
