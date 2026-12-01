import React, { useState, useCallback, useMemo } from 'react';
import {
  CheckCircle,
  Truck,
  Check,
  X,
} from 'lucide-react';
import { useAuth, ROLES } from '../../../auth/context/AuthContext';
import { getStaffOrder, getStaffOrders, updateOrderStatus } from '../../../orders/api/orders';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import { resolveMediaUrl } from '../../../../shared/api/http';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudStatusBadge,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import { useCrudPagination } from '../../../../shared/hooks/useCrudPagination';

const STATUS_META = {
  PENDING: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d', label: 'Chờ xác nhận' },
  PAID: { bg: '#dcfce7', text: '#166534', border: '#86efac', label: 'Đã thanh toán' },
  CONFIRMED: { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd', label: 'Đã xác nhận' },
  SHIPPING: { bg: '#e0e7ff', text: '#4338ca', border: '#a5b4fc', label: 'Đang giao hàng' },
  DELIVERED: { bg: '#dcfce7', text: '#166534', border: '#86efac', label: 'Đã giao thành công' },
  CANCELLED: { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5', label: 'Đã hủy' },
};

const STATUS_TABS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ xác nhận' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'SHIPPING', label: 'Đang giao hàng' },
  { value: 'DELIVERED', label: 'Đã giao' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

const getNextStatuses = (order) => {
  switch (order.status) {
    case 'PENDING':
      return order.paymentMethod === 'COD'
        ? ['CONFIRMED', 'SHIPPING', 'CANCELLED']
        : ['CANCELLED'];
    case 'PAID':
      return ['CONFIRMED', 'SHIPPING', 'CANCELLED'];
    case 'CONFIRMED':
      return ['SHIPPING'];
    case 'SHIPPING':
      return ['DELIVERED'];
    default:
      return [];
  }
};

const mapOrder = (ord) => {
  const totalAmount = Number(ord.totalAmount || 0);
  return {
    id: ord.id,
    orderCode: ord.orderCode || `ORD-${ord.id}`,
    guestCode: ord.guestCode || null,
    customerName: ord.receiverName || 'Khách hàng',
    receiverPhone: ord.phoneNumber || '',
    shippingAddress: ord.shippingAddress || '',
    note: ord.note || '',
    receiver: {
      name: ord.receiverName || 'Khách hàng',
      phone: ord.phoneNumber || '',
      email: ord.contactEmail || '',
      addressLine: ord.shippingAddress || '',
    },
    subtotal: totalAmount,
    voucherDiscount: 0,
    pointsDiscount: 0,
    shippingFee: 0,
    totalAmount,
    paymentMethod: ord.paymentMethod || 'MOCK_BANKING',
    paymentStatus: ord.paymentStatus || (ord.status === 'PAID' || ord.status === 'DELIVERED' ? 'SUCCESS' : 'PENDING'),
    status: ord.status,
    createdAt: ord.createdAt,
    items: (ord.items || []).map((i) => ({
      title: i.title,
      imageUrl: i.imageUrl || i.image || null,
      unitPrice: Number(i.unitPrice || 0),
      quantity: i.quantity,
      lineTotal: Number(i.lineTotal || 0),
    })),
    history: (ord.history || []).map((h) => ({
      status: h.status,
      changedAt: h.changedAt,
    })),
  };
};

export default function OrdersManagementPage() {
  const { currentRole, token } = useAuth();
  const { notify } = useFeedback();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [filterPayment, setFilterPayment] = useState('ALL');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState('ALL');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('CUSTOMER_REQUEST');
  const [cancelDetail, setCancelDetail] = useState('');

  const fetcher = useCallback(
    async ({ status, keyword, page, size }) => {
      const res = await getStaffOrders(token, { status, keyword, page, size });
      const rawList = res?.content || res?.data || (Array.isArray(res) ? res : []);
      return {
        ...res,
        content: rawList.map(mapOrder),
      };
    },
    [token],
  );

  const {
    filters,
    setFilter,
    setPage,
    reload,
    pageData,
    rows: orders,
    loading,
    error,
  } = useCrudPagination(fetcher, { status: 'ALL', keyword: '' }, {
    enabled: Boolean(token),
  });

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (filterPayment !== 'ALL' && o.paymentMethod !== filterPayment) return false;
        if (filterPaymentStatus !== 'ALL' && o.paymentStatus !== filterPaymentStatus) return false;
        return true;
      }),
    [orders, filterPayment, filterPaymentStatus],
  );

  const openOrderDetail = async (order) => {
    setSelectedOrder(order);
    try {
      const fresh = await getStaffOrder(token, order.id);
      setSelectedOrder(mapOrder(fresh));
    } catch {
      // Giữ dữ liệu hiện có nếu không tải lại được
    }
  };

  const getStatusBadge = (status) =>
    STATUS_META[status] || { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1', label: status };

  const handleChangeStatus = async (order, targetStatus) => {
    if (!order || targetStatus === order.status) return;
    setUpdatingOrderId(order.id);
    try {
      const updated = await updateOrderStatus(token, order.id, targetStatus);
      reload();
      if (selectedOrder?.id === order.id) {
        setSelectedOrder(mapOrder(updated));
      }
      const nextLabel = getStatusBadge(targetStatus).label;
      notify('success', `Đã chuyển đơn ${order.orderCode} sang "${nextLabel}".`);
    } catch (err) {
      notify('error', err.message || 'Không thể đổi trạng thái đơn hàng.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleStatusDropdownChange = (order, nextStatus) => {
    if (!nextStatus || nextStatus === order.status) return;
    if (nextStatus === 'CANCELLED') {
      setSelectedOrder(order);
      setCancelModalOpen(true);
      return;
    }
    handleChangeStatus(order, nextStatus);
  };

  const handleCancelOrder = async () => {
    if (!selectedOrder) return;
    setUpdatingOrderId(selectedOrder.id);
    try {
      const updated = await updateOrderStatus(token, selectedOrder.id, 'CANCELLED');
      reload();
      setSelectedOrder(mapOrder(updated));
      setCancelModalOpen(false);
      setCancelDetail('');
      notify('success', `Đã hủy đơn ${selectedOrder.orderCode}.`);
    } catch (err) {
      notify('error', err.message || 'Không thể hủy đơn hàng.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const columns = [
    {
      key: 'orderCode',
      title: 'Mã đơn hàng',
      width: '145px',
      nowrap: true,
      render: (order) => (
        <div>
          <code style={{ fontSize: '0.825rem', background: '#f1f5f9', padding: '3px 6px', borderRadius: 4, fontWeight: 700, color: '#0f172a' }}>
            {order.orderCode}
          </code>
          {order.guestCode && (
            <div style={{ marginTop: 4 }}>
              <CrudStatusBadge tone="neutral">Khách vãng lai</CrudStatusBadge>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      title: 'Ngày tạo',
      width: '145px',
      nowrap: true,
      render: (order) => (
        <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
          {new Date(order.createdAt).toLocaleString('vi-VN')}
        </span>
      ),
    },
    {
      key: 'customerName',
      title: 'Khách nhận',
      render: (order) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{order.customerName}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 1 }}>{order.receiverPhone}</div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      title: 'Tổng tiền',
      width: '125px',
      align: 'right',
      nowrap: true,
      render: (order) => <strong>{order.totalAmount.toLocaleString('vi-VN')} đ</strong>,
    },
    {
      key: 'payment',
      title: 'Thanh toán',
      width: '165px',
      render: (order) => (
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.825rem', color: '#334155' }}>
            {order.paymentMethod === 'COD' ? 'COD' : 'Mock Banking'}
          </div>
          <span style={{
            fontSize: '0.6875rem',
            fontWeight: 700,
            color: order.paymentStatus === 'SUCCESS' ? '#059669' : (order.paymentStatus === 'FAILED' ? '#dc2626' : '#d97706'),
          }}>
            {order.paymentStatus === 'SUCCESS'
              ? '● ĐÃ THANH TOÁN'
              : (order.paymentStatus === 'FAILED' ? '✕ THẤT BẠI / HỦY' : '○ CHƯA THANH TOÁN')}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái & Duyệt nhanh',
      width: '195px',
      render: (order) => {
        const badge = getStatusBadge(order.status);
        const nextStatuses = getNextStatuses(order);
        const isUpdating = updatingOrderId === order.id;

        if (nextStatuses.length === 0) {
          return (
            <span style={{
              display: 'inline-block',
              padding: '4px 9px',
              borderRadius: '6px',
              border: `1px solid ${badge.border || '#cbd5e1'}`,
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: badge.bg,
              color: badge.text,
              whiteSpace: 'nowrap',
            }}>
              {badge.label}
            </span>
          );
        }

        return (
          <select
            aria-label={`Đổi trạng thái đơn ${order.orderCode}`}
            value={order.status}
            disabled={isUpdating}
            onChange={(e) => handleStatusDropdownChange(order, e.target.value)}
            style={{
              padding: '6px 10px',
              borderRadius: '6px',
              border: `1px solid ${badge.border || '#cbd5e1'}`,
              backgroundColor: badge.bg,
              color: badge.text,
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: isUpdating ? 'wait' : 'pointer',
              opacity: isUpdating ? 0.65 : 1,
              outline: 'none',
              width: '100%',
              maxWidth: '185px',
            }}
          >
            <option value={order.status}>{badge.label} (Hiện tại)</option>
            {nextStatuses.map((st) => (
              <option key={st} value={st}>
                → {getStatusBadge(st).label}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '95px',
      align: 'center',
      nowrap: true,
      render: (order) => (
        <CrudActions>
          <CrudActionButton
            preset="view"
            title="Xem chi tiết đơn hàng"
            onClick={() => openOrderDetail(order)}
          />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title={currentRole === ROLES.ADMIN ? 'Giám sát & Quản lý đơn hàng' : 'Xử lý & Điều phối đơn hàng'}
      description="Chu trình xử lý: Chờ xác nhận → Đã xác nhận → Đang giao hàng → Đã giao thành công (hoặc Đã hủy)."
      tabs={STATUS_TABS}
      activeTab={filters.status}
      onTabChange={(val) => setFilter('status', val)}
      error={error}
    >
      <CrudToolbar
        searchValue={filters.keyword}
        onSearchChange={(val) => setFilter('keyword', val)}
        searchPlaceholder="Tìm theo mã đơn, SĐT hoặc tên khách..."
        onRefresh={reload}
        refreshing={loading}
        totalElements={pageData.totalElements}
        totalLabel="đơn hàng"
      >
        <select value={filterPayment} onChange={(e) => setFilterPayment(e.target.value)}>
          <option value="ALL">Tất cả phương thức thanh toán</option>
          <option value="COD">Thanh toán khi nhận hàng (COD)</option>
          <option value="MOCK_BANKING">Chuyển khoản (Mock Banking)</option>
        </select>

        <select value={filterPaymentStatus} onChange={(e) => setFilterPaymentStatus(e.target.value)}>
          <option value="ALL">Tất cả trạng thái thanh toán</option>
          <option value="PENDING">Chưa thanh toán</option>
          <option value="SUCCESS">Đã thanh toán</option>
          <option value="FAILED">Thất bại / Đã hủy</option>
        </select>
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={filteredOrders}
        loading={loading}
        emptyText="Không tìm thấy đơn hàng nào phù hợp với điều kiện lọc."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="đơn hàng"
      />

      {/* Modal Chi tiết đơn hàng */}
      <CrudModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Đơn hàng: ${selectedOrder.orderCode}` : ''}
        subtitle={selectedOrder ? `Ngày tạo: ${new Date(selectedOrder.createdAt).toLocaleString('vi-VN')}` : ''}
        size="xl"
      >
        {selectedOrder && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '18px' }}>
              {[
                { key: 'STEP1', label: selectedOrder.status === 'PAID' ? 'Đã thanh toán' : 'Chờ xử lý', done: ['PENDING', 'PAID', 'CONFIRMED', 'SHIPPING', 'DELIVERED'].includes(selectedOrder.status) },
                { key: 'CONFIRMED', label: 'Đã xác nhận', done: ['CONFIRMED', 'SHIPPING', 'DELIVERED'].includes(selectedOrder.status) },
                { key: 'SHIPPING', label: 'Đang giao hàng', done: ['SHIPPING', 'DELIVERED'].includes(selectedOrder.status) },
                { key: 'DELIVERED', label: 'Giao thành công', done: selectedOrder.status === 'DELIVERED' },
              ].map((step, i) => {
                const isCancelled = selectedOrder.status === 'CANCELLED';
                return (
                  <div
                    key={step.key}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      textAlign: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      border: isCancelled ? '1px solid #fecaca' : (step.done ? '1px solid #86efac' : '1px solid #e2e8f0'),
                      backgroundColor: isCancelled ? '#fef2f2' : (step.done ? '#dcfce7' : '#f8fafc'),
                      color: isCancelled ? '#991b1b' : (step.done ? '#166534' : '#64748b'),
                    }}
                  >
                    {i + 1}. {step.label}
                  </div>
                );
              })}
            </div>

            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '14px 16px',
              marginBottom: '20px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>Hành động chuyển trạng thái:</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                  Hiện tại: {getStatusBadge(selectedOrder.status).label}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {((selectedOrder.status === 'PENDING' && selectedOrder.paymentMethod === 'COD') || selectedOrder.status === 'PAID') && (
                  <button
                    type="button"
                    onClick={() => handleChangeStatus(selectedOrder, 'CONFIRMED')}
                    className="crud-btn primary"
                  >
                    <CheckCircle size={15} /> Xác nhận đơn hàng
                  </button>
                )}

                {(selectedOrder.status === 'CONFIRMED' || selectedOrder.status === 'PAID' || (selectedOrder.status === 'PENDING' && selectedOrder.paymentMethod === 'COD')) && (
                  <button
                    type="button"
                    onClick={() => handleChangeStatus(selectedOrder, 'SHIPPING')}
                    className="crud-btn primary"
                  >
                    <Truck size={15} /> Chuyển sang đang giao
                  </button>
                )}

                {selectedOrder.status === 'SHIPPING' && (
                  <button
                    type="button"
                    onClick={() => handleChangeStatus(selectedOrder, 'DELIVERED')}
                    className="crud-action-btn success"
                    style={{ height: 38, padding: '0 14px', fontSize: '0.85rem' }}
                  >
                    <Check size={15} /> Xác nhận đã giao thành công
                  </button>
                )}

                {['PENDING', 'PAID'].includes(selectedOrder.status) && (
                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    className="crud-btn danger"
                  >
                    <X size={15} /> Hủy đơn hàng
                  </button>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '16px', marginBottom: '20px' }}>
              <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8125rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                  Thông tin người nhận
                </h4>
                <div style={{ marginBottom: '6px' }}><strong>Người nhận:</strong> {selectedOrder.receiver.name}</div>
                <div style={{ marginBottom: '6px' }}><strong>Số điện thoại:</strong> {selectedOrder.receiver.phone}</div>
                <div style={{ marginBottom: '6px' }}><strong>Email:</strong> {selectedOrder.receiver.email || '—'}</div>
                <div style={{ marginBottom: '6px' }}><strong>Địa chỉ giao:</strong> {selectedOrder.receiver.addressLine}</div>
                <div><strong>Ghi chú:</strong> {selectedOrder.note || 'Không có ghi chú'}</div>
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.8125rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                  Thanh toán & Quyết toán
                </h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Tạm tính sách:</span>
                  <strong>{selectedOrder.subtotal.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#059669' }}>
                  <span>Giảm giá Voucher:</span>
                  <span>-{selectedOrder.voucherDiscount.toLocaleString('vi-VN')} đ</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#059669' }}>
                  <span>Giảm từ điểm thưởng:</span>
                  <span>-{selectedOrder.pointsDiscount.toLocaleString('vi-VN')} đ</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span>Phí vận chuyển:</span>
                  <span>+{selectedOrder.shippingFee.toLocaleString('vi-VN')} đ</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '8px',
                  borderTop: '1px solid #cbd5e1',
                  marginTop: '8px',
                  fontSize: '0.9375rem',
                  fontWeight: 800,
                  color: 'var(--primary)',
                }}>
                  <span>Tổng tiền thanh toán:</span>
                  <span>{selectedOrder.totalAmount.toLocaleString('vi-VN')} đ</span>
                </div>
              </div>
            </div>

            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Danh sách sản phẩm ({selectedOrder.items.length} món)
            </h4>
            <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', marginBottom: '20px' }}>
              <table className="crud-table">
                <thead>
                  <tr>
                    <th>Tên sách</th>
                    <th style={{ width: '90px', textAlign: 'center' }}>Số lượng</th>
                    <th style={{ width: '120px', textAlign: 'right' }}>Đơn giá</th>
                    <th style={{ width: '130px', textAlign: 'right' }}>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600, color: '#0f172a' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: '36px', height: '48px', borderRadius: '6px', overflow: 'hidden', background: '#f1f5f9', border: '1px solid #e2e8f0', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', color: '#94a3b8' }}>
                            {item.imageUrl ? (
                              <img src={resolveMediaUrl(item.imageUrl)} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              'Sách'
                            )}
                          </div>
                          <span>{item.title}</span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ textAlign: 'right' }}>{item.unitPrice.toLocaleString('vi-VN')} đ</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        {item.lineTotal.toLocaleString('vi-VN')} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Lịch sử trạng thái đơn hàng
            </h4>
            <div style={{ backgroundColor: '#f8fafc', borderRadius: '8px', padding: '14px', border: '1px solid #e2e8f0' }}>
              {selectedOrder.history.length === 0 ? (
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Chưa có lịch sử trạng thái.</div>
              ) : (
                selectedOrder.history.map((h, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: idx === selectedOrder.history.length - 1 ? 0 : '8px', fontSize: '0.75rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
                    <span style={{ fontWeight: 700, color: '#0f172a', minWidth: '140px' }}>
                      {getStatusBadge(h.status).label}
                    </span>
                    <span style={{ color: '#64748b' }}>
                      {new Date(h.changedAt).toLocaleString('vi-VN')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </CrudModal>

      {/* Modal Hủy đơn */}
      <CrudModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Hủy đơn hàng"
        size="sm"
        onSubmit={(e) => {
          e.preventDefault();
          handleCancelOrder();
        }}
        submitLabel="Xác nhận hủy & Hoàn tồn kho"
        cancelLabel="Đóng"
        submitTone="danger"
        submitIcon={X}
      >
        <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: '16px' }}>
          Khi hủy đơn, hệ thống sẽ <strong>tự động hoàn tồn kho, hoàn điểm thưởng và mã giảm giá</strong>.
        </p>

        <label>
          Lý do hủy đơn *
          <select value={cancelReason} onChange={(e) => setCancelReason(e.target.value)}>
            <option value="CUSTOMER_REQUEST">Khách hàng yêu cầu hủy</option>
            <option value="OUT_OF_STOCK">Hết hàng trong kho</option>
            <option value="UNREACHABLE">Không liên hệ được với người nhận</option>
            <option value="OTHER">Lý do khác</option>
          </select>
        </label>

        {cancelReason === 'OTHER' && (
          <label>
            Chi tiết lý do (Bắt buộc)
            <textarea
              required
              placeholder="Mô tả cụ thể lý do hủy..."
              value={cancelDetail}
              onChange={(e) => setCancelDetail(e.target.value)}
              rows={3}
            />
          </label>
        )}
      </CrudModal>
    </CrudPage>
  );
}
