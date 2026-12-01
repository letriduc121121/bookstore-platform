import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      {/* Thanh Header tối giản */}
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          <div className="auth-logo">
            <BookOpen size={20} />
          </div>
          <span>Spring<span style={{ color: 'var(--accent)' }}>Book</span></span>
        </Link>

        <Link to="/" className="auth-back">
          ← Quay lại trang chủ
        </Link>
      </header>

      {/* Nội dung form luôn ở giữa trang */}
      <main className="auth-main">
        <Outlet />
      </main>

      {/* Footer chân trang */}
      <footer className="auth-footer">
        © 2026 SpringBook — Nhà sách trực tuyến.
      </footer>
    </div>
  );
}

