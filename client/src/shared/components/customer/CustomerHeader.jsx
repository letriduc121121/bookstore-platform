import React, { useEffect, useState } from 'react';
import { Search, ShoppingBag, User, ChevronDown, BookOpen, LogOut, LayoutDashboard, Shield, Bell } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, ROLES, ROLE_LABELS } from '../../../features/auth/context/AuthContext';
import { getUnreadEmailCount } from '../../../features/account/api/profile';
import { useCart } from '../../context/CartContext';

export default function CustomerHeader() {
  const { currentRole, currentUser, roles, token, logout, isStaffOrAdmin } = useAuth();
  const { cart, openDrawer } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [unreadEmails, setUnreadEmails] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!token || currentRole === ROLES.GUEST) {
      setUnreadEmails(0);
      return;
    }
    let active = true;
    getUnreadEmailCount(token)
      .then((res) => {
        if (active) setUnreadEmails(res?.unreadCount ?? 0);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [token, currentRole, location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchKeyword.trim();
    navigate(q ? `/books?keyword=${encodeURIComponent(q)}` : '/books');
  };

  return (
    <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #eef0f2', padding: '16px 0' }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '42px', height: '42px', backgroundColor: 'var(--primary)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b', boxShadow: '0 2px 6px rgba(20, 61, 52, 0.25)' }}>
            <BookOpen size={24} />
          </div>
          <div>
            <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              Spring<span style={{ color: '#d97706' }}>Book</span>
            </div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.02em' }}>
              Nhà sách trực tuyến
            </div>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '560px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: 'var(--radius-full)', padding: '4px 6px 4px 18px' }}>
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm kiếm sách, tác giả, thể loại..."
              style={{ width: '100%', border: 'none', outline: 'none', backgroundColor: 'transparent', fontSize: '0.875rem', color: 'var(--text-main)' }}
            />
            <button type="submit" style={{ backgroundColor: 'var(--primary)', color: '#ffffff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-label="Tìm kiếm">
              <Search size={16} />
            </button>
          </div>
        </form>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {isStaffOrAdmin && (
            <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#fef3c7', color: '#92400e', padding: '6px 12px', borderRadius: 'var(--radius-full)', fontSize: '0.8125rem', fontWeight: 600, border: '1px solid #fde68a' }}>
              <Shield size={14} />
              <span>Vào trang Quản trị</span>
            </Link>
          )}

          {/* Account Dropdown */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', borderRadius: '8px', color: 'var(--text-main)', fontSize: '0.875rem', fontWeight: 600 }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                <User size={18} />
              </div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <span style={{ display: 'block', fontSize: '0.8125rem' }}>{currentUser ? currentUser.fullName : 'Tài khoản'}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{ROLE_LABELS[currentRole]}</span>
              </div>
              <ChevronDown size={14} color="#6b7280" />
            </button>

            {dropdownOpen && (
              <div style={{ position: 'absolute', top: '110%', right: 0, width: '230px', backgroundColor: '#ffffff', borderRadius: '12px', boxShadow: 'var(--shadow-lg)', border: '1px solid #e5e7eb', padding: '8px 0', zIndex: 50 }}>
                {currentRole === ROLES.GUEST ? (
                  <>
                    <div style={{ padding: '8px 16px', borderBottom: '1px solid #f3f4f6' }}>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Xin chào, quý khách!</p>
                      <Link to="/login" onClick={() => setDropdownOpen(false)} className="btn-primary" style={{ width: '100%', marginTop: '6px', padding: '8px 12px', fontSize: '0.8125rem' }}>Đăng nhập</Link>
                    </div>
                    <Link to="/orders/lookup" onClick={() => setDropdownOpen(false)} style={{ display: 'block', padding: '10px 16px', fontSize: '0.875rem', color: 'var(--text-main)' }}>Tra cứu đơn hàng</Link>
                  </>
                ) : (
                  <>
                    <div style={{ padding: '8px 16px', borderBottom: '1px solid #f3f4f6' }}>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{currentUser?.fullName}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser?.email}</p>
                    </div>
                    {roles.includes(ROLES.CUSTOMER) ? (
                      <>
                        <Link to="/account" onClick={() => setDropdownOpen(false)} style={{ display: 'block', padding: '10px 16px', fontSize: '0.875rem', color: 'var(--text-main)' }}>Tài khoản của tôi</Link>
                        <Link to="/orders" onClick={() => setDropdownOpen(false)} style={{ display: 'block', padding: '10px 16px', fontSize: '0.875rem', color: 'var(--text-main)' }}>Đơn hàng của tôi</Link>
                      </>
                    ) : null}
                    <Link to="/notifications" onClick={() => setDropdownOpen(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      <span>Hòm thư thông báo</span>
                      {unreadEmails > 0 && (
                        <span style={{ background: '#dc2626', color: '#fff', borderRadius: 999, padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700 }}>
                          {unreadEmails}
                        </span>
                      )}
                    </Link>
                    {isStaffOrAdmin && (
                      <Link to="/dashboard" onClick={() => setDropdownOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.875rem', color: '#065f46', backgroundColor: '#f0fdf4', fontWeight: 600 }}>
                        <LayoutDashboard size={15} />
                        Bảng điều khiển Quản trị
                      </Link>
                    )}
                    <div style={{ borderTop: '1px solid #f3f4f6', marginTop: '4px' }}>
                      <button onClick={() => { logout(); setDropdownOpen(false); navigate('/'); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', fontSize: '0.875rem', color: '#dc2626', textAlign: 'left' }}>
                        <LogOut size={15} />
                        Đăng xuất
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Notification Inbox Bell */}
          {token && currentRole !== ROLES.GUEST && (
            <Link
              to="/notifications"
              title="Hòm thư thông báo Email"
              aria-label="Hòm thư thông báo Email"
              style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: 'var(--primary)' }}
            >
              <Bell size={19} />
              {unreadEmails > 0 && (
                <span style={{
                  position: 'absolute', top: '-4px', right: '-4px',
                  backgroundColor: '#dc2626', color: '#ffffff',
                  fontSize: '0.6875rem', fontWeight: 700,
                  minWidth: '18px', height: '18px', padding: '0 4px', borderRadius: '999px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {unreadEmails > 99 ? '99+' : unreadEmails}
                </span>
              )}
            </Link>
          )}

          {/* Cart Button — mở drawer */}
          <button
            onClick={openDrawer}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: 'var(--radius-full)', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
          >
            <div style={{ position: 'relative' }}>
              <ShoppingBag size={20} />
              <span style={{
                position: 'absolute', top: '-8px', right: '-8px',
                backgroundColor: cart.totalQuantity > 0 ? 'var(--accent)' : '#e2e8f0',
                color: cart.totalQuantity > 0 ? '#1a1a1a' : '#94a3b8',
                fontSize: '0.6875rem', fontWeight: 700,
                width: '18px', height: '18px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
              }}>
                {cart.totalQuantity > 99 ? '99+' : cart.totalQuantity}
              </span>
            </div>
            <span>Giỏ hàng</span>
          </button>
        </div>
      </div>
    </header>
  );
}