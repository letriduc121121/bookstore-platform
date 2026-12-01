import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROLES, useAuth } from '../context/AuthContext';

export default function RequireRole({ allowed = [], anyPermissions = [] }) {
  const { currentRole, currentUser, hasPermission, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div style={{ padding: 32 }}>Đang kiểm tra phiên đăng nhập...</div>;
  if (!currentUser) return <Navigate to="/login" state={{ from: location }} replace />;
  const roleAllowed = allowed.length === 0 || allowed.includes(currentRole);
  const permissionAllowed = anyPermissions.length === 0
    || currentRole === ROLES.ADMIN || anyPermissions.some(hasPermission);
  if (!roleAllowed || !permissionAllowed) return <Navigate to="/" replace />;
  return <Outlet />;
}
