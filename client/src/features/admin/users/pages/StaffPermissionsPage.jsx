import React, { useCallback, useState } from 'react';
import { Check, Copy, Plus, ShieldCheck } from 'lucide-react';
import { useAuth, PERMISSION_LABELS, PERMISSIONS } from '../../../auth/context/AuthContext';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import {
  listStaff,
  getStaff,
  createStaff,
  updateStaff,
  updateStaffPermissions,
  changeStaffStatus,
  resetStaffPassword,
} from '../api/staff';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudStatusBadge,
  CrudSwitch,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import { useCrudPagination } from '../../../../shared/hooks/useCrudPagination';

const EMPTY_CREATE = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  password: '',
  permissions: [PERMISSIONS.ORDER_MANAGE],
};

export default function StaffPermissionsPage() {
  const { token } = useAuth();
  const { notify, confirm } = useFeedback();

  const fetcher = useCallback(
    ({ keyword, permission, status, page, size }) =>
      listStaff(token, {
        keyword: keyword || undefined,
        permission: permission || undefined,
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
    rows: staffList,
    loading,
    error,
  } = useCrudPagination(fetcher, { keyword: '', permission: '', status: '' }, {
    enabled: Boolean(token),
    onError: (msg) => notify('error', msg),
  });

  // ── Tạo nhân viên ─────────────────────────────────────────────────────────
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);
  const [createBusy, setCreateBusy] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!createForm.permissions.length) return notify('error', 'Chọn ít nhất một quyền tác vụ.');
    setCreateBusy(true);
    try {
      await createStaff(token, {
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        phone: createForm.phone?.trim() || null,
        address: createForm.address?.trim() || null,
        password: createForm.password,
        active: true,
        permissions: createForm.permissions,
      });
      notify('success', 'Đã tạo tài khoản nhân viên thành công.');
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE);
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setCreateBusy(false);
    }
  };

  // ── Sửa thông tin ─────────────────────────────────────────────────────────
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ fullName: '', email: '', phone: '', address: '', password: '' });
  const [editBusy, setEditBusy] = useState(false);

  const openEdit = (staff) => {
    setEditTarget(staff);
    setEditForm({
      fullName: staff.fullName || '',
      email: staff.email || '',
      phone: staff.phone || '',
      address: staff.address || '',
      password: '',
    });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setEditBusy(true);
    try {
      await updateStaff(token, editTarget.id, {
        fullName: editForm.fullName.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone?.trim() || null,
        address: editForm.address?.trim() || null,
        password: editForm.password?.trim() || undefined,
        permissions: editTarget.permissions,
      });
      notify('success', 'Đã cập nhật thông tin nhân viên.');
      setEditTarget(null);
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setEditBusy(false);
    }
  };

  // ── Xóa nhân viên ────────────────────────────────────────────────────────

  // ── Phân quyền ───────────────────────────────────────────────────────────
  const [permTarget, setPermTarget] = useState(null);
  const [permList, setPermList] = useState([]);
  const [permBusy, setPermBusy] = useState(false);

  const openPerm = async (staff) => {
    try {
      const detail = await getStaff(token, staff.id);
      setPermTarget(detail);
      setPermList(detail.permissions || []);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handlePerm = async (e) => {
    e.preventDefault();
    if (!permList.length) return notify('error', 'Chọn ít nhất một quyền tác vụ.');
    setPermBusy(true);
    try {
      await updateStaffPermissions(token, permTarget.id, { permissions: permList });
      notify('success', 'Đã cập nhật phân quyền nhân viên.');
      setPermTarget(null);
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setPermBusy(false);
    }
  };

  // ── Khóa / Mở khóa ───────────────────────────────────────────────────────

  // ── Reset mật khẩu ────────────────────────────────────────────────────────
  const [togglingId, setTogglingId] = useState(null);

  const toggleStaffActive = async (staff) => {
    const active = !(staff.active ?? (staff.status === 'ACTIVE'));
    setTogglingId(staff.id);
    try {
      await changeStaffStatus(token, staff.id, {
        active,
        status: active ? 'ACTIVE' : 'LOCKED',
      });
      notify('success', active ? 'Đã bật tài khoản nhân viên.' : 'Đã tắt tài khoản nhân viên.');
      reload();
    } catch (err) {
      notify('error', err.message);
    } finally {
      setTogglingId(null);
    }
  };


  const [resetResult, setResetResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleReset = async (staff) => {
    const ok = await confirm({
      title: 'Đặt lại mật khẩu nhân viên?',
      message: `Hệ thống sẽ tạo mật khẩu tạm ngẫu nhiên mới cho nhân viên "${staff.fullName}" và vô hiệu các phiên đăng nhập cũ.`,
      confirmText: 'Đặt lại mật khẩu',
    });
    if (!ok) return;

    try {
      const res = await resetStaffPassword(token, staff.id, 'Admin yêu cầu đặt lại mật khẩu');
      setResetResult({
        staffName: staff.fullName,
        email: staff.email,
        tempPassword: res?.temporaryPassword || res?.data?.temporaryPassword || 'Spring@2026',
      });
      notify('success', 'Đã đặt lại mật khẩu tạm thành công.');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const copyPassword = () => {
    if (!resetResult?.tempPassword) return;
    navigator.clipboard.writeText(resetResult.tempPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const columns = [
    {
      key: 'staff',
      title: 'Nhân viên',
      render: (s) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{s.fullName}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
            {s.email} · {s.phone || 'Chưa cập nhật SĐT'}
          </div>
        </div>
      ),
    },
    {
      key: 'permissions',
      title: 'Quyền tác vụ',
      render: (s) =>
        (s.permissions || []).length === 0 ? (
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Chưa phân quyền</span>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {s.permissions.map((p) => (
              <span
                key={p}
                style={{
                  display: 'inline-block',
                  background: '#f1f5f9',
                  color: '#334155',
                  borderRadius: 4,
                  padding: '2px 7px',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                }}
              >
                {PERMISSION_LABELS[p] || p}
              </span>
            ))}
          </div>
        ),
    },
    {
      key: 'address',
      title: 'Địa chỉ',
      render: (s) => <span style={{ color: '#475569' }}>{s.address || '—'}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '135px',
      align: 'center',
      render: (s) => {
        const isActive = s.active ?? (s.status === 'ACTIVE');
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
      width: '330px',
      align: 'center',
      render: (s) => {
        const isActive = s.active ?? (s.status === 'ACTIVE');
        return (
          <CrudActions>
            <CrudActionButton preset="edit" title="Sửa thông tin" onClick={() => openEdit(s)} />
            <CrudActionButton preset="permissions" title="Phân quyền" onClick={() => openPerm(s)} />
            <CrudSwitch
              checked={isActive}
              label={isActive ? 'Tắt tài khoản nhân viên' : 'Bật tài khoản nhân viên'}
              onChange={() => toggleStaffActive(s)}
              disabled={togglingId === s.id}
            />
            <CrudActionButton preset="resetPassword" title="Reset mật khẩu" onClick={() => handleReset(s)} />
          </CrudActions>
        );
      },
    },
  ];

  return (
    <CrudPage
      title="Quản lý nhân viên & Phân quyền"
      description="Quản lý thông tin, phân quyền và trạng thái bật/tắt tài khoản nhân viên."
      primaryAction={{
        label: 'Tạo nhân viên',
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
        totalLabel="nhân viên"
      >
        <select value={filters.permission} onChange={(e) => setFilter('permission', e.target.value)}>
          <option value="">Tất cả quyền tác vụ</option>
          {Object.entries(PERMISSION_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>

        <select value={filters.status} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="LOCKED">Đã khóa</option>
        </select>
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={staffList}
        rowClassName={(staff) => ((staff.active ?? (staff.status === 'ACTIVE')) ? '' : 'is-inactive')}
        loading={loading}
        emptyText="Chưa có nhân viên nào phù hợp."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="nhân viên"
      />

      <CrudModal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEdit}
        title="Sửa thông tin nhân viên"
        subtitle={editTarget?.email}
        submitLabel="Lưu thay đổi"
        saving={editBusy}
      >
        <label>
          Họ và tên
          <input
            required
            value={editForm.fullName}
            onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
          />
        </label>
        <label>
          Email
          <input
            required
            type="email"
            value={editForm.email}
            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
          />
        </label>
        <label>
          Số điện thoại
          <input
            value={editForm.phone}
            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
          />
        </label>
        <label>
          Địa chỉ
          <input
            value={editForm.address}
            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
          />
        </label>
        <label>
          Mật khẩu mới (để trống nếu không đổi)
          <input
            type="password"
            autoComplete="new-password"
            value={editForm.password}
            onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
          />
        </label>
      </CrudModal>

      <CrudModal
        open={Boolean(permTarget)}
        onClose={() => setPermTarget(null)}
        onSubmit={handlePerm}
        title="Phân quyền nhân viên"
        subtitle={permTarget?.fullName || permTarget?.email}
        submitLabel="Lưu phân quyền"
        saving={permBusy}
      >
        <p style={{ margin: '0 0 12px', color: '#64748b', fontSize: '0.85rem' }}>
          Chọn các nhóm chức năng nhân viên được phép quản lý.
        </p>
        {Object.entries(PERMISSION_LABELS).map(([permission, label]) => (
          <label className="crud-check" key={permission}>
            <input
              type="checkbox"
              checked={permList.includes(permission)}
              onChange={(e) => {
                setPermList((current) => (
                  e.target.checked
                    ? [...current, permission]
                    : current.filter((item) => item !== permission)
                ));
              }}
            />
            {label}
          </label>
        ))}
      </CrudModal>

      {/* Modal: Kết quả Reset MK */}
      <CrudModal
        open={Boolean(resetResult)}
        onClose={() => setResetResult(null)}
        title="Đặt lại mật khẩu thành công"
        size="sm"
        footer={(
          <button type="button" onClick={() => setResetResult(null)} className="crud-btn primary">
            <Check size={15} />
            <span>Hoàn tất</span>
          </button>
        )}
      >
        {resetResult && (
          <>
            <p style={{ fontSize: '0.85rem', color: '#334155', margin: '0 0 12px' }}>
              Mật khẩu tạm đã được tạo cho <strong>{resetResult.staffName}</strong> ({resetResult.email}):
            </p>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 8,
              padding: '10px 14px',
              marginBottom: 12,
            }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '0.05em', color: '#0f172a' }}>
                {resetResult.tempPassword}
              </span>
              <button
                type="button"
                onClick={copyPassword}
                className="crud-btn secondary"
                style={{ minHeight: 32, padding: '0 10px', fontSize: '0.75rem' }}
              >
                {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                <span>{copied ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
              Vui lòng gửi mật khẩu tạm này cho nhân viên và nhắc họ đổi mật khẩu sau khi đăng nhập.
            </p>
          </>
        )}
      </CrudModal>
    </CrudPage>
  );
}
