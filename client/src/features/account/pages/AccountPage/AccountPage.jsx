import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  ShoppingBag,
  Coins,
  Mail,
  Lock,
  Plus,
  Edit2,
  Trash2,
  Link2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { resolveMediaUrl } from '../../../../shared/api/http';
import * as profileApi from '../../api/profile';
import * as orderApi from '../../../orders/api/orders';

const EMPTY_PROFILE = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  avatarUrl: '',
};

const EMPTY_ADDRESS = {
  recipientName: '',
  phone: '',
  provinceCode: '',
  districtCode: '',
  wardCode: '',
  addressLine: '',
  isDefault: false,
};

const EMPTY_PASSWORD = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export default function AccountPage({ defaultTab = 'profile' }) {
  const { token, currentUser, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [notice, setNotice] = useState(null);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  // Hồ sơ cá nhân
  const [profile, setProfile] = useState(() => ({
    ...EMPTY_PROFILE,
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
  }));
  const [loadingProfile, setLoadingProfile] = useState(() => Boolean(token));
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Sổ địa chỉ
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(() => Boolean(token));
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  // Đổi mật khẩu
  const [pwdForm, setPwdForm] = useState(EMPTY_PASSWORD);
  const [changingPassword, setChangingPassword] = useState(false);

  // Đơn hàng / Điểm thưởng / Email (inbox)
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [orders, setOrders] = useState([]);
  const [orderPage, setOrderPage] = useState(0);
  const [orderTotalPages, setOrderTotalPages] = useState(1);
  const [orderTotalElements, setOrderTotalElements] = useState(0);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [linkOrderCode, setLinkOrderCode] = useState('');
  const [linkPhone, setLinkPhone] = useState('');
  const loyalty = { balance: 0, totalEarned: 0, totalRedeemed: 0 };
  const loyaltyTransactions = [];
  const vouchers = [];

  const [emailPageData, setEmailPageData] = useState({ content: [], page: 0, totalPages: 1, totalElements: 0 });
  const [emailPage, setEmailPage] = useState(0);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [unreadEmailCount, setUnreadEmailCount] = useState(0);
  const [selectedEmail, setSelectedEmail] = useState(null);

  const showNotice = useCallback((type, text) => {
    setNotice({ type, text });
  }, []);

  const handleApiError = useCallback(async (err) => {
    if (err?.status === 401) {
      await logout();
      navigate('/login', { replace: true });
      return;
    }
    showNotice('error', err?.message || 'Thao tác không thành công.');
  }, [logout, navigate, showNotice]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([
      profileApi.getMyProfile(token),
      profileApi.getMyAddresses(token),
    ])
      .then(([profileData, addressList]) => {
        if (!active) return;
        setProfile({
          fullName: profileData.fullName || '',
          email: profileData.email || '',
          phone: profileData.phone || '',
          gender: profileData.gender || '',
          dateOfBirth: profileData.dateOfBirth || '',
          avatarUrl: profileData.avatarUrl || '',
        });
        setAddresses(Array.isArray(addressList) ? addressList : []);
      })
      .catch((err) => {
        if (active) handleApiError(err);
      })
      .finally(() => {
        if (!active) return;
        setLoadingProfile(false);
        setLoadingAddresses(false);
      });
    return () => { active = false; };
  }, [token, handleApiError]);

  const reloadOrders = useCallback(async (pageNum = orderPage) => {
    if (!token) return;
    setLoadingOrders(true);
    try {
      const res = await orderApi.getMyOrders(token, { page: pageNum, size: 10 });
      setOrders(res?.content ?? []);
      setOrderTotalPages(Math.max(1, res?.totalPages ?? 1));
      setOrderTotalElements(res?.totalElements ?? 0);
    } catch (err) {
      await handleApiError(err);
    } finally {
      setLoadingOrders(false);
    }
  }, [token, orderPage, handleApiError]);

  useEffect(() => {
    if (activeTab === 'orders') {
      reloadOrders(orderPage);
    }
  }, [activeTab, orderPage, reloadOrders]);

  const handleLookupOrderShortcut = async () => {
    const code = linkOrderCode.trim();
    const contact = linkPhone.trim();
    if (!code || !contact) {
      showNotice('error', 'Vui lòng nhập đủ Mã đơn hàng và SĐT/Email để tra cứu.');
      return;
    }
    try {
      await orderApi.lookupOrderPublic(code, contact);
      navigate(`/orders/${encodeURIComponent(code)}/tracking`);
    } catch (err) {
      showNotice('error', err?.message || 'Không tìm thấy đơn hàng khớp với thông tin đã nhập.');
    }
  };

  const reloadEmails = useCallback(async (pageNum = emailPage) => {
    if (!token) return;
    setLoadingEmails(true);
    try {
      const [inboxRes, unreadRes] = await Promise.all([
        profileApi.getMyEmails(token, { page: pageNum, size: 10 }),
        profileApi.getUnreadEmailCount(token).catch(() => ({ unreadCount: 0 })),
      ]);
      setEmailPageData({
        content: inboxRes?.content ?? [],
        page: inboxRes?.page ?? 0,
        totalPages: Math.max(1, inboxRes?.totalPages ?? 1),
        totalElements: inboxRes?.totalElements ?? 0,
      });
      setUnreadEmailCount(unreadRes?.unreadCount ?? 0);
    } catch (err) {
      await handleApiError(err);
    } finally {
      setLoadingEmails(false);
    }
  }, [token, emailPage, handleApiError]);

  useEffect(() => {
    if (!token) return;
    profileApi.getUnreadEmailCount(token)
      .then((res) => setUnreadEmailCount(res?.unreadCount ?? 0))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    if (activeTab === 'notifications') {
      reloadEmails(emailPage);
    }
  }, [activeTab, emailPage, reloadEmails]);

  const handleOpenEmail = async (msg) => {
    setSelectedEmail(msg);
    if (!msg.read) {
      try {
        const updated = await profileApi.markEmailRead(token, msg.id);
        setSelectedEmail(updated);
        setEmailPageData((prev) => ({
          ...prev,
          content: prev.content.map((e) => (e.id === msg.id ? { ...e, read: true, readAt: updated.readAt } : e)),
        }));
        setUnreadEmailCount((c) => Math.max(0, c - 1));
      } catch {
        // Bỏ qua lỗi đánh dấu đã đọc
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await profileApi.markAllEmailsRead(token);
      setEmailPageData((prev) => ({
        ...prev,
        content: prev.content.map((e) => ({ ...e, read: true })),
      }));
      setUnreadEmailCount(0);
      showNotice('success', 'Đã đánh dấu đã đọc tất cả thông báo email.');
    } catch (err) {
      await handleApiError(err);
    }
  };

  const reloadAddresses = async () => {
    setLoadingAddresses(true);
    try {
      const list = await profileApi.getMyAddresses(token);
      setAddresses(Array.isArray(list) ? list : []);
    } catch (err) {
      await handleApiError(err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile || !token) return;
    const trimmedName = profile.fullName.trim();
    const trimmedPhone = profile.phone.trim();
    if (trimmedName.length < 2) {
      showNotice('error', 'Họ và tên phải có ít nhất 2 ký tự.');
      return;
    }

    setSavingProfile(true);
    setNotice(null);
    try {
      const updated = await profileApi.updateMyProfile(token, {
        fullName: trimmedName,
        phone: trimmedPhone || null,
        gender: profile.gender || null,
        dateOfBirth: profile.dateOfBirth || null,
      });
      setProfile({
        fullName: updated.fullName || '',
        email: updated.email || '',
        phone: updated.phone || '',
        gender: updated.gender || '',
        dateOfBirth: updated.dateOfBirth || '',
        avatarUrl: updated.avatarUrl || '',
      });
      await refreshUser();
      showNotice('success', 'Đã cập nhật thông tin cá nhân.');
    } catch (err) {
      await handleApiError(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadAvatar = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploadingAvatar || !token) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showNotice('error', 'Chỉ hỗ trợ ảnh định dạng JPG hoặc PNG.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showNotice('error', 'Dung lượng ảnh đại diện tối đa là 2MB.');
      return;
    }

    setUploadingAvatar(true);
    setNotice(null);
    try {
      const res = await profileApi.uploadMyAvatar(token, file);
      setProfile((prev) => ({ ...prev, avatarUrl: res.avatarUrl || prev.avatarUrl }));
      showNotice('success', 'Đã cập nhật ảnh đại diện.');
    } catch (err) {
      await handleApiError(err);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const openCreateAddress = () => {
    setEditingAddress(null);
    setAddrForm(EMPTY_ADDRESS);
    setAddrModalOpen(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddress(addr);
    setAddrForm({
      recipientName: addr.recipientName || '',
      phone: addr.phone || '',
      provinceCode: addr.provinceCode || '',
      districtCode: addr.districtCode || '',
      wardCode: addr.wardCode || '',
      addressLine: addr.addressLine || '',
      isDefault: Boolean(addr.isDefault),
    });
    setAddrModalOpen(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (savingAddress || !token) return;

    setSavingAddress(true);
    setNotice(null);
    try {
      const payload = {
        recipientName: addrForm.recipientName.trim(),
        phone: addrForm.phone.trim(),
        provinceCode: addrForm.provinceCode.trim(),
        districtCode: addrForm.districtCode.trim(),
        wardCode: addrForm.wardCode.trim(),
        addressLine: addrForm.addressLine.trim(),
        isDefault: Boolean(addrForm.isDefault),
      };
      if (editingAddress) {
        await profileApi.updateAddress(token, editingAddress.id, payload);
        showNotice('success', 'Đã cập nhật địa chỉ.');
      } else {
        await profileApi.createAddress(token, payload);
        showNotice('success', 'Đã thêm địa chỉ mới.');
      }
      setAddrModalOpen(false);
      setEditingAddress(null);
      setAddrForm(EMPTY_ADDRESS);
      await reloadAddresses();
    } catch (err) {
      await handleApiError(err);
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!token) return;
    setNotice(null);
    try {
      await profileApi.deleteAddress(token, addressId);
      showNotice('success', 'Đã xóa địa chỉ.');
      await reloadAddresses();
    } catch (err) {
      await handleApiError(err);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (changingPassword || !token) return;

    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      showNotice('error', 'Mật khẩu xác nhận chưa khớp.');
      return;
    }
    if (
      pwdForm.newPassword.length < 8
      || !/\p{L}/u.test(pwdForm.newPassword)
      || !/[0-9]/.test(pwdForm.newPassword)
      || new TextEncoder().encode(pwdForm.newPassword).length > 72
    ) {
      showNotice('error', 'Mật khẩu mới cần ít nhất 8 ký tự, gồm chữ và số, tối đa 72 byte.');
      return;
    }
    if (pwdForm.newPassword === pwdForm.currentPassword) {
      showNotice('error', 'Mật khẩu mới không được trùng mật khẩu hiện tại.');
      return;
    }

    setChangingPassword(true);
    setNotice(null);
    try {
      await profileApi.changeMyPassword(token, pwdForm);
      setPwdForm(EMPTY_PASSWORD);
      await logout();
      navigate('/login', { replace: true, state: { passwordChanged: true } });
    } catch (err) {
      await handleApiError(err);
    } finally {
      setChangingPassword(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Hồ sơ cá nhân', icon: User },
    { id: 'addresses', label: 'Sổ địa chỉ', icon: MapPin },
    { id: 'password', label: 'Đổi mật khẩu', icon: Lock },
    { id: 'orders', label: 'Đơn hàng & Liên kết', icon: ShoppingBag },
    { id: 'loyalty', label: 'Điểm thưởng & Ưu đãi', icon: Coins },
    { id: 'notifications', label: 'Thông báo Email', icon: Mail },
  ];

  const avatarSrc = resolveMediaUrl(profile.avatarUrl);

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48 }}>
      <h1 className="section-title" style={{ marginBottom: 4 }}>Tài khoản Khách hàng</h1>
      <p className="section-subtitle" style={{ marginBottom: 20 }}>
        Quản lý thông tin cá nhân, sổ địa chỉ và bảo mật tài khoản.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 24, alignItems: 'start' }}>
        <aside style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 10, display: 'grid', gap: 4 }}>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => { setActiveTab(tab.id); setNotice(null); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 8,
                  fontSize: '0.875rem',
                  fontWeight: active ? 700 : 500,
                  background: active ? 'var(--primary)' : 'transparent',
                  color: active ? '#fff' : 'var(--text-main)',
                  textAlign: 'left',
                }}
              >
                <Icon size={16} />
                <span style={{ flex: 1 }}>{tab.label}</span>
                {tab.id === 'notifications' && unreadEmailCount > 0 && (
                  <span style={{ background: active ? '#fff' : '#dc2626', color: active ? 'var(--primary)' : '#fff', borderRadius: 999, padding: '1px 7px', fontSize: '0.7rem', fontWeight: 700 }}>
                    {unreadEmailCount}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <section style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24 }}>
          {notice && (
            <div
              role={notice.type === 'error' ? 'alert' : 'status'}
              style={{
                padding: '10px 14px',
                background: notice.type === 'error' ? '#fef2f2' : '#f0fdf4',
                border: `1px solid ${notice.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
                color: notice.type === 'error' ? '#b91c1c' : '#166534',
                borderRadius: 8,
                marginBottom: 16,
                fontSize: '0.8125rem',
              }}
            >
              {notice.text}
            </div>
          )}

          {/* TAB 1: HỒ SƠ CÁ NHÂN */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 16 }}>Thông tin cá nhân</h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid #f1f5f9' }}>
                <div style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {avatarSrc ? (
                    <img src={avatarSrc} alt="Ảnh đại diện" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={28} color="#94a3b8" />
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
                    Ảnh đại diện (JPG/PNG, tối đa 2MB)
                  </label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    disabled={uploadingAvatar || loadingProfile}
                    onChange={handleUploadAvatar}
                    style={{ fontSize: '0.8125rem' }}
                  />
                  {uploadingAvatar && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>Đang tải ảnh lên...</p>
                  )}
                </div>
              </div>

              {loadingProfile ? (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Đang tải thông tin cá nhân...</p>
              ) : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Họ và tên *</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.875rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Email</label>
                      <input
                        type="email"
                        disabled
                        value={profile.email}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #e2e8f0', background: '#f8fafc', borderRadius: 6, fontSize: '0.875rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Số điện thoại (10 số)</label>
                      <input
                        type="tel"
                        pattern="0[0-9]{9}"
                        placeholder="VD: 0912345678"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.875rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Giới tính</label>
                      <select
                        value={profile.gender}
                        onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.875rem' }}
                      >
                        <option value="">Chưa chọn</option>
                        <option value="MALE">Nam</option>
                        <option value="FEMALE">Nữ</option>
                        <option value="OTHER">Khác</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Ngày sinh</label>
                      <input
                        type="date"
                        max={today}
                        value={profile.dateOfBirth}
                        onChange={(e) => setProfile({ ...profile, dateOfBirth: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.875rem' }}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={savingProfile} className="btn-primary">
                    {savingProfile ? 'Đang lưu...' : 'Lưu thông tin cá nhân'}
                  </button>
                </>
              )}
            </form>
          )}

          {/* TAB 2: SỔ ĐỊA CHỈ */}
          {activeTab === 'addresses' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Sổ địa chỉ nhận hàng</h2>
                <button type="button" onClick={openCreateAddress} className="btn-primary">
                  <Plus size={15} /> Thêm địa chỉ mới
                </button>
              </div>
              {loadingAddresses ? (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', padding: '24px 0', textAlign: 'center' }}>
                  Đang tải sổ địa chỉ...
                </p>
              ) : addresses.length === 0 ? (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', padding: '24px 0', textAlign: 'center' }}>
                  Chưa có địa chỉ nào được lưu.
                </p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                        padding: 14,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {addr.recipientName} · {addr.phone}
                          {addr.isDefault && (
                            <span style={{ marginLeft: 8, fontSize: '0.6875rem', background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: 4 }}>
                              Mặc định
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.8125rem', color: '#475569', marginTop: 4 }}>
                          {addr.addressLine} ({addr.wardCode} - {addr.districtCode} - {addr.provinceCode})
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => openEditAddress(addr)}
                          className="btn-outline"
                          style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                        >
                          <Edit2 size={14} /> Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Xóa địa chỉ"
                          style={{ color: '#dc2626', padding: 6 }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ĐỔI MẬT KHẨU */}
          {activeTab === 'password' && (
            <form style={{ maxWidth: 420 }} onSubmit={handleChangePassword}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 6 }}>Đổi mật khẩu</h2>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                Sau khi đổi mật khẩu thành công, bạn sẽ cần đăng nhập lại.
              </p>
              <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Mật khẩu hiện tại *</label>
                  <input
                    type="password"
                    required
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6 }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Mật khẩu mới *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6 }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, marginBottom: 4 }}>Nhập lại mật khẩu mới *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={72}
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6 }}
                  />
                </div>
              </div>
              <button type="submit" disabled={changingPassword} className="btn-primary">
                {changingPassword ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </button>
            </form>
          )}

          {/* TAB 4: ĐƠN HÀNG */}
          {activeTab === 'orders' && (() => {
            const ORDER_STATUS_VI = {
              PENDING: 'Chờ xác nhận',
              PAID: 'Đã thanh toán',
              CONFIRMED: 'Đã xác nhận',
              SHIPPING: 'Đang giao hàng',
              DELIVERED: 'Đã giao hàng',
              CANCELLED: 'Đã hủy',
            };
            const visibleOrders = orderStatusFilter === 'ALL'
              ? orders
              : orders.filter((o) => o.status === orderStatusFilter);
            return (
              <div style={{ display: 'grid', gap: 20 }}>
                <div style={{ padding: 16, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Link2 size={16} color="var(--primary)" /> Tra cứu nhanh đơn hàng đã đặt (kể cả đơn vãng lai)
                  </h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                    <input
                      type="text"
                      placeholder="Mã đơn hàng (VD: ORD-...)"
                      value={linkOrderCode}
                      onChange={(e) => setLinkOrderCode(e.target.value)}
                      style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
                    />
                    <input
                      type="text"
                      placeholder="SĐT hoặc Email đặt hàng"
                      value={linkPhone}
                      onChange={(e) => setLinkPhone(e.target.value)}
                      style={{ padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
                    />
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleLookupOrderShortcut}
                    >
                      Tra cứu đơn
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => reloadOrders(orderPage)}
                    >
                      <RefreshCw size={14} /> Làm mới
                    </button>
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Đơn hàng của tôi ({orderTotalElements})</h2>
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      style={{ padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem' }}
                    >
                      <option value="ALL">Tất cả trạng thái</option>
                      <option value="PENDING">Chờ xác nhận</option>
                      <option value="PAID">Đã thanh toán</option>
                      <option value="CONFIRMED">Đã xác nhận</option>
                      <option value="SHIPPING">Đang giao</option>
                      <option value="DELIVERED">Đã giao</option>
                      <option value="CANCELLED">Đã hủy</option>
                    </select>
                  </div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                        <th style={{ padding: '10px 12px' }}>Mã đơn</th>
                        <th style={{ padding: '10px 12px' }}>Ngày đặt</th>
                        <th style={{ padding: '10px 12px' }}>Tổng tiền</th>
                        <th style={{ padding: '10px 12px' }}>Trạng thái</th>
                        <th style={{ padding: '10px 12px' }}>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loadingOrders ? (
                        <tr><td colSpan="5" style={{ padding: 28, textAlign: 'center', color: '#64748b' }}>Đang tải đơn hàng...</td></tr>
                      ) : visibleOrders.length === 0 ? (
                        <tr><td colSpan="5" style={{ padding: 28, textAlign: 'center', color: '#94a3b8' }}>Chưa có đơn hàng nào.</td></tr>
                      ) : (
                        visibleOrders.map((o) => (
                          <tr key={o.id || o.orderCode} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 12px', fontWeight: 700 }}><code>{o.orderCode}</code></td>
                            <td style={{ padding: '10px 12px' }}>{new Date(o.createdAt).toLocaleString('vi-VN')}</td>
                            <td style={{ padding: '10px 12px', fontWeight: 700 }}>{Number(o.totalAmount || 0).toLocaleString('vi-VN')}₫</td>
                            <td style={{ padding: '10px 12px', fontWeight: 600 }}>{ORDER_STATUS_VI[o.status] || o.status}</td>
                            <td style={{ padding: '10px 12px' }}>
                              <Link to={`/orders/${o.orderCode}/tracking`} style={{ color: 'var(--primary)', fontWeight: 700 }}>
                                Theo dõi
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: '0.8125rem' }}>
                    <span style={{ color: '#64748b' }}>Trang {orderPage + 1} / {orderTotalPages}</span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn-outline" disabled={orderPage <= 0} onClick={() => setOrderPage((p) => p - 1)}>
                        Trước
                      </button>
                      <button type="button" className="btn-outline" disabled={orderPage + 1 >= orderTotalPages} onClick={() => setOrderPage((p) => p + 1)}>
                        Sau
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 5: ĐIỂM THƯỞNG */}
          {activeTab === 'loyalty' && (
            <div style={{ display: 'grid', gap: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Điểm khả dụng</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary)' }}>{loyalty.balance}</div>
                </div>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tổng điểm đã tích</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#059669' }}>{loyalty.totalEarned}</div>
                </div>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tổng điểm đã dùng</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#d97706' }}>{loyalty.totalRedeemed}</div>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>Lịch sử giao dịch điểm</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                      <th style={{ padding: '10px 12px' }}>Mã đơn</th>
                      <th style={{ padding: '10px 12px' }}>Loại giao dịch</th>
                      <th style={{ padding: '10px 12px' }}>Điểm</th>
                      <th style={{ padding: '10px 12px' }}>Số dư sau</th>
                      <th style={{ padding: '10px 12px' }}>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loyaltyTransactions.length === 0 && (
                      <tr><td colSpan="5" style={{ padding: 24, textAlign: 'center', color: '#94a3b8' }}>Chưa có giao dịch điểm thưởng.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>Mã giảm giá khả dụng</h3>
                {vouchers.length === 0 && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Chưa có mã giảm giá khả dụng.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: HÒM THƯ THÔNG BÁO EMAIL */}
          {activeTab === 'notifications' && (() => {
            const EVENT_LABELS = {
              ACCOUNT_CREATED: { label: 'Tạo tài khoản', bg: '#dcfce7', color: '#166534' },
              ORDER_CREATED: { label: 'Đặt hàng mới', bg: '#dbeafe', color: '#1e40af' },
              ORDER_PAID: { label: 'Đã thanh toán', bg: '#d1fae5', color: '#047857' },
              ORDER_CONFIRMED: { label: 'Đã xác nhận', bg: '#e0e7ff', color: '#3730a3' },
              ORDER_SHIPPING: { label: 'Đang giao hàng', bg: '#ede9fe', color: '#6d28d9' },
              ORDER_DELIVERED: { label: 'Đã giao hàng', bg: '#dcfce7', color: '#15803d' },
              ORDER_CANCELLED: { label: 'Hủy đơn hàng', bg: '#fee2e2', color: '#b91c1c' },
            };
            const DELIVERY_LABELS = {
              SENT: { label: 'Đã gửi mail', color: '#15803d' },
              PENDING: { label: 'Đang gửi...', color: '#b45309' },
              FAILED: { label: 'Gửi mail lỗi', color: '#dc2626' },
              SKIPPED: { label: 'Lưu hòm thư', color: '#64748b' },
            };
            return (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                  <div>
                    <h2 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: 2 }}>Hòm thư thông báo Email</h2>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      Lịch sử email tạo tài khoản, xác nhận đơn hàng và cập nhật trạng thái đơn ({unreadEmailCount} chưa đọc).
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {unreadEmailCount > 0 && (
                      <button type="button" onClick={handleMarkAllRead} className="btn-outline" style={{ fontSize: '0.8125rem', padding: '6px 12px' }}>
                        Đọc tất cả
                      </button>
                    )}
                    <button type="button" onClick={() => reloadEmails(emailPage)} className="btn-outline" style={{ fontSize: '0.8125rem', padding: '6px 12px' }}>
                      <RefreshCw size={14} /> Làm mới
                    </button>
                  </div>
                </div>

                {loadingEmails ? (
                  <p style={{ padding: 28, textAlign: 'center', color: '#64748b', fontSize: '0.875rem' }}>Đang tải hòm thư...</p>
                ) : emailPageData.content.length === 0 ? (
                  <p style={{ padding: 28, textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>Chưa có thông báo email nào.</p>
                ) : (
                  <div style={{ border: '1px solid #e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
                    {emailPageData.content.map((msg, idx) => {
                      const ev = EVENT_LABELS[msg.eventType] || { label: msg.eventType, bg: '#f1f5f9', color: '#475569' };
                      const dl = DELIVERY_LABELS[msg.deliveryStatus] || { label: msg.deliveryStatus, color: '#64748b' };
                      return (
                        <div
                          key={msg.id}
                          onClick={() => handleOpenEmail(msg)}
                          style={{
                            padding: '12px 14px',
                            borderTop: idx === 0 ? 'none' : '1px solid #e2e8f0',
                            background: msg.read ? '#fff' : '#f8fafc',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 12,
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                              {!msg.read && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', flexShrink: 0 }} />}
                              <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700, background: ev.bg, color: ev.color }}>
                                {ev.label}
                              </span>
                              <span style={{ fontWeight: msg.read ? 600 : 800, fontSize: '0.875rem', color: '#0f172a' }}>
                                {msg.subject}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                              <span>Tới: {msg.recipientEmail}</span>
                              {msg.orderCode && <span>Mã đơn: <strong>{msg.orderCode}</strong></span>}
                              <span style={{ color: dl.color, fontWeight: 600 }}>• {dl.label}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: 'right', flexShrink: 0, fontSize: '0.75rem', color: '#64748b' }}>
                            <div>{new Date(msg.createdAt).toLocaleString('vi-VN')}</div>
                            <span style={{ color: 'var(--primary)', fontWeight: 700 }}>Xem thư</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: '0.8125rem' }}>
                  <span style={{ color: '#64748b' }}>
                    Trang {emailPageData.page + 1} / {emailPageData.totalPages} · {emailPageData.totalElements} thư
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn-outline" disabled={emailPage <= 0} onClick={() => setEmailPage((p) => p - 1)}>
                      Trước
                    </button>
                    <button type="button" className="btn-outline" disabled={emailPageData.page + 1 >= emailPageData.totalPages} onClick={() => setEmailPage((p) => p + 1)}>
                      Sau
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      </div>

      {/* Modal Xem chi tiết Email */}
      {selectedEmail && (
        <div
          onClick={() => setSelectedEmail(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#fff', borderRadius: 12, padding: 24, maxWidth: 680, width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 12, borderBottom: '1px solid #e2e8f0', paddingBottom: 12, marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: '1.0625rem', fontWeight: 800, marginBottom: 4 }}>{selectedEmail.subject}</h3>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Người nhận: <strong>{selectedEmail.recipientEmail}</strong> · {new Date(selectedEmail.createdAt).toLocaleString('vi-VN')}
                </div>
              </div>
              <button type="button" onClick={() => setSelectedEmail(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>×</button>
            </div>

            <div
              style={{ marginBottom: 16 }}
              dangerouslySetInnerHTML={{ __html: selectedEmail.contentHtml }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {selectedEmail.orderCode ? (
                <Link to={`/orders/${selectedEmail.orderCode}/tracking`} className="btn-primary">
                  Theo dõi đơn {selectedEmail.orderCode}
                </Link>
              ) : <span />}
              <button type="button" onClick={() => setSelectedEmail(null)} className="btn-outline">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm / Sửa địa chỉ */}
      {addrModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <form onSubmit={handleSaveAddress} style={{ background: '#fff', borderRadius: 12, padding: 24, maxWidth: 480, width: '100%', display: 'grid', gap: 10 }}>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 4 }}>
              {editingAddress ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}
            </h3>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Tên người nhận"
              value={addrForm.recipientName}
              onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })}
              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
            />
            <input
              type="tel"
              required
              pattern="0[0-9]{9}"
              placeholder="Số điện thoại (10 số)"
              value={addrForm.phone}
              onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <input
                type="text"
                required
                maxLength={20}
                placeholder="Mã Tỉnh"
                value={addrForm.provinceCode}
                onChange={(e) => setAddrForm({ ...addrForm, provinceCode: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
              <input
                type="text"
                required
                maxLength={20}
                placeholder="Mã Huyện"
                value={addrForm.districtCode}
                onChange={(e) => setAddrForm({ ...addrForm, districtCode: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
              <input
                type="text"
                required
                maxLength={20}
                placeholder="Mã Xã"
                value={addrForm.wardCode}
                onChange={(e) => setAddrForm({ ...addrForm, wardCode: e.target.value })}
                style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
              />
            </div>
            <input
              type="text"
              required
              maxLength={255}
              placeholder="Địa chỉ chi tiết"
              value={addrForm.addressLine}
              onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 6 }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem' }}>
              <input
                type="checkbox"
                checked={addrForm.isDefault}
                onChange={(e) => setAddrForm({ ...addrForm, isDefault: e.target.checked })}
              />
              Đặt làm địa chỉ mặc định
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
              <button
                type="button"
                onClick={() => { setAddrModalOpen(false); setEditingAddress(null); }}
                className="btn-outline"
              >
                Hủy
              </button>
              <button type="submit" disabled={savingAddress} className="btn-primary">
                {savingAddress ? 'Đang lưu...' : 'Lưu địa chỉ'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
