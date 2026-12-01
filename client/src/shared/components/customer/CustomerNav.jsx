import React from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { name: 'Trang chủ', path: '/' },
  { name: 'Danh mục sách', path: '/books' },
  { name: 'Bài viết', path: '/blog' },
  { name: 'Tra cứu đơn hàng', path: '/orders/lookup' },
];

export default function CustomerNav() {
  return (
    <nav style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: '32px',
        height: '46px',
      }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            style={({ isActive }) => ({
              fontSize: '0.875rem',
              fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--primary)' : 'var(--text-main)',
              position: 'relative',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
              transition: 'all 0.15s ease',
            })}
          >
            {item.name}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
