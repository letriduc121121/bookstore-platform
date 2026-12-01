import { useEffect, useRef } from 'react';
import { X, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../../features/auth/context/AuthContext';
import { useFeedback } from '../../context/FeedbackProvider';
import * as cartApi from '../../../features/cart/api/cart';
import { resolveMediaUrl } from '../../api/http';
import QuantityInput from '../../../features/cart/components/QuantityInput';

export default function CartDrawer() {
  const { cart, refreshCart, drawerOpen, closeDrawer } = useCart();
  const { token } = useAuth();
  const { notify } = useFeedback();
  const navigate = useNavigate();
  const overlayRef = useRef(null);

  // Đóng khi click overlay
  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') closeDrawer(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drawerOpen, closeDrawer]);

  const handleRemove = async (itemId) => {
    try {
      await cartApi.removeCartItem(token, itemId);
      await refreshCart();
    } catch (e) {
      notify('error', e.message || 'Không thể xóa sản phẩm');
    }
  };

  const handleQuantityChange = async (item, nextQuantity) => {
    const next = Math.max(1, Number(nextQuantity) || 1);
    if (next === item.quantity) return;
    try {
      await cartApi.updateCartQuantity(token, item.id, next);
      await refreshCart();
    } catch (e) {
      notify('error', e.message || 'Không thể cập nhật');
    }
  };

  const handleCheckout = () => {
    closeDrawer();
    navigate('/checkout');
  };

  return (
    <>
      {/* Overlay */}
      {drawerOpen && (
        <div
          ref={overlayRef}
          onClick={closeDrawer}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.35)',
            zIndex: 999,
            animation: 'fadeIn 0.2s ease',
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed',
        top: 0, right: 0,
        height: '100vh',
        width: 400,
        maxWidth: '95vw',
        background: '#fff',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        transform: drawerOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}>
        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="var(--primary)" />
            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Giỏ hàng</span>
            {cart.totalQuantity > 0 && (
              <span style={{ background: 'var(--primary)', color: '#fff', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700, padding: '1px 8px' }}>
                {cart.totalQuantity}
              </span>
            )}
          </div>
          <button onClick={closeDrawer} style={{ color: '#64748b', padding: 4 }} aria-label="Đóng">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 20px' }}>
          {cart.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0' }}>
              <ShoppingBag size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontWeight: 600, marginBottom: 6 }}>Giỏ hàng trống</p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 16 }}>Thêm sách bạn yêu thích vào giỏ!</p>
              <Link to="/books" onClick={closeDrawer} className="btn-outline" style={{ fontSize: '0.8125rem' }}>Khám phá sách</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                  {/* Ảnh */}
                  <div style={{ width: 56, height: 72, borderRadius: 6, overflow: 'hidden', background: '#f8fafc', flexShrink: 0 }}>
                    {item.image ? (
                      <img src={resolveMediaUrl(item.image)} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShoppingBag size={18} color="#cbd5e1" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 700, marginBottom: 8 }}>
                      {Number(item.unitPrice).toLocaleString('vi-VN')}₫
                    </p>
                    {/* Quantity controls */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <QuantityInput
                        value={item.quantity}
                        size="sm"
                        onChange={(nextQty) => handleQuantityChange(item, nextQty)}
                        ariaLabel={`Số lượng ${item.title}`}
                      />
                    </div>
                  </div>

                  {/* Total & Remove */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)', marginBottom: 8 }}>
                      {(Number(item.unitPrice) * item.quantity).toLocaleString('vi-VN')}₫
                    </p>
                    <button onClick={() => handleRemove(item.id)} style={{ color: '#94a3b8' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#dc2626'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.items.length > 0 && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid #e2e8f0', background: '#fafafa' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <span style={{ fontWeight: 600, color: '#475569' }}>Tổng cộng</span>
              <span style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--primary)' }}>
                {Number(cart.totalAmount).toLocaleString('vi-VN')}₫
              </span>
            </div>
            <button onClick={handleCheckout} className="btn-primary" style={{ width: '100%', justifyContent: 'center', gap: 8 }}>
              Thanh toán <ArrowRight size={16} />
            </button>
            <Link to="/cart" onClick={closeDrawer} style={{ display: 'block', textAlign: 'center', marginTop: 10, fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 600 }}>
              Xem giỏ hàng đầy đủ
            </Link>
          </div>
        )}
      </div>
    </>
  );
}