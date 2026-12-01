import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import * as cartApi from '../../api/cart';
import { resolveMediaUrl } from '../../../../shared/api/http';
import QuantityInput from '../../components/QuantityInput';

export default function CartPage() {
  const { token } = useAuth();
  const { notify, confirm } = useFeedback();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null); // itemId đang cập nhật

  const loadCart = useCallback(async () => {
    if (!token) { setItems([]); setLoading(false); return; }
    try {
      setLoading(true);
      const cart = await cartApi.getCart(token);
      setItems(cart?.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const handleQuantityChange = async (item, nextQuantity) => {
    const next = Math.max(1, Number(nextQuantity) || 1);
    if (next === item.quantity) return;
    setUpdating(item.id);
    try {
      await cartApi.updateCartQuantity(token, item.id, next);
      await loadCart();
    } catch (e) {
      notify('error', e.message || 'Không thể cập nhật số lượng');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (item) => {
    const ok = await confirm({ title: 'Xóa sản phẩm', message: `Xóa "${item.title}" khỏi giỏ hàng?`, confirmText: 'Xóa', danger: true });
    if (!ok) return;
    try {
      await cartApi.removeCartItem(token, item.id);
      await loadCart();
      notify('success', 'Đã xóa sản phẩm khỏi giỏ hàng');
    } catch (e) {
      notify('error', e.message || 'Không thể xóa sản phẩm');
    }
  };

  const handleClear = async () => {
    const ok = await confirm({ title: 'Xóa toàn bộ giỏ hàng', message: 'Bạn có chắc muốn xóa tất cả sản phẩm?', confirmText: 'Xóa tất cả', danger: true });
    if (!ok) return;
    try {
      await cartApi.clearCart(token);
      setItems([]);
      notify('success', 'Đã xóa toàn bộ giỏ hàng');
    } catch (e) {
      notify('error', e.message || 'Không thể xóa giỏ hàng');
    }
  };

  const subtotal = items.reduce((sum, i) => sum + Number(i.unitPrice || 0) * Number(i.quantity || 1), 0);

  if (!token) {
    return (
      <div className="container" style={{ paddingTop: 48, paddingBottom: 48, textAlign: 'center' }}>
        <ShoppingBag size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>Giỏ hàng của bạn đang trống</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>Hãy khám phá và thêm sách bạn yêu thích (không cần đăng nhập trước).</p>
        <Link to="/books" className="btn-primary">Khám phá sách ngay</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 2 }}>Giỏ hàng</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {items.length > 0 ? `${items.length} sản phẩm` : 'Giỏ hàng trống'}
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={handleClear} style={{ fontSize: '0.8125rem', color: '#dc2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Trash2 size={14} /> Xóa tất cả
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Đang tải giỏ hàng...
        </div>
      ) : items.length === 0 ? (
        /* Empty state */
        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, padding: '64px 24px', textAlign: 'center' }}>
          <ShoppingBag size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 8 }}>Giỏ hàng của bạn đang trống</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 20 }}>Hãy khám phá và thêm sách bạn yêu thích!</p>
          <Link to="/books" className="btn-primary">Khám phá sách ngay</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, alignItems: 'start' }}>
          {/* Danh sách sản phẩm */}
          <div style={{ display: 'grid', gap: 12 }}>
            {items.map((item) => {
              const price = Number(item.unitPrice || 0);
              const total = price * item.quantity;
              const isUpdating = updating === item.id;
              return (
                <div key={item.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 16, display: 'flex', gap: 16, alignItems: 'center', opacity: isUpdating ? 0.6 : 1, transition: 'opacity 0.2s' }}>
                  {/* Ảnh */}
                  <div style={{ width: 72, height: 96, borderRadius: 8, overflow: 'hidden', background: '#f8fafc', flexShrink: 0 }}>
                    {item.image ? (
                      <img src={resolveMediaUrl(item.image)} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShoppingBag size={24} color="#cbd5e1" />
                      </div>
                    )}
                  </div>

                  {/* Thông tin */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/books/${item.bookId}`} style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)', display: 'block', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.title}
                    </Link>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                      {price.toLocaleString('vi-VN')}₫ / cuốn
                    </p>
                    {/* Số lượng */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <QuantityInput
                        value={item.quantity}
                        disabled={isUpdating}
                        onChange={(nextQty) => handleQuantityChange(item, nextQty)}
                        ariaLabel={`Số lượng ${item.title}`}
                      />
                    </div>
                  </div>

                  {/* Giá & Xóa */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary)', marginBottom: 12 }}>
                      {total.toLocaleString('vi-VN')}₫
                    </p>
                    <button type="button" onClick={() => handleRemove(item)} style={{ color: '#94a3b8', transition: 'color 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#dc2626'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
                      aria-label="Xóa sản phẩm">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tóm tắt đơn hàng */}
          <aside style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, position: 'sticky', top: 20 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Tóm tắt đơn hàng</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)' }}>Tạm tính ({items.length} sản phẩm)</span>
              <span style={{ fontWeight: 600 }}>{subtotal.toLocaleString('vi-VN')}₫</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 16 }}>
              <span style={{ color: 'var(--text-muted)' }}>Phí vận chuyển</span>
              <span style={{ fontWeight: 600, color: '#059669' }}>Miễn phí</span>
            </div>

            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14, marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700 }}>Tổng cộng</span>
              <span style={{ fontWeight: 800, fontSize: '1.125rem', color: 'var(--primary)' }}>
                {subtotal.toLocaleString('vi-VN')}₫
              </span>
            </div>

            <button type="button" onClick={() => navigate('/checkout')}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', gap: 8 }}>
              Tiến hành đặt hàng <ArrowRight size={16} />
            </button>

            <Link to="/books" style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 600 }}>
              Tiếp tục mua sắm
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}