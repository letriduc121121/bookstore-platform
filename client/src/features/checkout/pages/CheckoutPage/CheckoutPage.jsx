import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, MapPin, AlertCircle, Truck, BookOpen } from 'lucide-react';
import { ROLES, useAuth } from '../../../auth/context/AuthContext';
import * as orderApi from '../../../orders/api/orders';
import * as cartApi from '../../../cart/api/cart';
import * as profileApi from '../../../account/api/profile';
import { useCart } from '../../../../shared/context/CartContext';
import { resolveMediaUrl } from '../../../../shared/api/http';

function BookThumb({ src, alt }) {
  return (
    <div style={{ width: 38, height: 50, borderRadius: 6, overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {src ? (
        <img src={resolveMediaUrl(src)} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <BookOpen size={16} color="#94a3b8" />
      )}
    </div>
  );
}

function formatAddress(addr) {
  if (!addr) return '';
  const parts = [addr.addressLine, addr.wardCode, addr.districtCode, addr.provinceCode].filter(Boolean);
  return parts.join(', ');
}

export default function CheckoutPage() {
  const { currentRole, currentUser, token } = useAuth();
  const { refreshCart } = useCart();
  const isCustomer = currentRole === ROLES.CUSTOMER || (Boolean(currentUser) && currentRole !== ROLES.GUEST);

  const [cartItems, setCartItems] = useState([]);
  const [loadingCart, setLoadingCart] = useState(true);

  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('OTHER');

  const [receiver, setReceiver] = useState({
    receiverName: currentUser?.fullName || '',
    phoneNumber: currentUser?.phone || '',
    contactEmail: currentUser?.email && currentRole !== ROLES.GUEST ? currentUser.email : '',
    shippingAddress: currentUser?.address || '',
    note: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentNotice, setPaymentNotice] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    if (isCustomer && token) {
      setLoadingAddresses(true);
      profileApi
        .getMyAddresses(token)
        .then((list) => {
          if (!active) return;
          const addrList = Array.isArray(list) ? list : [];
          setAddresses(addrList);
          const def = addrList.find((a) => a.isDefault) || addrList[0];
          if (def) {
            setSelectedAddressId(def.id);
            setReceiver((prev) => ({
              ...prev,
              receiverName: def.recipientName || prev.receiverName,
              phoneNumber: def.phone || prev.phoneNumber,
              shippingAddress: formatAddress(def),
            }));
          } else {
            setSelectedAddressId('OTHER');
          }
        })
        .catch(() => {
          if (!active) return;
          setAddresses([]);
          setSelectedAddressId('OTHER');
        })
        .finally(() => {
          if (active) setLoadingAddresses(false);
        });
    } else {
      setSelectedAddressId('OTHER');
    }
    return () => {
      active = false;
    };
  }, [isCustomer, token]);

  const handleSelectAddress = (addrId) => {
    setSelectedAddressId(addrId);
    if (addrId === 'OTHER') {
      setReceiver((prev) => ({
        ...prev,
        shippingAddress: '',
      }));
    } else {
      const addr = addresses.find((a) => a.id === addrId);
      if (addr) {
        setReceiver((prev) => ({
          ...prev,
          receiverName: addr.recipientName || prev.receiverName,
          phoneNumber: addr.phone || prev.phoneNumber,
          shippingAddress: formatAddress(addr),
        }));
      }
    }
  };

  useEffect(() => {
    let active = true;
    if (!token) {
      setCartItems([]);
      setLoadingCart(false);
      return () => { active = false; };
    }
    cartApi
      .getCart(token)
      .then((res) => {
        if (!active) return;
        setCartItems(res?.items || []);
      })
      .catch(() => {
        if (active) setCartItems([]);
      })
      .finally(() => {
        if (active) setLoadingCart(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const subtotal = cartItems.reduce(
    (sum, i) => sum + Number(i.unitPrice || i.price || 0) * Number(i.quantity || 1),
    0,
  );

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    if (!token || cartItems.length === 0) {
      setError('Giỏ hàng đang trống, vui lòng thêm sản phẩm trước khi đặt hàng.');
      return;
    }
    setError('');
    setConfirmOpen(true);
  };

  const handleConfirmOrder = async () => {
    if (!token || cartItems.length === 0) return;

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        receiverName: receiver.receiverName.trim(),
        phoneNumber: receiver.phoneNumber.trim(),
        contactEmail: receiver.contactEmail.trim(),
        shippingAddress: receiver.shippingAddress.trim(),
        note: receiver.note?.trim() || null,
        paymentMethod,
      };

      const order = await orderApi.createOrder(token, payload);
      setCreatedOrder(order);
      setConfirmOpen(false);
      await refreshCart();
    } catch (err) {
      setConfirmOpen(false);
      setError(err.message || 'Không thể tạo đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMockPay = async (status = 'SUCCESS') => {
    if (!createdOrder?.id || !token) return;
    setPaying(true);
    try {
      await orderApi.mockPayment(token, {
        orderId: createdOrder.id,
        paymentMethod: 'MOCK_BANKING',
        status,
      });
      setCreatedOrder((prev) => ({
        ...prev,
        status: status === 'SUCCESS' ? 'PAID' : prev.status,
        paymentMethod: 'MOCK_BANKING',
        paymentStatus: status,
      }));
      setPaymentNotice(
        status === 'SUCCESS'
          ? 'Thanh toán giả lập thành công! Đơn hàng đã chuyển sang trạng thái ĐÃ THANH TOÁN (PAID).'
          : 'Thanh toán thất bại! Đơn hàng giữ nguyên trạng thái chờ thanh toán.',
      );
    } catch (err) {
      setPaymentNotice(err.message || 'Lỗi thanh toán.');
    } finally {
      setPaying(false);
    }
  };

  if (!token) {
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 540 }}>
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 32,
            textAlign: 'center',
          }}
        >
          <AlertCircle size={44} color="#f59e0b" style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 8 }}>
            Giỏ hàng của bạn đang trống
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            Hãy thêm sách vào giỏ hàng (hoặc đăng nhập) trước khi tiến hành thanh toán.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
            <Link to="/books" className="btn-primary">
              Xem danh mục sách
            </Link>
            <Link to="/login" className="btn-outline">
              Đăng nhập
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (createdOrder) {
    const isCod = createdOrder.paymentMethod === 'COD';
    return (
      <div className="container" style={{ paddingTop: 40, paddingBottom: 60, maxWidth: 640 }}>
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 32,
            textAlign: 'center',
          }}
        >
          <CheckCircle2 size={48} color="#059669" style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800, marginBottom: 8 }}>
            Đặt hàng thành công!
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: 10 }}>
            Mã đơn hàng của bạn là:{' '}
            <strong style={{ fontFamily: 'monospace', fontSize: '1rem' }}>
              {createdOrder.orderCode}
            </strong>
          </p>
          {createdOrder.guestCode && (
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              Mã khách vãng lai:{' '}
              <strong style={{ fontFamily: 'monospace' }}>{createdOrder.guestCode}</strong>
            </p>
          )}
          <p style={{ fontSize: '0.8125rem', color: '#475569', marginBottom: 12 }}>
            Phương thức: <strong>{isCod ? 'Thanh toán khi nhận hàng (COD)' : 'Chuyển khoản giả lập (MOCK_BANKING)'}</strong>
          </p>
          {createdOrder.guestCode && (
            <p style={{ fontSize: '0.8125rem', color: '#b45309', background: '#fef3c7', padding: '8px 12px', borderRadius: 8, marginBottom: 14 }}>
              Lưu lại <strong>Mã đơn hàng ({createdOrder.orderCode})</strong> và <strong>SĐT/Email</strong> để tra cứu tiến trình đơn hàng bất kỳ lúc nào.
            </p>
          )}
          <div
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: 20,
              fontSize: '0.8125rem',
              fontWeight: 700,
              backgroundColor: createdOrder.status === 'PAID' ? '#dcfce7' : '#fef3c7',
              color: createdOrder.status === 'PAID' ? '#166534' : '#92400e',
              marginBottom: 20,
            }}
          >
            Trạng thái hiện tại: {createdOrder.status}
          </div>

          {paymentNotice && (
            <div
              style={{
                padding: '10px 14px',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                color: '#1e40af',
                borderRadius: 8,
                marginBottom: 18,
                fontSize: '0.8125rem',
              }}
            >
              {paymentNotice}
            </div>
          )}

          {!isCod && createdOrder.status === 'PENDING' && (
            <div
              style={{
                background: '#f8fafc',
                border: '1px dashed #cbd5e1',
                borderRadius: 10,
                padding: 16,
                marginBottom: 20,
                textAlign: 'left',
              }}
            >
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                <CreditCard size={18} color="var(--primary)" /> Thanh toán giả lập (Mock Payment)
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                Đơn hàng đang chờ thanh toán. Bạn có thể bấm nút bên dưới để giả lập hoàn tất giao dịch ngân hàng:
              </p>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => handleMockPay('SUCCESS')}
                  className="btn-primary"
                  style={{ flex: 1, padding: '8px 12px', fontSize: '0.8125rem' }}
                >
                  {paying ? 'Đang xử lý...' : 'Thanh toán THÀNH CÔNG'}
                </button>
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => handleMockPay('FAILED')}
                  className="btn-outline"
                  style={{ flex: 1, padding: '8px 12px', fontSize: '0.8125rem', color: '#dc2626' }}
                >
                  Thanh toán THẤT BẠI
                </button>
              </div>
            </div>
          )}

          {/* Tóm tắt đơn đã đặt */}
          <div style={{ textAlign: 'left', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginBottom: 20, fontSize: '0.8125rem' }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color: '#0f172a' }}>Chi tiết đơn hàng vừa tạo</div>
            <div style={{ marginBottom: 4 }}><strong>Người nhận:</strong> {createdOrder.receiverName} · {createdOrder.phoneNumber}</div>
            <div style={{ marginBottom: 10 }}><strong>Địa chỉ giao:</strong> {createdOrder.shippingAddress}</div>
            <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10, display: 'grid', gap: 8 }}>
              {(createdOrder.items || []).map((it, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <BookThumb src={it.imageUrl || it.image} alt={it.title} />
                    <span style={{ fontWeight: 500 }}>{it.title} × {it.quantity}</span>
                  </div>
                  <strong style={{ flexShrink: 0 }}>{Number(it.lineTotal).toLocaleString('vi-VN')}₫</strong>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid #cbd5e1', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.9375rem' }}>
              <span>Tổng thanh toán:</span>
              <span style={{ color: 'var(--primary)' }}>{Number(createdOrder.totalAmount).toLocaleString('vi-VN')}₫</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 10 }}>
            <Link to={`/orders/${createdOrder.orderCode}/tracking`} className="btn-primary">
              Theo dõi đơn {createdOrder.orderCode}
            </Link>
            <Link to="/books" className="btn-outline">
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      {/* Thanh bước tiến trình đặt hàng */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18, fontSize: '0.8125rem', fontWeight: 700, flexWrap: 'wrap' }}>
        <span style={{ padding: '5px 12px', borderRadius: 20, background: confirmOpen ? '#dcfce7' : 'var(--primary)', color: confirmOpen ? '#166534' : '#fff' }}>
          1. Điền thông tin & Thanh toán
        </span>
        <span style={{ color: '#94a3b8' }}>→</span>
        <span style={{ padding: '5px 12px', borderRadius: 20, background: confirmOpen ? 'var(--primary)' : '#f1f5f9', color: confirmOpen ? '#fff' : '#64748b' }}>
          2. Xác nhận đơn hàng
        </span>
        <span style={{ color: '#94a3b8' }}>→</span>
        <span style={{ padding: '5px 12px', borderRadius: 20, background: '#f1f5f9', color: '#64748b' }}>
          3. Hoàn tất
        </span>
      </div>

      <h1 className="section-title" style={{ marginBottom: 4 }}>
        Đặt hàng & Thanh toán
      </h1>
      <p className="section-subtitle" style={{ marginBottom: 24 }}>
        Vui lòng kiểm tra lại thông tin người nhận và danh sách sách trong đơn hàng.
      </p>

      {error && (
        <div
          style={{
            padding: '12px 16px',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#dc2626',
            borderRadius: 8,
            marginBottom: 20,
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleOpenConfirm}
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: 24,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Thông tin người nhận */}
          <section
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 20,
            }}
          >
            <h2
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <MapPin size={16} color="var(--primary)" /> Thông tin người nhận hàng
            </h2>

            {isCustomer && (
              <div style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    marginBottom: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>Chọn địa chỉ từ sổ địa chỉ của bạn:</span>
                  <Link
                    to="/account"
                    target="_blank"
                    style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none' }}
                  >
                    + Quản lý sổ địa chỉ
                  </Link>
                </div>

                {loadingAddresses ? (
                  <div style={{ fontSize: '0.8125rem', color: '#64748b', padding: 8 }}>
                    Đang tải danh sách địa chỉ...
                  </div>
                ) : addresses.length > 0 ? (
                  <div style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
                    {addresses.map((addr) => {
                      const isSelected = selectedAddressId === addr.id;
                      return (
                        <label
                          key={addr.id}
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 12,
                            padding: '12px 14px',
                            border: isSelected ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                            background: isSelected ? '#f0fdf4' : '#fff',
                            borderRadius: 8,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <input
                            type="radio"
                            name="selectedAddress"
                            value={addr.id}
                            checked={isSelected}
                            onChange={() => handleSelectAddress(addr.id)}
                            style={{ marginTop: 3 }}
                          />
                          <div style={{ flex: 1, fontSize: '0.8125rem' }}>
                            <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                              <span>{addr.recipientName}</span>
                              <span style={{ color: '#64748b', fontWeight: 500 }}>({addr.phone})</span>
                              {addr.isDefault && (
                                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.6875rem', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>
                                  Mặc định
                                </span>
                              )}
                            </div>
                            <div style={{ color: '#475569' }}>
                              {formatAddress(addr)}
                            </div>
                          </div>
                        </label>
                      );
                    })}

                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 14px',
                        border: selectedAddressId === 'OTHER' ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                        background: selectedAddressId === 'OTHER' ? '#f0fdf4' : '#fff',
                        borderRadius: 8,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="selectedAddress"
                        value="OTHER"
                        checked={selectedAddressId === 'OTHER'}
                        onChange={() => handleSelectAddress('OTHER')}
                      />
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b' }}>
                        + Tự điền địa chỉ nhận hàng khác
                      </span>
                    </label>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: 12 }}>
                    Bạn chưa lưu địa chỉ nào trong sổ địa chỉ. Vui lòng nhập địa chỉ bên dưới:
                  </p>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gap: 14 }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600 }}>
                Họ và tên người nhận *
                <input
                  type="text"
                  required
                  value={receiver.receiverName}
                  onChange={(e) => setReceiver({ ...receiver, receiverName: e.target.value })}
                  placeholder="VD: Nguyễn Văn A"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    marginTop: 4,
                  }}
                />
              </label>

              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600 }}>
                Số điện thoại liên hệ *
                <input
                  type="tel"
                  required
                  pattern="[0-9+ ()-]{7,20}"
                  value={receiver.phoneNumber}
                  onChange={(e) => setReceiver({ ...receiver, phoneNumber: e.target.value })}
                  placeholder="VD: 0912345678"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    marginTop: 4,
                  }}
                />
              </label>

              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600 }}>
                Email nhận thông báo đơn hàng *
                <input
                  type="email"
                  required
                  value={receiver.contactEmail}
                  onChange={(e) => setReceiver({ ...receiver, contactEmail: e.target.value })}
                  placeholder="VD: example@gmail.com"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    marginTop: 4,
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 3, display: 'block' }}>
                  Mã đơn hàng sẽ được gửi đến email này để tra cứu sau.
                </span>
              </label>

              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600 }}>
                Địa chỉ giao hàng chi tiết *
                <input
                  type="text"
                  required
                  value={receiver.shippingAddress}
                  onChange={(e) => setReceiver({ ...receiver, shippingAddress: e.target.value })}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    marginTop: 4,
                  }}
                />
              </label>

              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600 }}>
                Ghi chú giao hàng (tuỳ chọn)
                <textarea
                  rows={2}
                  value={receiver.note}
                  onChange={(e) => setReceiver({ ...receiver, note: e.target.value })}
                  placeholder="Giao giờ hành chính, gọi trước khi đến..."
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    marginTop: 4,
                    resize: 'vertical',
                  }}
                />
              </label>
            </div>
          </section>

          {/* Phương thức thanh toán */}
          <section
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 20,
            }}
          >
            <h2
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                marginBottom: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <CreditCard size={16} color="var(--primary)" /> Phương thức thanh toán
            </h2>
            <div style={{ display: 'grid', gap: 10 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: paymentMethod === 'COD' ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                  backgroundColor: paymentMethod === 'COD' ? '#f8fafc' : '#fff',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                />
                <Truck size={18} color="var(--primary)" />
                <div>
                  <div style={{ fontWeight: 700 }}>Thanh toán khi nhận hàng (COD)</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Trả tiền mặt trực tiếp cho nhân viên giao hàng khi nhận sách.
                  </div>
                </div>
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: paymentMethod === 'MOCK_BANKING' ? '2px solid var(--primary)' : '1px solid #cbd5e1',
                  backgroundColor: paymentMethod === 'MOCK_BANKING' ? '#f8fafc' : '#fff',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                }}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="MOCK_BANKING"
                  checked={paymentMethod === 'MOCK_BANKING'}
                  onChange={() => setPaymentMethod('MOCK_BANKING')}
                />
                <CreditCard size={18} color="var(--primary)" />
                <div>
                  <div style={{ fontWeight: 700 }}>Thanh toán Online giả lập (Mock Banking)</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Xác nhận thanh toán ngay sau khi tạo đơn hàng.
                  </div>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Tóm tắt đơn hàng */}
        <aside
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 20,
          }}
        >
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>
            Đơn hàng của bạn ({cartItems.length} sản phẩm)
          </h2>
          {loadingCart ? (
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Đang tải đơn hàng...</p>
          ) : cartItems.length === 0 ? (
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 14 }}>
              Chưa có sản phẩm trong giỏ.
            </p>
          ) : (
            <div
              style={{
                display: 'grid',
                gap: 10,
                marginBottom: 14,
                paddingBottom: 12,
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              {cartItems.map((i) => (
                <div
                  key={i.id || i.bookId}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, fontSize: '0.8125rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <BookThumb src={i.image || i.imageUrl} alt={i.title} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {i.title} × {i.quantity}
                    </span>
                  </div>
                  <strong style={{ flexShrink: 0 }}>
                    {(Number(i.unitPrice || i.price || 0) * Number(i.quantity || 1)).toLocaleString(
                      'vi-VN',
                    )}
                    ₫
                  </strong>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'grid', gap: 8, fontSize: '0.875rem', marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Tạm tính:</span>
              <span>{subtotal.toLocaleString('vi-VN')}₫</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 800,
                fontSize: '1.0625rem',
                borderTop: '1px solid #e2e8f0',
                paddingTop: 10,
              }}
            >
              <span>Tổng thanh toán:</span>
              <span style={{ color: 'var(--primary)' }}>{subtotal.toLocaleString('vi-VN')}₫</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cartItems.length === 0}
            className="btn-primary"
            style={{ width: '100%', padding: '12px' }}
          >
            Kiểm tra & Xác nhận đơn hàng
          </button>
        </aside>
      </form>

      {/* Modal Bước 2: Xác nhận đơn hàng trước khi gửi */}
      {confirmOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: 12,
              maxWidth: 560,
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
            }}
          >
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: 6 }}>
              Xác nhận thông tin đơn hàng
            </h2>
            <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: 16 }}>
              Vui lòng kiểm tra kỹ thông tin trước khi xác nhận đặt hàng.
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, marginBottom: 14, fontSize: '0.8125rem', display: 'grid', gap: 6 }}>
              <div><strong>Người nhận:</strong> {receiver.receiverName}</div>
              <div><strong>Số điện thoại:</strong> {receiver.phoneNumber}</div>
              <div><strong>Email:</strong> {receiver.contactEmail}</div>
              <div><strong>Địa chỉ giao:</strong> {receiver.shippingAddress}</div>
              {receiver.note && <div><strong>Ghi chú:</strong> {receiver.note}</div>}
              <div>
                <strong>Phương thức thanh toán:</strong>{' '}
                {paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Thanh toán Online giả lập (MOCK_BANKING)'}
              </div>
            </div>

            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 14, marginBottom: 18, fontSize: '0.8125rem' }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>Sản phẩm ({cartItems.length} món)</div>
              <div style={{ display: 'grid', gap: 8 }}>
                {cartItems.map((i) => (
                  <div key={i.id || i.bookId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                      <BookThumb src={i.image || i.imageUrl} alt={i.title} />
                      <span>{i.title} × {i.quantity}</span>
                    </div>
                    <strong style={{ flexShrink: 0 }}>{(Number(i.unitPrice || i.price || 0) * Number(i.quantity || 1)).toLocaleString('vi-VN')}₫</strong>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid #cbd5e1', marginTop: 10, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '0.9375rem' }}>
                <span>Tổng thanh toán:</span>
                <span style={{ color: 'var(--primary)' }}>{subtotal.toLocaleString('vi-VN')}₫</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="btn-outline"
              >
                Quay lại sửa
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmOrder}
                className="btn-primary"
              >
                {submitting ? 'Đang đặt hàng...' : 'Xác nhận Đặt hàng'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
