import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  Users,
  AlertTriangle,
  DollarSign,
  Calendar,
  ShieldCheck,
  ArrowRight,
  Clock,
  Warehouse,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { PERMISSION_LABELS, ROLE_LABELS, ROLES, useAuth } from '../../../../auth/context/AuthContext';
import { getAdminDashboard } from '../../api/dashboard';
import { resolveMediaUrl } from '../../../../../shared/api/http';

export default function DashboardPage() {
  const { currentUser, currentRole, permissions, hasPermission } = useAuth();
  const [todayLabel] = useState(() => new Date().toLocaleDateString('vi-VN'));

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto' }}>
      {/* Top Banner */}
      <div className="dash-banner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{
              backgroundColor: currentRole === ROLES.ADMIN ? '#dbeafe' : '#dcfce7',
              color: currentRole === ROLES.ADMIN ? '#1e40af' : '#166534',
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 9999,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}>
              <ShieldCheck size={13} />
              {ROLE_LABELS[currentRole]}
            </span>
            <span style={{ fontSize: '0.8125rem', color: '#64748b' }}>
              • Xin chào, <strong>{currentUser?.fullName || ROLE_LABELS[currentRole]}</strong>
            </span>
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>
            {currentRole === ROLES.ADMIN
              ? 'Bảng điều khiển Quản trị & Thống kê'
              : 'Bàn làm việc Nhân viên'}
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
            {currentRole === ROLES.ADMIN
              ? 'Theo dõi doanh thu từ đơn đã giao thành công, đơn hàng, sách bán chạy và cảnh báo tồn kho.'
              : 'Truy cập nhanh các phân hệ nghiệp vụ theo quyền được cấp.'}
          </p>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          backgroundColor: '#f8fafc',
          padding: '10px 14px',
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          fontSize: '0.8125rem',
          color: '#475569',
        }}>
          <Calendar size={16} color="#64748b" />
          <span>Hôm nay: <strong>{todayLabel}</strong></span>
        </div>
      </div>

      {currentRole === ROLES.ADMIN ? (
        <AdminDashboardView />
      ) : (
        <StaffDashboardView permissions={permissions} hasPermission={hasPermission} />
      )}
    </div>
  );
}

