/* eslint-disable react/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/auth';

export const ROLES = {
  GUEST: 'GUEST',
  CUSTOMER: 'CUSTOMER',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN',
};

export const PERMISSIONS = {
  CATALOG_MANAGE: 'CATALOG_MANAGE',
  ORDER_MANAGE: 'ORDER_MANAGE',
  WAREHOUSE_MANAGE: 'WAREHOUSE_MANAGE',
  POST_MANAGE: 'POST_MANAGE',
  REVIEW_MODERATE: 'REVIEW_MODERATE',
  CHAT_MANAGE: 'CHAT_MANAGE',
};

export const ROLE_LABELS = {
  GUEST: 'Khách vãng lai',
  CUSTOMER: 'Khách hàng',
  STAFF: 'Nhân viên tác nghiệp',
  ADMIN: 'Quản trị viên',
};

export const PERMISSION_LABELS = {
  CATALOG_MANAGE: 'Quản lý danh mục & sách',
  ORDER_MANAGE: 'Xử lý đơn hàng',
  WAREHOUSE_MANAGE: 'Quản lý kho vận',
  POST_MANAGE: 'Quản lý bài viết',
  REVIEW_MODERATE: 'Kiểm duyệt đánh giá',
  CHAT_MANAGE: 'Chăm sóc & chat khách hàng',
};

const SESSION_KEY = 'springBookAuth';
const AuthContext = createContext(null);

function readSession() {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    const session = saved ? JSON.parse(saved) : null;
    return typeof session?.token === 'string' && !session.token.startsWith('demo-') ? session : null;
  } catch {
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [loading, setLoading] = useState(() => Boolean(readSession()?.token));
  const token = session?.token;

  function saveSession(accessToken, user, rememberMe) {
    const next = { token: accessToken, user };
    clearSession();
    (rememberMe ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    return user;
  }

  useEffect(() => {
    if (!token) return;
    let active = true;
    authApi.getCurrentUser(token)
      .then((user) => {
        if (!active) return;
        const stored = readSession();
        if (stored?.token !== token) return;
        const updated = { ...stored, user };
        const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
        storage.setItem(SESSION_KEY, JSON.stringify(updated));
        setSession(updated);
      })
      .catch(() => {
        if (active) {
          clearSession();
          setSession(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token]);

  const login = async (identifier, password, rememberMe = false) => {
    const isGuest = session?.token && session?.user?.role === ROLES.GUEST;
    const result = await authApi.login(identifier.trim(), password, isGuest ? session.token : undefined);
    if (!result?.accessToken || !result?.user?.role) throw new Error('Phản hồi đăng nhập không hợp lệ.');
    return saveSession(result.accessToken, result.user, rememberMe);
  };

  const registerAccount = async (details) => {
    const isGuest = session?.token && session?.user?.role === ROLES.GUEST;
    if (isGuest) {
      const result = await authApi.register(details, session.token);
      if (!result?.accessToken || !result?.user?.role) throw new Error('Phản hồi đăng ký không hợp lệ.');
      saveSession(result.accessToken, result.user, false);
      return { mergedAndSignedIn: true, user: result.user };
    }
    await authApi.register(details);
    return { mergedAndSignedIn: false };
  };

  const initGuest = async () => {
    if (session?.token) return session.token;
    const result = await authApi.loginAsGuest();
    if (!result?.accessToken) throw new Error('Không thể tạo phiên khách.');
    saveSession(result.accessToken, result.user, false);
    return result.accessToken;
  };

  const googleLogin = async (idToken, rememberMe = false) => {
    const result = await authApi.googleLogin(idToken);
    if (!result?.accessToken) throw new Error('Phản hồi đăng nhập Google không hợp lệ.');
    const user = await authApi.getCurrentUser(result.accessToken);
    return saveSession(result.accessToken, user, rememberMe);
  };

  const logout = async () => {
    const accessToken = session?.token;
    clearSession();
    setSession(null);
    if (accessToken) {
      try { await authApi.logout(accessToken); } catch { /* ignore */ }
    }
  };

  const refreshUser = async () => {
    if (!token) return null;
    const user = await authApi.getCurrentUser(token);
    const stored = readSession();
    if (stored?.token !== token) return null;
    const updated = { ...stored, user };
    const storage = localStorage.getItem(SESSION_KEY) ? localStorage : sessionStorage;
    storage.setItem(SESSION_KEY, JSON.stringify(updated));
    setSession(updated);
    return user;
  };

  const currentUser = session?.user || null;
  const currentRole = currentUser?.role || ROLES.GUEST;
  const roles = currentRole === ROLES.GUEST ? [] : [currentRole];
  const permissions = currentUser?.permissions || [];
  const hasPermission = (permission) => currentRole === ROLES.ADMIN || permissions.includes(permission);
  const isStaffOrAdmin = currentRole === ROLES.STAFF || currentRole === ROLES.ADMIN;

  return (
    <AuthContext.Provider value={{
      currentUser,
      currentRole,
      roles,
      permissions,
      token: session?.token || null,
      loading,
      login,
      registerAccount,
      initGuest,
      googleLogin,
      logout,
      refreshUser,
      hasPermission,
      isStaffOrAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
