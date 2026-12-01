import React from 'react';
import { BookOpen, ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CustomerFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer style={{
      backgroundColor: '#0a211c',
      color: '#cbd5e1',
      padding: '48px 0 28px 0',
      fontSize: '0.875rem',
    }}>
      <div className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '36px',
        marginBottom: '36px',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              backgroundColor: 'var(--accent)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0d2822',
            }}>
              <BookOpen size={18} />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
              Spring<span style={{ color: 'var(--accent)' }}>Book</span>
            </span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: '#94a3b8', lineHeight: 1.6 }}>
            Không gian lan tỏa văn hóa đọc, mang đến những đầu sách tuyển chọn cùng trải nghiệm mua sách trực tuyến thuận tiện và tin cậy.
          </p>
        </div>

        <div>
          <h4 style={{ color: '#ffffff', fontSize: '0.9375rem', fontWeight: 700, marginBottom: '14px' }}>
            Liên kết nhanh
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><Link to="/" style={{ color: '#94a3b8' }}>Trang chủ</Link></li>
            <li><Link to="/books" style={{ color: '#94a3b8' }}>Danh mục sách</Link></li>
            <li><Link to="/blog" style={{ color: '#94a3b8' }}>Bài viết</Link></li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#ffffff', fontSize: '0.9375rem', fontWeight: 700, marginBottom: '14px' }}>
            Hỗ trợ khách hàng
          </h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <li><Link to="/orders/lookup" style={{ color: '#94a3b8' }}>Tra cứu đơn hàng</Link></li>
            <li><Link to="/cart" style={{ color: '#94a3b8' }}>Giỏ hàng</Link></li>
            <li><Link to="/login" style={{ color: '#94a3b8' }}>Đăng nhập tài khoản</Link></li>
          </ul>
        </div>
      </div>

      <div className="container" style={{
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingTop: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        fontSize: '0.75rem',
        color: '#64748b',
      }}>
        <div>© 2026 Spring Book. Hệ thống bán sách trực tuyến.</div>
        <button
          onClick={scrollToTop}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            color: '#94a3b8',
            fontSize: '0.75rem',
          }}
        >
          <span>Về đầu trang</span>
          <ArrowUp size={14} />
        </button>
      </div>
    </footer>
  );
}
