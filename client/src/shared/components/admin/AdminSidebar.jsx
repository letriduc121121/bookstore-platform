import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FolderTree,
  ShoppingBag,
  Warehouse,
  FileText,
  Users,
  UserCheck,
  Ticket,
  Settings,
  Store,
  ShieldCheck,
  MessageSquare,
  Headphones,
} from 'lucide-react';
import { useAuth, PERMISSIONS, ROLES, ROLE_LABELS } from '../../../features/auth/context/AuthContext';

export default function AdminSidebar() {
  const { currentRole, hasPermission } = useAuth();

  const menuConfig = [
    {
      group: 'Tổng quan',
      items: [{ label: 'Bảng điều khiển', icon: LayoutDashboard, path: '/dashboard', end: true }],
    },
    {
      group: 'Bán hàng & Đơn hàng',
      permission: PERMISSIONS.ORDER_MANAGE,
      items: [{ label: 'Quản lý đơn hàng', icon: ShoppingBag, path: '/dashboard/orders' }],
    },
    {
      group: 'Chăm sóc khách hàng',
      permission: PERMISSIONS.CHAT_MANAGE,
      items: [{ label: 'Tin nhắn hỗ trợ (Chat)', icon: Headphones, path: '/dashboard/chat' }],
    },
    {
      group: 'Quản lý kho hàng',
      permission: PERMISSIONS.WAREHOUSE_MANAGE,
      items: [
        { label: 'Quản lý tồn kho', icon: Warehouse, path: '/dashboard/inventory' },
      ],
    },
    {
      group: 'Nội dung & Kiểm duyệt',
      items: [
        { label: 'Quản lý bài viết', icon: FileText, path: '/dashboard/posts', permission: PERMISSIONS.POST_MANAGE },
        { label: 'Kiểm duyệt đánh giá', icon: MessageSquare, path: '/dashboard/reviews', permission: PERMISSIONS.REVIEW_MODERATE },
      ],
    },
    {
      group: 'Danh mục & Sản phẩm',
      permission: PERMISSIONS.CATALOG_MANAGE,
      items: [
        { label: 'Quản lý sách', icon: BookOpen, path: '/dashboard/books' },
        { label: 'Danh mục sách', icon: FolderTree, path: '/dashboard/categories' },
      ],
    },
    {
      group: 'Quản trị & Cấu hình',
      adminOnly: true,
      items: [
        { label: 'Nhân viên & Phân quyền', icon: Users, path: '/dashboard/staff' },
        { label: 'Quản lý khách hàng', icon: UserCheck, path: '/dashboard/customers' },
        { label: 'Mã giảm giá', icon: Ticket, path: '/dashboard/vouchers' },
        { label: 'Cấu hình hệ thống', icon: Settings, path: '/dashboard/settings' },
      ],
    },
  ];

  return (
    <aside style={{
      width: '260px',
      backgroundColor: '#0d2822',
      color: '#cbd5e1',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid #1f3b33',
      minHeight: '100vh',
      flexShrink: 0,
    }}>
      <div style={{
        padding: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            backgroundColor: 'var(--accent)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#0d2822',
          }}>
            <BookOpen size={20} />
          </div>
          <div>
            <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#ffffff' }}>
              Spring<span style={{ color: 'var(--accent)' }}>Book</span>
            </div>
            <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>
              Cổng quản trị
            </div>
          </div>
        </div>
      </div>

      <div style={{
        margin: '12px 16px',
        padding: '10px 12px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
          <ShieldCheck size={14} color="var(--accent)" />
          <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', color: '#94a3b8', fontWeight: 700 }}>
            Vai trò hiện tại
          </span>
        </div>
        <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#f8fafc' }}>
          {ROLE_LABELS[currentRole] || currentRole}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {menuConfig
          .filter((group) => !group.adminOnly || currentRole === ROLES.ADMIN)
          .filter((group) => !group.permission || hasPermission(group.permission))
          .filter((group) => group.items.some((item) => !item.permission || hasPermission(item.permission)))
          .map((group, gIdx) => (
            <div key={gIdx} style={{ marginBottom: '20px' }}>
              <div style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                color: '#64748b',
                fontWeight: 700,
                letterSpacing: '0.05em',
                marginBottom: '8px',
                paddingLeft: '8px',
              }}>
                {group.group}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {group.items
                  .filter((item) => !item.permission || hasPermission(item.permission))
                  .map((item, iIdx) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={iIdx}
                        to={item.path}
                        end={Boolean(item.end)}
                        style={({ isActive }) => ({
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 12px',
                          borderRadius: '6px',
                          fontSize: '0.8125rem',
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? '#ffffff' : '#94a3b8',
                          backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                          transition: 'all 0.15s ease',
                        })}
                      >
                        <Icon size={17} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
              </div>
            </div>
          ))}
      </div>

      <div style={{
        padding: '16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      }}>
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            color: '#ffffff',
            padding: '9px',
            borderRadius: '6px',
            fontSize: '0.8125rem',
            fontWeight: 600,
          }}
        >
          <Store size={15} />
          <span>Về trang bán hàng (Cửa hàng)</span>
        </Link>
      </div>
    </aside>
  );
}
