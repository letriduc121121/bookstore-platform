import { AlertCircle, CheckCircle2, LoaderCircle, PackageOpen } from 'lucide-react';

export function PageContainer({ children, className = '' }) {
  return <div className={`page-container ${className}`}>{children}</div>;
}

export function PageHeader({ title, description, action }) {
  return (
    <div className="page-header">
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Đang tải dữ liệu...' }) {
  return <div className="state-card"><LoaderCircle className="spin" size={28} /><span>{label}</span></div>;
}

export function EmptyState({ title = 'Chưa có dữ liệu', description, icon = <PackageOpen size={32} /> }) {
  return <div className="state-card"><div className="state-icon">{icon}</div><h3>{title}</h3>{description && <p>{description}</p>}</div>;
}

export function ErrorState({ message = 'Không thể tải dữ liệu.' }) {
  return <div className="state-card state-error"><AlertCircle size={28} /><span>{message}</span></div>;
}

export function StatusBadge({ children, tone = 'neutral' }) {
  return <span className={`status-badge ${tone}`}>{children}</span>;
}

export function Button({ children, variant = 'primary', ...props }) {
  return <button className={`ui-button ${variant}`} {...props}>{children}</button>;
}

export function ToastMessage({ children, type = 'success' }) {
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return <div className={`toast-message ${type}`}><Icon size={18} />{children}</div>;
}
