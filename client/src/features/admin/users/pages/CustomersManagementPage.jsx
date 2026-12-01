import React, { useCallback, useState } from 'react';
import { Plus, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import {
  listCustomers,
  getCustomer,
  getCustomerOrders,
  createCustomer,
  updateCustomer,
  changeCustomerStatus,
} from '../api/customers';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudPagination,
  CrudStatusBadge,
  CrudSwitch,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import { DEFAULT_PAGE_SIZE, useCrudPagination } from '../../../../shared/hooks/useCrudPagination';

const EMPTY_CREATE = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  active: true,
};

const ORDER_STATUS_LABELS = {
  PENDING: 'Chờ xử lý',
  CONFIRMED: 'Đã xác nhận',
  PROCESSING: 'Đang đóng gói',
  SHIPPED: 'Đang vận chuyển',
  DELIVERED: 'Đã giao hàng',
  CANCELLED: 'Đã hủy',
};

export default function CustomersManagementPage() {
  const { token } = useAuth();
  const { notify } = useFeedback();

  const fetcher = useCallback(
    ({ keyword, status, page, size }) =>
      listCustomers(token, {
        keyword: keyword || undefined,
        status: status || undefined,
        page,
        size,
      }),
    [token],
  );

  const {
    filters,
    setFilter,
    setPage,
    reload,
    pageData,
    rows: customers,
    loading,
    error,
  } = useCrudPagination(fetcher, { keyword: '', status: '' }, {
    enabled: Boolean(token),
    onError: (msg) => notify('error', msg),
  });

  // ── Thêm khách hàng ──────────────────────────────────────────────────────
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [createBusy, setCreateBusy] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateBusy(true);
    try {
      await createCustomer(token, {
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        phone: createForm.phone?.trim() || null,
        address: createForm.address?.trim() || null,
        password: createForm.password,
        active: createForm.active,
      });
      notify('success', 'Đã thêm khách hàng thành công.');
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE);
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setCreateBusy(false);
    }
  };

  // ── Sửa thông tin ────────────────────────────────────────────────────────
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', email: '', phone: '', address: '', password: '' });
  const [editBusy, setEditBusy] = useState(false);

  const openEdit = (customer) => {
    setEditTarget(customer);
    setEditForm({
      fullName: customer.fullName || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      password: '',
    });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditBusy(true);
    try {
      await updateCustomer(token, editTarget.id, {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone?.trim() || null,
        address: editForm.address?.trim() || null,
        password: editForm.password?.trim() || undefined,
      });
      notify('success', 'Đã cập nhật thông tin khách hàng.');
      setEditTarget(null);
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setEditBusy(false);
    }
  };


  // ── Xóa khách hàng ───────────────────────────────────────────────────────

  // ── Khóa / Mở khóa ───────────────────────────────────────────────────────

  // ── Hồ sơ chi tiết & Đơn hàng ────────────────────────────────────────────
  const [togglingId, setTogglingId] = useState(null);

  const toggleCustomerActive = async (customer) => {
    const active = !(customer.active ?? (customer.status === 'ACTIVE'));
    setTogglingId(customer.id);
    try {
      await changeCustomerStatus(token, customer.id, {
        active,
        status: active ? 'ACTIVE' : 'LOCKED',
      });
      notify('success', active ? 'Đã bật tài khoản khách hàng.' : 'Đã tắt tài khoản khách hàng.');
      if (detail?.id === customer.id) {
        setDetail((current) => (current ? { ...current, active } : current));
      }
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const [detail, setDetail] = useState(null);
  const [detailTab, setDetailTab] = useState('profile');
  const [detailLoading, setDetailLoading] = useState(false);
  const [orders, setOrders] = useState(null);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const openDetail = async (customer) => {
    setDetailLoading(true);
    setDetail(null);
    setOrders(null);
    setDetailTab('profile');
    try {
      setDetail(await getCustomer(token, customer.id));
    } catch (err) {
      notify('error', err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const loadOrdersPage = async (customerId, page = 0) => {
    setDetailTab('orders');
    setOrdersLoading(true);
    try {
      setOrders(await getCustomerOrders(token, customerId, { page, size: DEFAULT_PAGE_SIZE }));
    } catch (err) {
      notify('error', err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const columns = [
    {
      key: 'customer',
      title: 'Khách hàng',
      render: (c) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{c.fullName}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
            {c.email} · {c.phone || 'Chưa cập nhật SĐT'}
          </div>
        </div>
      ),
    },
    {
      key: 'address',
      title: 'Địa chỉ',
      render: (c) => <span style={{ color: '#475569' }}>{c.address || '—'}</span>,
    },
    {
      key: 'createdAt',
      title: 'Ngày tạo',
      width: '120px',
      align: 'center',
      render: (c) => (
        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
          {c.createdAt ? new Date(c.createdAt).toLocaleDateString('vi-VN') : '—'}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '140px',
      align: 'center',
      render: (c) => {
        const isActive = c.active ?? (c.status === 'ACTIVE');
        return (
          <CrudStatusBadge tone={isActive ? 'success' : 'danger'}>
            {isActive ? 'Đang hoạt động' : 'Đã khóa'}
          </CrudStatusBadge>
        );
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '200px',
      align: 'center',
      render: (c) => {
        const isActive = c.active ?? (c.status === 'ACTIVE');
        return (
          <CrudActions>
            <CrudActionButton preset="view" title="Hồ sơ & Đơn hàng" onClick={() => openDetail(c)} />
            <CrudActionButton preset="edit" title="Sửa thông tin" onClick={() => openEdit(c)} />
            <CrudSwitch
              checked={isActive}
              label={isActive ? 'Tắt tài khoản khách hàng' : 'Bật tài khoản khách hàng'}
              onChange={() => toggleCustomerActive(c)}
              disabled={togglingId === c.id}
            />
          </CrudActions>
        );
      },
    },
  ];

  return (
    <CrudPage
      title="Quản lý khách hàng"
      description="Quản lý hồ sơ, trạng thái tài khoản và đơn hàng khách hàng."
      primaryAction={{
        label: 'Thêm khách hàng',
        icon: Plus,
        onClick: () => {
          setCreateForm(EMPTY_CREATE);
          setCreateOpen(true);
        },
      }}
      error={error}
    >
      <CrudToolbar
        searchValue={filters.keyword}
        onSearchChange={(val) => setFilter('keyword', val)}
        searchPlaceholder="Tìm theo họ tên, email, SĐT..."
        onRefresh={reload}
        refreshing={loading}
        totalElements={pageData.totalElements}
        totalLabel="khách hàng"
      >
        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="LOCKED">Đã khóa</option>
        </select>
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={customers}
        rowClassName={(customer) => ((customer.active ?? (customer.status === 'ACTIVE')) ? '' : 'is-inactive')}
        loading={loading}
        emptyText="Không tìm thấy khách hàng nào."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="khách hàng"
      />

      {/* Modal Thêm khách hàng */}
      <CrudModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Thêm khách hàng mới"
        size="md"
        onSubmit={handleCreate}
        saving={createBusy}
        submitLabel="Thêm khách hàng"
        cancelLabel="Hủy"
      >
        <label>
          Họ và tên *
          <input
            required
            minLength={2}
            maxLength={100}
            placeholder="Nguyễn Văn A"
            value={createForm.fullName}
            onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
          />
        </label>
        <label>
          Email *
          <input
            type="email"
            required
            placeholder="customer@example.com"
            value={createForm.email}
            onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
          />
        </label>
        <label>
          Số điện thoại
          <input
            type="tel"
            placeholder="0912345678"
            value={createForm.phone}
            onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
          />
        </label>
        <label>
          Địa chỉ
          <input
            placeholder="Số nhà, đường, quận/huyện, tỉnh/thành..."
            value={createForm.address}
            onChange={(e) => setCreateForm({ ...createForm, address: e.target.value })}
          />
        </label>
        <label>
          Mật khẩu * (≥ 8 ký tự, gồm chữ và số)
          <input
            type="password"
            required
            minLength={8}
            pattern="^(?=.*[A-Za-z])(?=.*\d).{8,}$"
            placeholder="••••••••"
            value={createForm.password}
            onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
          />
        </label>
        <label className="crud-check">
          <input
            type="checkbox"
            checked={createForm.active}
            onChange={(e) => setCreateForm({ ...createForm, active: e.target.checked })}
          />
          Kích hoạt tài khoản ngay sau khi tạo
        </label>
      </CrudModal>

      {/* Modal Sửa khách hàng */}
      <CrudModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `Sửa thông tin: ${editTarget.fullName}` : ''}
        size="md"
        onSubmit={handleEdit}
        saving={editBusy}
        submitLabel="Lưu thay đổi"
        cancelLabel="Hủy"
      >
        <label>
          Họ và tên *
          <input
            required
            minLength={2}
            maxLength={100}
            value={editForm.fullName}
            onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
          />
        </label>
        <label>
          Email *
          <input
            type="email"
            required
            value={editForm.email}
            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
          />
        </label>
        <label>
          Số điện thoại
          <input
            type="tel"
            placeholder="0912345678"
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />
        </label>
        <label>
          Địa chỉ
          <input
            placeholder="Số nhà, đường, quận/huyện..."
            value={editForm.address}
            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
          />
        </label>
        <label>
          Đổi mật khẩu mới (để trống nếu giữ nguyên)
          <input
            type="password"
            minLength={8}
            pattern="^(?=.*[A-Za-z])(?=.*\d).{8,}$"
            placeholder="Nhập mật khẩu mới nếu muốn thay đổi..."
            value={editForm.password}
            onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
          />
        </label>
      </CrudModal>

      {/* Modal Hồ sơ & Đơn hàng */}
      <CrudModal
        open={Boolean(detail || detailLoading)}
        onClose={() => setDetail(null)}
        title={detail ? `Hồ sơ: ${detail.fullName}` : 'Đang tải thông tin...'}
        size="lg"
        footer={detail ? (
          <>
            <CrudSwitch
              checked={detail.active !== false}
              label={detail.active ? 'Tắt tài khoản khách hàng' : 'Bật tài khoản khách hàng'}
              onChange={() => toggleCustomerActive(detail)}
              disabled={togglingId === detail.id}
            />
            <button type="button" onClick={() => setDetail(null)} className="crud-btn secondary">
              <X size={15} />
              <span>Đóng</span>
            </button>
          </>
        ) : undefined}
      >
        {detailLoading ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>Đang tải...</p>
        ) : detail && (
          <>
            <div style={{ display: 'flex', gap: 6, borderBottom: '1px solid #e2e8f0', marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setDetailTab('profile')}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderBottom: detailTab === 'profile' ? '2px solid var(--primary)' : '2px solid transparent',
                  color: detailTab === 'profile' ? 'var(--primary)' : '#64748b',
                }}
              >
                Hồ sơ chi tiết
              </button>
              <button
                type="button"
                onClick={() => (orders ? setDetailTab('orders') : loadOrdersPage(detail.id, 0))}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderBottom: detailTab === 'orders' ? '2px solid var(--primary)' : '2px solid transparent',
                  color: detailTab === 'orders' ? 'var(--primary)' : '#64748b',
                }}
              >
                Lịch sử đơn hàng
              </button>
            </div>

            {detailTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Họ và tên:</span>
                  <strong>{detail.fullName}</strong>
                </div>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Email:</span>
                  <span>{detail.email}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Số điện thoại:</span>
                  <span>{detail.phone || 'Chưa cập nhật'}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Địa chỉ:</span>
                  <span>{detail.address || 'Chưa cập nhật'}</span>
                </div>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Trạng thái:</span>
                  <CrudStatusBadge tone={detail.active ? 'success' : 'danger'}>
                    {detail.active ? 'Đang hoạt động' : 'Đã khóa'}
                  </CrudStatusBadge>
                </div>
                <div style={{ display: 'flex', gap: 10, padding: '6px 0' }}>
                  <span style={{ width: 130, color: '#64748b', fontWeight: 600 }}>Ngày đăng ký:</span>
                  <span>{detail.createdAt ? new Date(detail.createdAt).toLocaleString('vi-VN') : '—'}</span>
                </div>
              </div>
            )}

            {detailTab === 'orders' && (
              <div>
                {ordersLoading ? (
                  <p style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>Đang tải đơn hàng...</p>
                ) : !orders?.data || orders.data.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 32, color: '#94a3b8' }}>
                    <ShoppingBag size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                    <p>Khách hàng này chưa có đơn hàng nào.</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 8 }}>
                    <table className="crud-table">
                      <thead>
                        <tr>
                          <th style={{ width: '85px' }}>Mã đơn</th>
                          <th>Người nhận</th>
                          <th style={{ width: '130px', textAlign: 'right' }}>Tổng tiền</th>
                          <th style={{ width: '130px', textAlign: 'center' }}>Trạng thái</th>
                          <th style={{ width: '120px', textAlign: 'center' }}>Ngày đặt</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.data.map((o) => (
                          <tr key={o.id}>
                            <td style={{ fontWeight: 700, color: 'var(--primary)' }}>#{o.id}</td>
                            <td>{o.receiverName || '—'} · {o.phoneNumber || ''}</td>
                            <td style={{ textAlign: 'right', fontWeight: 600 }}>
                              {Number(o.totalAmount || 0).toLocaleString('vi-VN')} đ
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <CrudStatusBadge tone="info">
                                {ORDER_STATUS_LABELS[o.status] || o.status}
                              </CrudStatusBadge>
                            </td>
                            <td style={{ textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
                              {o.createdAt ? new Date(o.createdAt).toLocaleDateString('vi-VN') : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <CrudPagination
                      page={orders.currentPage ?? 0}
                      size={DEFAULT_PAGE_SIZE}
                      totalElements={orders.totalElements ?? orders.data.length}
                      totalPages={orders.totalPages ?? 1}
                      itemCount={orders.data.length}
                      itemLabel="đơn hàng"
                      onPageChange={(nextPage) => loadOrdersPage(detail.id, nextPage)}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </CrudModal>

    </CrudPage>
  );
}
