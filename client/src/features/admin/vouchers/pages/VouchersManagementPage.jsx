import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudStatusBadge,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import { DEFAULT_PAGE_SIZE, paginateItems } from '../../../../shared/hooks/useCrudPagination';

export default function VouchersManagementPage() {
  const [vouchers, setVouchers] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [validAt, setValidAt] = useState('');
  const [page, setPage] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    discountType: 'PERCENT',
    discountValue: 10,
    maxDiscount: '',
    minOrderAmount: 0,
    startsAt: '',
    expiresAt: '',
    totalUsageLimit: '',
    perUserLimit: 1,
    publiclyListed: true,
    isActive: true,
  });

  const filtered = useMemo(
    () =>
      vouchers.filter((v) => {
        if (activeFilter === 'ACTIVE' && !v.isActive) return false;
        if (activeFilter === 'INACTIVE' && v.isActive) return false;
        if (validAt) {
          const checkTime = new Date(validAt).getTime();
          if (v.startsAt && new Date(v.startsAt).getTime() > checkTime) return false;
          if (v.expiresAt && new Date(v.expiresAt).getTime() < checkTime) return false;
        }
        if (keyword) {
          const q = keyword.toLowerCase();
          return v.code.toLowerCase().includes(q) || v.title.toLowerCase().includes(q);
        }
        return true;
      }),
    [vouchers, activeFilter, validAt, keyword],
  );

  const pageData = useMemo(
    () => paginateItems(filtered, page, DEFAULT_PAGE_SIZE),
    [filtered, page],
  );

  const openCreate = () => {
    setEditing(null);
    setFormData({
      code: '',
      title: '',
      discountType: 'PERCENT',
      discountValue: 10,
      maxDiscount: '',
      minOrderAmount: 0,
      startsAt: '',
      expiresAt: '',
      totalUsageLimit: '',
      perUserLimit: 1,
      publiclyListed: true,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setFormData({
      ...v,
      maxDiscount: v.maxDiscount ?? '',
      totalUsageLimit: v.totalUsageLimit ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      code: formData.code.trim().toUpperCase(),
      discountValue: Number(formData.discountValue),
      maxDiscount: formData.maxDiscount === '' ? null : Number(formData.maxDiscount),
      minOrderAmount: Number(formData.minOrderAmount) || 0,
      totalUsageLimit: formData.totalUsageLimit === '' ? null : Number(formData.totalUsageLimit),
      perUserLimit: Number(formData.perUserLimit) || 1,
    };

    if (editing) {
      setVouchers(vouchers.map((v) => (v.id === editing.id ? { ...v, ...payload, version: (v.version || 1) + 1 } : v)));
    } else {
      setVouchers([{ id: Date.now(), ...payload, usageCount: 0, version: 1 }, ...vouchers]);
      setPage(0);
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'code',
      title: 'Mã giảm giá',
      width: '135px',
      render: (v) => (
        <code style={{ fontSize: '0.825rem', background: '#f1f5f9', padding: '3px 6px', borderRadius: 4, fontWeight: 700, color: 'var(--primary)' }}>
          {v.code}
        </code>
      ),
    },
    {
      key: 'title',
      title: 'Tên chương trình',
      render: (v) => <strong style={{ color: '#0f172a' }}>{v.title}</strong>,
    },
    {
      key: 'discount',
      title: 'Loại & Mức giảm',
      width: '185px',
      render: (v) =>
        v.discountType === 'PERCENT'
          ? `${v.discountValue}% (tối đa ${v.maxDiscount ? `${Number(v.maxDiscount).toLocaleString('vi-VN')} đ` : '--'})`
          : `${Number(v.discountValue).toLocaleString('vi-VN')} đ`,
    },
    {
      key: 'minOrderAmount',
      title: 'Đơn tối thiểu',
      width: '125px',
      align: 'right',
      render: (v) => `${Number(v.minOrderAmount || 0).toLocaleString('vi-VN')} đ`,
    },
    {
      key: 'usage',
      title: 'Lượt dùng',
      width: '105px',
      align: 'center',
      render: (v) => `${v.usageCount} / ${v.totalUsageLimit || '∞'}`,
    },
    {
      key: 'isActive',
      title: 'Trạng thái',
      width: '120px',
      align: 'center',
      render: (v) => (
        <CrudStatusBadge tone={v.isActive ? 'success' : 'danger'}>
          {v.isActive ? 'Đang bật' : 'Đang tắt'}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '135px',
      align: 'center',
      render: (v) => (
        <CrudActions>
          <CrudActionButton
            preset={v.isActive ? 'toggleOn' : 'toggleOff'}
            title={v.isActive ? 'Tắt mã giảm giá' : 'Bật mã giảm giá'}
            onClick={() => setVouchers(vouchers.map((item) => (item.id === v.id ? { ...item, isActive: !item.isActive } : item)))}
          />
          <CrudActionButton preset="edit" title="Chỉnh sửa mã" onClick={() => openEdit(v)} />
          <CrudActionButton
            preset="delete"
            title="Xóa mã"
            onClick={() => setVouchers(vouchers.filter((item) => item.id !== v.id))}
          />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title="Quản lý mã giảm giá & khuyến mãi"
      description="Thiết lập mã giảm giá theo phần trăm hoặc số tiền cố định, giới hạn lượt dùng và thời gian hiệu lực."
      primaryAction={{ label: 'Tạo mã giảm giá mới', icon: Plus, onClick: openCreate }}
    >
      <CrudToolbar
        searchValue={keyword}
        onSearchChange={(val) => {
          setKeyword(val);
          setPage(0);
        }}
        searchPlaceholder="Tìm theo mã hoặc tên..."
        totalElements={pageData.totalElements}
        totalLabel="mã"
      >
        <select
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang bật</option>
          <option value="INACTIVE">Đang tắt</option>
        </select>

        <input
          type="datetime-local"
          aria-label="Hiệu lực tại thời điểm"
          value={validAt}
          onChange={(e) => {
            setValidAt(e.target.value);
            setPage(0);
          }}
        />
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={pageData.content}
        emptyText="Chưa có dữ liệu mã giảm giá nào."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="mã giảm giá"
      />

      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Cập nhật mã giảm giá' : 'Tạo mã giảm giá mới'}
        size="md"
        onSubmit={handleSave}
        submitLabel="Lưu mã giảm giá"
        cancelLabel="Hủy"
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label>
            Mã giảm giá *
            <input
              type="text"
              required
              disabled={Boolean(editing)}
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              placeholder="VD: BOOK10"
            />
          </label>
          <label>
            Tên chương trình *
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="VD: Giảm 10% đơn đầu tiên"
            />
          </label>
          <label>
            Loại giảm *
            <select
              value={formData.discountType}
              onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
            >
              <option value="PERCENT">Theo phần trăm (%)</option>
              <option value="FIXED">Số tiền cố định (VNĐ)</option>
            </select>
          </label>
          <label>
            Giá trị giảm *
            <input
              type="number"
              min="1"
              required
              value={formData.discountValue}
              onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
            />
          </label>
          <label>
            Giảm tối đa (VNĐ)
            <input
              type="number"
              min="0"
              value={formData.maxDiscount}
              onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
            />
          </label>
          <label>
            Đơn tối thiểu (VNĐ) *
            <input
              type="number"
              min="0"
              required
              value={formData.minOrderAmount}
              onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
            />
          </label>
          <label>
            Thời gian bắt đầu *
            <input
              type="datetime-local"
              required
              value={formData.startsAt}
              onChange={(e) => setFormData({ ...formData, startsAt: e.target.value })}
            />
          </label>
          <label>
            Thời gian kết thúc *
            <input
              type="datetime-local"
              required
              value={formData.expiresAt}
              onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            />
          </label>
          <label>
            Tổng lượt dùng
            <input
              type="number"
              min="1"
              value={formData.totalUsageLimit}
              onChange={(e) => setFormData({ ...formData, totalUsageLimit: e.target.value })}
            />
          </label>
          <label>
            Lượt mỗi người dùng *
            <input
              type="number"
              min="1"
              required
              value={formData.perUserLimit}
              onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
            />
          </label>
          <label className="crud-check">
            <input
              type="checkbox"
              checked={formData.publiclyListed}
              onChange={(e) => setFormData({ ...formData, publiclyListed: e.target.checked })}
            />
            Hiển thị công khai trong danh sách voucher
          </label>
          <label className="crud-check">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            />
            Kích hoạt ngay
          </label>
        </div>
      </CrudModal>
    </CrudPage>
  );
}
