import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({
  role,
  roles,
  children
}) {
  const { user } = useAuth();
  const location = useLocation();

  // User login nahi hai
  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // Multiple roles allowed
  if (roles && roles.length > 0) {
    if (!roles.includes(user.role)) {
      return <Navigate to="/" replace />;
    }
  }

  // Single role allowed
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}