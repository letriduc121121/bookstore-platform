import { useMemo, useState } from 'react';
import { Store, CreditCard, Coins, ShieldAlert, ShieldCheck, Plus, Save } from 'lucide-react';
import {
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudStatusBadge,
  CrudTable,
} from '../../../../shared/components/admin/CrudLayout';
import { DEFAULT_PAGE_SIZE, paginateItems } from '../../../../shared/hooks/useCrudPagination';

export default function SettingsManagementPage() {
  const [activeTab, setActiveTab] = useState('store');
  const [notice, setNotice] = useState('');

  // US23-API01/02 Store
  const [store, setStore] = useState({
    storeName: '',
    logoUrl: '',
    supportPhone: '',
    supportEmail: '',
    address: '',
    version: 0,
  });

  // US23-API03/04 Payment & Shipping
  const [paymentShipping, setPaymentShipping] = useState({
    codEnabled: true,
    bankTransferEnabled: true,
    bankName: '',
    bankAccountNumber: '',
    bankAccountName: '',
    codMaxOrderAmount: 0,
    transferTimeoutHours: 24,
    fixedShippingFee: 0,
    freeShippingFrom: 0,
    version: 0,
  });

  // US23-API05/06 Loyalty
  const [loyalty, setLoyalty] = useState({
    minimumOrderAmount: 0,
    amountPerPoint: 10000,
    pointValue: 1000,
    maxRedeemPercent: 50,
    expirationMonths: 12,
    version: 0,
  });

  // US23-API15..18 Moderation Terms
  const [terms, setTerms] = useState([]);
  const [newTerm, setNewTerm] = useState('');
  const [termsPage, setTermsPage] = useState(0);

  // US23-API12..14 Administrators
  const [admins, setAdmins] = useState([]);
  const [adminsPage, setAdminsPage] = useState(0);
  const [adminModal, setAdminModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ fullName: '', email: '', phone: '', temporaryPassword: '' });

  const termsPageData = useMemo(
    () => paginateItems(terms, termsPage, DEFAULT_PAGE_SIZE),
    [terms, termsPage],
  );

  const adminsPageData = useMemo(
    () => paginateItems(admins, adminsPage, DEFAULT_PAGE_SIZE),
    [admins, adminsPage],
  );

  const tabs = [
    { value: 'store', label: 'Thông tin Cửa hàng', icon: Store },
    { value: 'payment', label: 'Thanh toán & Vận chuyển', icon: CreditCard },
    { value: 'loyalty', label: 'Quy tắc Điểm thưởng', icon: Coins },
    { value: 'moderation', label: 'Từ khóa Kiểm duyệt', icon: ShieldAlert },
    { value: 'admins', label: 'Tài khoản Quản trị', icon: ShieldCheck },
  ];

  const handleAddTerm = (e) => {
    e.preventDefault();
    if (!newTerm.trim()) return;
    setTerms([{ id: Date.now(), term: newTerm.trim(), isActive: true, createdAt: new Date().toISOString() }, ...terms]);
    setNewTerm('');
    setTermsPage(0);
  };

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    setAdmins([
      {
        id: Date.now(),
        fullName: newAdmin.fullName.trim(),
        email: newAdmin.email.trim(),
        phone: newAdmin.phone.trim(),
        role: 'ADMIN',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      },
      ...admins,
    ]);
    setAdminModal(false);
    setAdminsPage(0);
    setNewAdmin({ fullName: '', email: '', phone: '', temporaryPassword: '' });
  };

  const termColumns = [
    {
      key: 'id',
      title: 'ID',
      width: '90px',
      render: (t) => <span style={{ color: '#64748b' }}>#{t.id}</span>,
    },
    {
      key: 'term',
      title: 'Từ khóa',
      render: (t) => <strong style={{ color: '#0f172a' }}>{t.term}</strong>,
    },
    {
      key: 'isActive',
      title: 'Trạng thái',
      width: '140px',
      align: 'center',
      render: (t) => (
        <CrudStatusBadge tone={t.isActive ? 'success' : 'danger'}>
          {t.isActive ? 'Đang bật' : 'Đã tắt'}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '110px',
      align: 'center',
      render: (t) => (
        <CrudActions>
          <CrudActionButton
            preset="delete"
            title="Xóa từ khóa"
            onClick={() => setTerms(terms.filter((item) => item.id !== t.id))}
          />
        </CrudActions>
      ),
    },
  ];

  const adminColumns = [
    {
      key: 'id',
      title: 'ID',
      width: '90px',
      render: (a) => <span style={{ color: '#64748b' }}>#{a.id}</span>,
    },
    {
      key: 'fullName',
      title: 'Họ tên',
      render: (a) => <strong style={{ color: '#0f172a' }}>{a.fullName}</strong>,
    },
    { key: 'email', title: 'Email' },
    { key: 'phone', title: 'SĐT', width: '130px' },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '135px',
      align: 'center',
      render: (a) => (
        <CrudStatusBadge tone={a.status === 'ACTIVE' ? 'success' : 'danger'}>
          {a.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '100px',
      align: 'center',
      render: (a) => (
        <CrudActions>
          <CrudActionButton
            preset={a.status === 'ACTIVE' ? 'lock' : 'unlock'}
            title={a.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
            onClick={() =>
              setAdmins(
                admins.map((item) =>
                  item.id === a.id
                    ? { ...item, status: item.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' }
                    : item,
                ),
              )
            }
          />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title="Cấu hình hệ thống & Quản trị"
      description="Thiết lập cửa hàng, phương thức thanh toán, chính sách điểm thưởng và tài khoản quản trị."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={(tabId) => {
        setActiveTab(tabId);
        setNotice('');
      }}
      notice={notice}
    >
      {/* 1. CẤU HÌNH CỬA HÀNG */}
      {activeTab === 'store' && (
        <div className="crud-card" style={{ padding: 24 }}>
          <form onSubmit={(e) => { e.preventDefault(); setNotice('Đã ghi nhận cấu hình cửa hàng.'); }} style={{ maxWidth: 640, display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>Cấu hình Cửa hàng</h2>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
              Tên cửa hàng *
              <input type="text" required value={store.storeName} onChange={(e) => setStore({ ...store, storeName: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
              Đường dẫn Logo
              <input type="text" value={store.logoUrl} onChange={(e) => setStore({ ...store, logoUrl: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Đường dây nóng *
                <input type="text" required value={store.supportPhone} onChange={(e) => setStore({ ...store, supportPhone: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Email hỗ trợ *
                <input type="email" required value={store.supportEmail} onChange={(e) => setStore({ ...store, supportEmail: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
              Địa chỉ cửa hàng *
              <input type="text" required value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
            </label>
            <div>
              <button type="submit" className="crud-btn primary">
                <Save size={15} /> Lưu cấu hình cửa hàng
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. THANH TOÁN & VẬN CHUYỂN */}
      {activeTab === 'payment' && (
        <div className="crud-card" style={{ padding: 24 }}>
          <form onSubmit={(e) => { e.preventDefault(); setNotice('Đã ghi nhận cấu hình thanh toán & vận chuyển.'); }} style={{ maxWidth: 680, display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>Thanh toán & Phí vận chuyển</h2>
            <div style={{ display: 'flex', gap: 20 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={paymentShipping.codEnabled} onChange={(e) => setPaymentShipping({ ...paymentShipping, codEnabled: e.target.checked })} />
                Bật thanh toán khi nhận hàng (COD)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                <input type="checkbox" checked={paymentShipping.bankTransferEnabled} onChange={(e) => setPaymentShipping({ ...paymentShipping, bankTransferEnabled: e.target.checked })} />
                Bật chuyển khoản ngân hàng
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Tên ngân hàng
                <input type="text" value={paymentShipping.bankName} onChange={(e) => setPaymentShipping({ ...paymentShipping, bankName: e.target.value })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Số tài khoản
                <input type="text" value={paymentShipping.bankAccountNumber} onChange={(e) => setPaymentShipping({ ...paymentShipping, bankAccountNumber: e.target.value })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Chủ tài khoản
                <input type="text" value={paymentShipping.bankAccountName} onChange={(e) => setPaymentShipping({ ...paymentShipping, bankAccountName: e.target.value })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Giới hạn COD tối đa (VNĐ)
                <input type="number" min="0" value={paymentShipping.codMaxOrderAmount} onChange={(e) => setPaymentShipping({ ...paymentShipping, codMaxOrderAmount: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Thời hạn chuyển khoản (giờ)
                <input type="number" min="1" value={paymentShipping.transferTimeoutHours} onChange={(e) => setPaymentShipping({ ...paymentShipping, transferTimeoutHours: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Phí vận chuyển cố định (VNĐ) *
                <input type="number" min="0" required value={paymentShipping.fixedShippingFee} onChange={(e) => setPaymentShipping({ ...paymentShipping, fixedShippingFee: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Miễn phí vận chuyển từ (VNĐ)
                <input type="number" min="0" value={paymentShipping.freeShippingFrom} onChange={(e) => setPaymentShipping({ ...paymentShipping, freeShippingFrom: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
            </div>
            <div>
              <button type="submit" className="crud-btn primary">
                <Save size={15} /> Lưu cấu hình Thanh toán & Vận chuyển
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. QUY TẮC ĐIỂM THƯỞNG */}
      {activeTab === 'loyalty' && (
        <div className="crud-card" style={{ padding: 24 }}>
          <form onSubmit={(e) => { e.preventDefault(); setNotice('Đã ghi nhận cấu hình điểm thưởng.'); }} style={{ maxWidth: 600, display: 'grid', gap: 14 }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>Quy tắc Tích & Đổi điểm</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Giá trị đơn tối thiểu (VNĐ) *
                <input type="number" min="0" required value={loyalty.minimumOrderAmount} onChange={(e) => setLoyalty({ ...loyalty, minimumOrderAmount: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Số tiền để nhận 1 điểm (VNĐ) *
                <input type="number" min="1" required value={loyalty.amountPerPoint} onChange={(e) => setLoyalty({ ...loyalty, amountPerPoint: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Giá trị quy đổi 1 điểm (VNĐ) *
                <input type="number" min="1" required value={loyalty.pointValue} onChange={(e) => setLoyalty({ ...loyalty, pointValue: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Tỷ lệ giảm tối đa bằng điểm (% 0–100) *
                <input type="number" min="0" max="100" required value={loyalty.maxRedeemPercent} onChange={(e) => setLoyalty({ ...loyalty, maxRedeemPercent: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                Số tháng hết hạn điểm
                <input type="number" min="1" value={loyalty.expirationMonths} onChange={(e) => setLoyalty({ ...loyalty, expirationMonths: Number(e.target.value) })} style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 7 }} />
              </label>
            </div>
            <div>
              <button type="submit" className="crud-btn primary">
                <Save size={15} /> Lưu cấu hình điểm thưởng
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. BỘ TỪ KHÓA KIỂM DUYỆT */}
      {activeTab === 'moderation' && (
        <div>
          <form onSubmit={handleAddTerm} className="crud-toolbar">
            <input
              type="text"
              required
              placeholder="Nhập từ hoặc cụm từ cấm..."
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              style={{ flex: 1, minWidth: 220, height: 38, padding: '0 12px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: '0.85rem' }}
            />
            <button type="submit" className="crud-btn primary">
              <Plus size={15} /> Thêm từ khóa
            </button>
          </form>

          <CrudTable
            columns={termColumns}
            rows={termsPageData.content}
            emptyText="Chưa có từ khóa kiểm duyệt nào."
            pagination={termsPageData}
            onPageChange={setTermsPage}
            itemLabel="từ khóa"
          />
        </div>
      )}

      {/* 5. QUẢN TRỊ VIÊN HỆ THỐNG */}
      {activeTab === 'admins' && (
        <div>
          <div className="crud-toolbar" style={{ justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
              Quản trị viên Hệ thống
            </h2>
            <button type="button" onClick={() => setAdminModal(true)} className="crud-btn primary">
              <Plus size={15} /> Tạo tài khoản quản trị
            </button>
          </div>

          <CrudTable
            columns={adminColumns}
            rows={adminsPageData.content}
            emptyText="Chưa có dữ liệu quản trị viên."
            pagination={adminsPageData}
            onPageChange={setAdminsPage}
            itemLabel="quản trị viên"
          />
        </div>
      )}

      {/* Tạo tài khoản quản trị viên */}
      <CrudModal
        open={adminModal}
        onClose={() => setAdminModal(false)}
        title="Tạo tài khoản quản trị viên"
        size="sm"
        onSubmit={handleCreateAdmin}
        submitLabel="Tạo tài khoản"
        cancelLabel="Hủy"
      >
        <label>
          Họ và tên *
          <input type="text" required minLength={2} maxLength={100} placeholder="Nhập họ và tên..." value={newAdmin.fullName} onChange={(e) => setNewAdmin({ ...newAdmin, fullName: e.target.value })} />
        </label>
        <label>
          Email *
          <input type="email" required placeholder="admin@booknest.com" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
        </label>
        <label>
          Số điện thoại (10 chữ số) *
          <input type="tel" required pattern="0[0-9]{9}" placeholder="0901234567" value={newAdmin.phone} onChange={(e) => setNewAdmin({ ...newAdmin, phone: e.target.value })} />
        </label>
        <label>
          Mật khẩu tạm (tối thiểu 8 ký tự, gồm chữ & số) *
          <input type="password" required minLength={8} placeholder="••••••••" value={newAdmin.temporaryPassword} onChange={(e) => setNewAdmin({ ...newAdmin, temporaryPassword: e.target.value })} />
        </label>
      </CrudModal>
    </CrudPage>
  );
}
