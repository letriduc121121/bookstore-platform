import React from 'react';
import { LogOut, UserCheck } from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../../../features/auth/context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminHeader() {
  const { currentRole, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={{
      height: '64px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0f172a' }}>
        Hệ thống Quản lý Spring Book
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '50%',
          backgroundColor: 'var(--primary)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <UserCheck size={18} />
        </div>
        <div style={{ lineHeight: 1.2 }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1e293b' }}>
            {currentUser?.fullName || ROLE_LABELS[currentRole]}
          </div>
          <div style={{ fontSize: '0.6875rem', color: '#64748b' }}>
            {ROLE_LABELS[currentRole]}
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          title="Đăng xuất"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            color: '#dc2626',
            borderRadius: '6px',
            border: '1px solid #fecaca',
            backgroundColor: '#fef2f2',
            fontSize: '0.75rem',
            fontWeight: 600,
            marginLeft: '6px',
          }}
        >
          <LogOut size={14} />
          <span>Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}
