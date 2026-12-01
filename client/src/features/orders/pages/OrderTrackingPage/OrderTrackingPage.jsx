import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Package, XCircle, Clock, PhoneCall, BookOpen } from 'lucide-react';
import { ROLES, useAuth } from '../../../auth/context/AuthContext';
import * as orderApi from '../../api/orders';
import { resolveMediaUrl } from '../../../../shared/api/http';

const STATUS_LABELS = {
  PENDING: { label: 'Chờ xác nhận / Thanh toán', color: '#b45309', bg: '#fef3c7' },
  PAID: { label: 'Đã thanh toán', color: '#15803d', bg: '#dcfce7' },
  CONFIRMED: { label: 'Đã xác nhận', color: '#1d4ed8', bg: '#dbeafe' },
  SHIPPING: { label: 'Đang giao hàng', color: '#4338ca', bg: '#e0e7ff' },
  DELIVERED: { label: 'Giao hàng thành công', color: '#047857', bg: '#d1fae5' },
  CANCELLED: { label: 'Đã hủy', color: '#b91c1c', bg: '#fee2e2' },
};

export default function OrderTrackingPage() {
  const { orderCode: routeOrderCode } = useParams();
  const { token, currentRole } = useAuth();
  const isCustomer = Boolean(token) && currentRole === ROLES.CUSTOMER;

  const [orderCode, setOrderCode] = useState(routeOrderCode || '');
  const [contact, setContact] = useState('');
  const [myOrders, setMyOrders] = useState([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);

  const [orderDetail, setOrderDetail] = useState(null);
  const [trackingInfo, setTrackingInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Tải danh sách đơn gần đây của user nếu đã đăng nhập
  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoadingMyOrders(true);
    orderApi
      .getMyOrders(token, { page: 0, size: 10 })
      .then((res) => {
        if (!active) return;
        const list = res?.content || res?.data || (Array.isArray(res) ? res : []);
        setMyOrders(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingMyOrders(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  // Tự động tra cứu nếu có mã từ URL params
  useEffect(() => {
    if (routeOrderCode) {
      performLookup(routeOrderCode);
    }
  }, [routeOrderCode]);

  const performLookup = async (code, contactInput = contact) => {
    if (!code) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const trimmedCode = code.trim();
      const trimmedContact = (contactInput || '').trim();
      let detail, tracking;

      if (trimmedContact) {
        const res = await orderApi.lookupOrderPublic(trimmedCode, trimmedContact);
        detail = res?.order || null;
        tracking = res ? { history: res.history || [] } : null;
      } else if (token) {
        const isNumericId = /^\d+$/.test(trimmedCode);
        if (isNumericId) {
          [detail, tracking] = await Promise.all([
            orderApi.getOrder(token, trimmedCode),
            orderApi.getOrderTracking(token, trimmedCode).catch(() => null),
          ]);
        } else {
          [detail, tracking] = await Promise.all([
            orderApi.getOrderByCode(token, trimmedCode),
            orderApi.getOrderTrackingByCode(token, trimmedCode).catch(() => null),
          ]);
        }
      } else {
        throw new Error('Vui lòng nhập SĐT hoặc Email đặt hàng để tra cứu công khai.');
      }
      setOrderDetail(detail);
      setTrackingInfo(tracking);
    } catch (err) {
      setError(err.message || 'Không tìm thấy thông tin đơn hàng này.');
      setOrderDetail(null);
      setTrackingInfo(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLookup = (e) => {
    e.preventDefault();
    const code = orderCode.trim();
    if (!code) {
      setError('Vui lòng nhập mã đơn hàng (VD: ORD-20250710-000001).');
      return;
    }
    performLookup(code, contact);
  };

  const handleCancelOrder = async (e) => {
    e.preventDefault();
    if (!orderDetail?.id || !token) return;
    setCancelling(true);
    try {
      await orderApi.cancelOrder(token, orderDetail.id);
      setCancelModalOpen(false);
      setNotice(`Đơn hàng #${orderDetail.id} đã được hủy thành công.`);
      await performLookup(orderDetail.id);
    } catch (err) {
      setError(err.message || 'Không thể hủy đơn hàng này.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48, maxWidth: 880 }}>
      <h1 className="section-title" style={{ marginBottom: 4 }}>
        Tra cứu & Theo dõi đơn hàng
      </h1>
      <p className="section-subtitle" style={{ marginBottom: 20 }}>
        Nhập mã đơn hàng hoặc chọn đơn từ danh sách tài khoản của bạn để xem tiến trình giao hàng.
      </p>

      {/* Form tra cứu */}
      <form
        onSubmit={handleLookup}
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: 20,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: 12,
          alignItems: 'end',
          marginBottom: 20,
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>
            Mã đơn hàng *
          </label>
          <input
            type="text"
            required
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder="VD: ORD-20250710-000001"
            style={{
              width: '100%',
              padding: '9px 12px',
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              fontSize: '0.875rem',
            }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>
            SĐT hoặc Email đặt hàng {!token ? '*' : '(nếu tra cứu không cần đăng nhập)'}
          </label>
          <input
            type="text"
            required={!token}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="VD: 0912345678 hoặc email@example.com"
            style={{
              width: '100%',
              padding: '9px 12px',
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              fontSize: '0.875rem',
            }}
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">
          <Search size={16} /> {loading ? 'Đang tra cứu...' : 'Tra cứu đơn'}
        </button>
      </form>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          style={{
            padding: '12px 16px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            color: '#1e40af',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: '0.875rem',
          }}
        >
          {notice}
        </div>
      )}

      {/* Danh sách đơn hàng gần đây của tài khoản */}
      {token && myOrders.length > 0 && !orderDetail && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 20,
            marginBottom: 24,
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>
            Đơn hàng gần đây của bạn
          </h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {myOrders.map((ord) => {
              const statusCfg = STATUS_LABELS[ord.status] || {
                label: ord.status,
                color: '#475569',
                bg: '#f1f5f9',
              };
              return (
                <div
                  key={ord.id}
                  onClick={() => {
                    setOrderCode(ord.orderCode || String(ord.id));
                    performLookup(ord.orderCode || String(ord.id));
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#e2e8f0')}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9375rem', fontFamily: 'monospace' }}>
                      {ord.orderCode || `#${ord.id}`}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Người nhận: {ord.receiverName} · SĐT: {ord.phoneNumber}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: statusCfg.bg,
                        color: statusCfg.color,
                      }}
                    >
                      {statusCfg.label}
                    </span>
                    <strong style={{ color: 'var(--primary)' }}>
                      {Number(ord.totalAmount).toLocaleString('vi-VN')}₫
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chi tiết đơn hàng tra cứu được */}
      {orderDetail ? (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 24,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #e2e8f0',
              paddingBottom: 16,
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'monospace' }}>
                {orderDetail.orderCode || `#${orderDetail.id}`}
              </h2>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Thời gian đặt: {new Date(orderDetail.createdAt).toLocaleString('vi-VN')}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  backgroundColor: (STATUS_LABELS[orderDetail.status] || {}).bg || '#f1f5f9',
                  color: (STATUS_LABELS[orderDetail.status] || {}).color || '#475569',
                }}
              >
                {(STATUS_LABELS[orderDetail.status] || {}).label || orderDetail.status}
              </span>

              {isCustomer && orderDetail.status === 'PENDING' && (
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(true)}
                  className="btn-outline"
                  style={{ color: '#dc2626', borderColor: '#fecaca' }}
                >
                  <XCircle size={15} /> Hủy đơn hàng
                </button>
              )}
            </div>
          </div>

          {!isCustomer && orderDetail.status === 'PENDING' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 14px',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: 8,
                color: '#92400e',
                fontSize: '0.8125rem',
                marginBottom: 16,
              }}
            >
              <PhoneCall size={16} />
              <span>
                Đơn hàng khách vãng lai không hỗ trợ tự hủy trực tuyến. Vui lòng gọi hotline <strong>1900-1234</strong> để nhân viên hỗ trợ trước khi đơn được xác nhận.
              </span>
            </div>
          )}

          {/* Tiến trình lịch sử trạng thái (Tracking Timeline) */}
          {trackingInfo?.history && trackingInfo.history.length > 0 && (
            <div style={{ marginBottom: 20, padding: 16, background: '#f8fafc', borderRadius: 8 }}>
              <h3 style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={16} color="var(--primary)" /> Lịch sử tiến trình giao hàng
              </h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {trackingInfo.history.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8125rem' }}>
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: 'var(--primary)',
                      }}
                    />
                    <strong style={{ minWidth: 160 }}>
                      {(STATUS_LABELS[item.status] || {}).label || item.status}
                    </strong>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {new Date(item.changedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Thông tin người nhận */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20, fontSize: '0.875rem' }}>
            <div>
              <strong>Người nhận:</strong> {orderDetail.receiverName}
            </div>
            <div>
              <strong>Số điện thoại:</strong> {orderDetail.phoneNumber}
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <strong>Địa chỉ nhận hàng:</strong> {orderDetail.shippingAddress}
            </div>
            {orderDetail.note && (
              <div style={{ gridColumn: 'span 2', color: 'var(--text-muted)' }}>
                <strong>Ghi chú:</strong> {orderDetail.note}
              </div>
            )}
          </div>

          {/* Danh sách sản phẩm */}
          <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 10 }}>
            Danh sách sách trong đơn
          </h3>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '8px 12px' }}>Sách</th>
                  <th style={{ padding: '8px 12px' }}>Đơn giá</th>
                  <th style={{ padding: '8px 12px' }}>Số lượng</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right' }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {(orderDetail.items || []).map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 38, height: 50, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          {item.imageUrl ? (
                            <img src={resolveMediaUrl(item.imageUrl)} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <BookOpen size={16} color="#94a3b8" />
                          )}
                        </div>
                        <span>{item.title}</span>
                      </div>
                    </td>
                    <td style={{ padding: '8px 12px' }}>{Number(item.unitPrice).toLocaleString('vi-VN')}₫</td>
                    <td style={{ padding: '8px 12px' }}>{item.quantity}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700 }}>
                      {Number(item.lineTotal).toLocaleString('vi-VN')}₫
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link to="/books" className="btn-outline">
              Tiếp tục mua sắm
            </Link>
            <div style={{ fontSize: '1.125rem' }}>
              Tổng tiền: <strong style={{ color: 'var(--primary)' }}>{Number(orderDetail.totalAmount).toLocaleString('vi-VN')}₫</strong>
            </div>
          </div>
        </div>
      ) : (
        !loading &&
        myOrders.length === 0 && (
          <div
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: '48px 24px',
              textAlign: 'center',
            }}
          >
            <Package size={40} color="#94a3b8" style={{ margin: '0 auto 10px' }} />
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Chưa có dữ liệu đơn hàng. Nhập mã đơn ở trên để bắt đầu tra cứu.
            </p>
          </div>
        )
      )}

      {/* Modal xác nhận hủy đơn */}
      {cancelModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
        >
          <form
            onSubmit={handleCancelOrder}
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: 24,
              maxWidth: 420,
              width: '100%',
            }}
          >
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 10 }}>
              Xác nhận hủy đơn hàng
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Bạn có chắc chắn muốn hủy đơn hàng{' '}
              <strong>{orderDetail?.orderCode || `#${orderDetail?.id}`}</strong>? Thao tác này
              không thể hoàn tác.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="btn-outline"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={cancelling}
                className="btn-primary"
                style={{ background: '#dc2626' }}
              >
                {cancelling ? 'Đang hủy...' : 'Đồng ý hủy đơn'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