function AdminDashboardView() {
  const { token } = useAuth();
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [groupBy, setGroupBy] = useState('DAY');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    summary: {
      totalRevenue: 0,
      totalOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      averageOrderValue: 0,
      newCustomers: 0,
      codCount: 0,
      bankTransferCount: 0,
    },
    revenueSeries: [],
    topBooks: [],
    lowStockBooks: [],
  });

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    getAdminDashboard(token, { fromDate, toDate, groupBy })
      .then((res) => {
        if (active && res) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, fromDate, toDate, groupBy]);

  const summary = data.summary || {};
  const revenueSeries = data.revenueSeries || [];
  const topBooks = data.topBooks || [];
  const lowStockBooks = data.lowStockBooks || [];
  const maxRevenue = Math.max(1, ...revenueSeries.map((p) => Number(p.revenue || 0)));

  return (
    <div>
      {/* Filter Toolbar (US24) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        flexWrap: 'wrap',
        gap: 12,
      }}>
        <div style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#1e293b' }}>
          Chỉ số hiệu quả kinh doanh & Doanh thu
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <input
            type="date"
            aria-label="Từ ngày"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            style={{ padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem', background: '#fff' }}
          />
          <input
            type="date"
            aria-label="Đến ngày"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            style={{ padding: '7px 10px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem', background: '#fff' }}
          />
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            style={{ padding: '7px 12px', border: '1px solid #cbd5e1', borderRadius: 6, fontSize: '0.8125rem', background: '#fff', fontWeight: 600 }}
          >
            <option value="DAY">Theo ngày</option>
            <option value="MONTH">Theo tháng</option>
            <option value="YEAR">Theo năm</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="dash-grid-kpi">
        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: 8 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Doanh thu thuần</span>
            <DollarSign size={18} color="#059669" />
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a' }}>
            {Number(summary.totalRevenue || 0).toLocaleString('vi-VN')} đ
          </div>
          <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: 6 }}>
            Từ {summary.deliveredOrders} đơn đã giao (không gồm phí ship)
          </div>
        </div>

        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: 8 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Tổng số đơn hàng</span>
            <ShoppingBag size={18} color="#2563eb" />
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a' }}>
            {summary.totalOrders} <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#64748b' }}>đơn</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 6 }}>
            {summary.deliveredOrders} đã giao • {summary.cancelledOrders} đã hủy
          </div>
        </div>

        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: 8 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Giá trị đơn trung bình</span>
            <TrendingUp size={18} color="#d97706" />
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a' }}>
            {Math.round(summary.averageOrderValue).toLocaleString('vi-VN')} đ
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 6 }}>
            Tính trên các đơn đã giao thành công
          </div>
        </div>

        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', marginBottom: 8 }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Khách mới & Thanh toán</span>
            <Users size={18} color="#7e22ce" />
          </div>
          <div style={{ fontSize: '1.625rem', fontWeight: 800, color: '#0f172a' }}>
            {summary.newCustomers} <span style={{ fontSize: '0.875rem', fontWeight: 500, color: '#64748b' }}>khách</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 6 }}>
            COD: <strong>{summary.codCount}</strong> • Chuyển khoản: <strong>{summary.bankTransferCount}</strong>
          </div>
        </div>
      </div>

      {/* Chart & Shortcuts */}
      <div className="dash-grid-2col">
        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#0f172a' }}>Biểu đồ doanh thu</h3>
              <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Tổng hợp {groupBy === 'DAY' ? 'theo ngày' : groupBy === 'MONTH' ? 'theo tháng' : 'theo năm'} từ đơn đã giao thành công
              </p>
            </div>
          </div>
          {loading ? (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 8, color: '#94a3b8', fontSize: '0.875rem' }}>
              Đang tải dữ liệu doanh thu...
            </div>
          ) : revenueSeries.length === 0 ? (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: 8, color: '#94a3b8', fontSize: '0.875rem' }}>
              Chưa có đơn hàng giao thành công trong khoảng lọc.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {revenueSeries.map((pt) => {
                const rev = Number(pt.revenue || 0);
                const pct = Math.max(4, Math.round((rev / maxRevenue) * 100));
                return (
                  <div key={pt.label} style={{ fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: '#334155' }}>{pt.label} ({pt.orderCount} đơn)</span>
                      <strong style={{ color: '#059669' }}>{rev.toLocaleString('vi-VN')} đ</strong>
                    </div>
                    <div style={{ height: 10, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#059669', borderRadius: 999 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dash-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>Lối tắt quản trị</h3>
          <Link to="/dashboard/staff" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.8125rem', fontWeight: 600 }}>
            <span>Nhân viên & Phân quyền</span>
            <ArrowRight size={14} />
          </Link>
          <Link to="/dashboard/customers" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.8125rem', fontWeight: 600 }}>
            <span>Quản lý Khách hàng</span>
            <ArrowRight size={14} />
          </Link>
          <Link to="/dashboard/vouchers" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.8125rem', fontWeight: 600 }}>
            <span>Quản lý Mã giảm giá</span>
            <ArrowRight size={14} />
          </Link>
          <Link to="/dashboard/settings" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.8125rem', fontWeight: 600 }}>
            <span>Cấu hình Cửa hàng & Hệ thống</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Top Books & Low Stock */}
      <div className="dash-grid-2col">
        <div className="dash-card">
          <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#0f172a', marginBottom: 14 }}>Sách bán chạy</h3>
          {topBooks.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: '#94a3b8', padding: '16px 0' }}>Chưa có dữ liệu sách bán chạy.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {topBooks.map((b, i) => (
                <div key={b.bookId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingBottom: 10, borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span style={{ fontWeight: 800, color: '#64748b', width: 18 }}>#{i + 1}</span>
                    {b.coverUrl ? (
                      <img src={resolveMediaUrl(b.coverUrl)} alt={b.title} style={{ width: 32, height: 42, objectFit: 'cover', borderRadius: 4, border: '1px solid #e2e8f0', flexShrink: 0 }} />
                    ) : null}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Đã bán: <strong>{b.soldQuantity}</strong> cuốn</div>
                    </div>
                  </div>
                  <strong style={{ fontSize: '0.8125rem', color: '#0f172a', flexShrink: 0 }}>
                    {Number(b.revenue || 0).toLocaleString('vi-VN')} đ
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dash-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={17} color="#dc2626" /> Cảnh báo tồn kho thấp
            </h3>
            <Link to="/dashboard/inventory" style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary)' }}>
              Quản lý kho →
            </Link>
          </div>
          {lowStockBooks.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: '#94a3b8', padding: '16px 0' }}>Chưa có cảnh báo tồn kho thấp.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {lowStockBooks.map((item) => (
                <div key={item.inventoryId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingBottom: 10, borderBottom: '1px solid #f1f5f9', fontSize: '0.8125rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}><code>{item.sku}</code> · Ngưỡng: {item.minThreshold}</div>
                  </div>
                  <span style={{ padding: '2px 8px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700, background: item.availableQuantity === 0 ? '#fee2e2' : '#fef3c7', color: item.availableQuantity === 0 ? '#991b1b' : '#92400e', flexShrink: 0 }}>
                    Còn {item.availableQuantity}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StaffDashboardView({ permissions, hasPermission }) {
  const modules = [
    {
      perm: 'ORDER_MANAGE',
      title: 'Xử lý Đơn hàng',
      desc: 'Tra cứu, xác nhận trạng thái, đối soát chuyển khoản và in phiếu giao.',
      to: '/dashboard/orders',
      icon: Clock,
      color: '#d97706',
    },
    {
      perm: 'WAREHOUSE_MANAGE',
      title: 'Quản lý Kho',
      desc: 'Theo dõi tồn kho, nhập/xuất, mở/đóng bán và điều chỉnh số lượng.',
      to: '/dashboard/inventory',
      icon: Warehouse,
      color: '#dc2626',
    },
    {
      perm: 'POST_MANAGE',
      title: 'Quản lý Bài viết',
      desc: 'Soạn thảo bản nháp, tải ảnh và đăng/ẩn bài viết của bạn.',
      to: '/dashboard/posts',
      icon: FileText,
      color: '#2563eb',
    },
    {
      perm: 'REVIEW_MODERATE',
      title: 'Kiểm duyệt Đánh giá',
      desc: 'Xem đánh giá khách hàng, ẩn/hiện bình luận kèm lý do kiểm duyệt.',
      to: '/dashboard/reviews',
      icon: MessageSquare,
      color: '#7c3aed',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ background: '#fff', padding: 20, borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 700, marginBottom: 8 }}>Quyền nghiệp vụ được cấp:</div>
        {permissions.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {permissions.map((perm) => (
              <span key={perm} style={{ background: '#eff6ff', color: '#1d4ed8', fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 6, border: '1px solid #bfdbfe' }}>
                ✓ {PERMISSION_LABELS[perm] || perm}
              </span>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Chưa có quyền nghiệp vụ.</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {modules.filter((m) => hasPermission(m.perm)).map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.perm} style={{ background: '#fff', padding: 20, borderRadius: 10, border: '1px solid #e2e8f0', borderTop: `4px solid ${m.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{m.title}</span>
                <Icon size={18} color={m.color} />
              </div>
              <p style={{ fontSize: '0.8125rem', color: '#64748b', marginBottom: 14 }}>{m.desc}</p>
              <Link to={m.to} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8125rem', fontWeight: 700, color: 'var(--primary)' }}>
                Mở phân hệ <ArrowRight size={14} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
