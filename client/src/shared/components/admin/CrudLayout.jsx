import React from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Edit2,
  Eye,
  EyeOff,
  History,
  Inbox,
  Info,
  KeyRound,
  LoaderCircle,
  Lock,
  PackagePlus,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { DEFAULT_PAGE_SIZE } from '../../hooks/useCrudPagination';
import './CrudLayout.css';

const ACTION_PRESETS = {
  view: { icon: Eye, tone: 'neutral', title: 'Xem chi tiết' },
  edit: { icon: Edit2, tone: 'info', title: 'Chỉnh sửa' },
  delete: { icon: Trash2, tone: 'danger', title: 'Xóa' },
  lock: { icon: Lock, tone: 'warning', title: 'Khóa tài khoản' },
  unlock: { icon: Unlock, tone: 'success', title: 'Mở khóa tài khoản' },
  history: { icon: History, tone: 'neutral', title: 'Xem lịch sử' },
  import: { icon: PackagePlus, tone: 'primary', title: 'Nhập kho' },
  adjust: { icon: SlidersHorizontal, tone: 'info', title: 'Điều chỉnh' },
  permissions: { icon: ShieldCheck, tone: 'primary', title: 'Phân quyền' },
  resetPassword: { icon: KeyRound, tone: 'warning', title: 'Đặt lại mật khẩu' },
  toggleOn: { icon: ToggleRight, tone: 'success', title: 'Đang bật' },
  toggleOff: { icon: ToggleLeft, tone: 'warning', title: 'Đang tắt' },
  hide: { icon: EyeOff, tone: 'warning', title: 'Ẩn' },
  show: { icon: Eye, tone: 'success', title: 'Hiển thị' },
  menu: { icon: Sliders, tone: 'primary', title: 'Thao tác' },
};

/**
 * Khung trang CRUD chuẩn cho Dashboard: Header + Tabs + Alert + Nội dung.
 */
export function CrudPage({
  title,
  description,
  primaryAction,
  headerExtra,
  tabs,
  activeTab,
  onTabChange,
  error,
  notice,
  children,
}) {
  const PrimaryIcon = primaryAction?.icon || Plus;

  return (
    <div className="crud-page">
      <header className="crud-header">
        <div className="crud-header-title">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>

        {(primaryAction || headerExtra) && (
          <div className="crud-header-actions">
            {headerExtra}
            {primaryAction && (
              <button
                type="button"
                className="crud-btn primary"
                onClick={primaryAction.onClick}
                disabled={primaryAction.disabled}
              >
                <PrimaryIcon size={16} />
                <span>{primaryAction.label}</span>
              </button>
            )}
          </div>
        )}
      </header>

      {tabs && tabs.length > 0 && (
        <div className="crud-tabs">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                className={`crud-tab ${isActive ? 'active' : ''}`}
                onClick={() => onTabChange?.(tab.value)}
              >
                {TabIcon && <TabIcon size={15} />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && (
        <div className="crud-alert error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="crud-alert info" role="status">
          <Info size={16} />
          <span>{notice}</span>
        </div>
      )}

      {children}
    </div>
  );
}

/**
 * Thanh tìm kiếm, bộ lọc, nút làm mới và hiển thị tổng số bản ghi.
 */
export function CrudToolbar({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Tìm kiếm...',
  onRefresh,
  refreshing = false,
  totalElements,
  totalLabel = 'bản ghi',
  children,
}) {
  return (
    <section className="crud-toolbar">
      {onSearchChange && (
        <div className="crud-search">
          <Search size={16} />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
          />
          {searchValue && (
            <button
              type="button"
              className="crud-search-clear"
              title="Xóa từ khóa"
              aria-label="Xóa từ khóa"
              onClick={() => onSearchChange('')}
            >
              <X size={13} />
            </button>
          )}
        </div>
      )}

      {children}

      {(onRefresh || totalElements !== undefined) && (
        <div className="crud-toolbar-right">
          {totalElements !== undefined && (
            <span>
              Tổng: <strong>{totalElements}</strong> {totalLabel}
            </span>
          )}
          {onRefresh && (
            <button
              type="button"
              className="crud-btn secondary"
              onClick={onRefresh}
              disabled={refreshing}
              title="Làm mới dữ liệu"
            >
              <RefreshCw size={15} className={refreshing ? 'crud-spin' : ''} />
              <span>Làm mới</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Tính danh sách số trang hiển thị gọn (tối đa 5 nút trang + dấu ...).
 */
function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const pages = new Set([0, totalPages - 1, currentPage - 1, currentPage, currentPage + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 0 && p < totalPages)
    .sort((a, b) => a - b);

  const items = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push(`ellipsis-${sorted[i - 1]}`);
    }
    items.push(sorted[i]);
  }
  return items;
}

/**
 * Thanh phân trang chuẩn (10 bản ghi/trang) dùng chung toàn bộ Dashboard.
 */
export function CrudPagination({
  page = 0,
  size = DEFAULT_PAGE_SIZE,
  totalElements = 0,
  totalPages = 1,
  itemCount = 0,
  itemLabel = 'bản ghi',
  onPageChange,
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(0, page || 0), safeTotalPages - 1);
  const fromIndex = itemCount > 0 ? safePage * size + 1 : 0;
  const toIndex = itemCount > 0 ? Math.min(safePage * size + itemCount, totalElements || safePage * size + itemCount) : 0;
  const pageNumbers = buildPageNumbers(safePage, safeTotalPages);

  return (
    <footer className="crud-pagination">
      <div className="crud-pagination-info">
        Hiển thị <strong>{fromIndex} - {toIndex}</strong> trên tổng số <strong>{totalElements}</strong> {itemLabel}
        {' · '}
        <span>{size} dòng/trang</span>
      </div>

      <div className="crud-pagination-controls">
        <button
          type="button"
          className="crud-page-btn"
          title="Trang đầu"
          aria-label="Trang đầu"
          disabled={safePage <= 0}
          onClick={() => onPageChange?.(0)}
        >
          <ChevronsLeft size={15} />
        </button>
        <button
          type="button"
          className="crud-page-btn"
          disabled={safePage <= 0}
          onClick={() => onPageChange?.(safePage - 1)}
        >
          <ChevronLeft size={15} />
          <span>Trước</span>
        </button>

        {pageNumbers.map((item) =>
          typeof item === 'string' ? (
            <span key={item} className="crud-page-ellipsis">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`crud-page-btn ${item === safePage ? 'active' : ''}`}
              onClick={() => onPageChange?.(item)}
              aria-current={item === safePage ? 'page' : undefined}
            >
              {item + 1}
            </button>
          ),
        )}

        <button
          type="button"
          className="crud-page-btn"
          disabled={safePage + 1 >= safeTotalPages}
          onClick={() => onPageChange?.(safePage + 1)}
        >
          <span>Sau</span>
          <ChevronRight size={15} />
        </button>
        <button
          type="button"
          className="crud-page-btn"
          title="Trang cuối"
          aria-label="Trang cuối"
          disabled={safePage + 1 >= safeTotalPages}
          onClick={() => onPageChange?.(safeTotalPages - 1)}
        >
          <ChevronsRight size={15} />
        </button>
      </div>
    </footer>
  );
}

/**
 * Bảng dữ liệu CRUD chuẩn kèm trạng thái Loading, Empty và Phân trang 10 dòng/trang.
 */
export function CrudTable({
  columns = [],
  rows = [],
  rowKey = (row, index) => row?.id ?? index,
  loading = false,
  loadingText = 'Đang tải dữ liệu...',
  emptyText = 'Chưa có dữ liệu.',
  emptyDescription,
  pagination,
  onPageChange,
  itemLabel = 'bản ghi',
  onRowClick,
  rowClassName,
}) {
  const colSpan = Math.max(1, columns.length);

  return (
    <section className="crud-card">
      <div className="crud-table-wrap">
        <table className="crud-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    width: col.width,
                    textAlign: col.align || 'left',
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={colSpan} className="crud-state-cell">
                  <div className="crud-state-box">
                    <LoaderCircle size={24} className="crud-spin" />
                    <p>{loadingText}</p>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="crud-state-cell">
                  <div className="crud-state-box">
                    <Inbox size={28} color="#94a3b8" />
                    <p>{emptyText}</p>
                    {emptyDescription && <small>{emptyDescription}</small>}
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr
                  key={rowKey(row, idx)}
                  className={[
                    onRowClick ? 'is-clickable' : '',
                    rowClassName?.(row) || '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={col.cellClassName}
                      style={{
                        textAlign: col.align || 'left',
                        whiteSpace: col.nowrap ? 'nowrap' : undefined,
                      }}
                    >
                      {col.render ? col.render(row, idx) : row?.[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <CrudPagination
          page={pagination.page ?? pagination.currentPage ?? 0}
          size={pagination.size ?? DEFAULT_PAGE_SIZE}
          totalElements={pagination.totalElements ?? rows.length}
          totalPages={pagination.totalPages ?? 1}
          itemCount={rows.length}
          itemLabel={itemLabel}
          onPageChange={onPageChange || pagination.onPageChange}
        />
      )}
    </section>
  );
}

/**
 * Nhóm các nút thao tác trong cột cuối bảng.
 */
export function CrudActions({ children }) {
  return <div className="crud-actions">{children}</div>;
}

export function CrudSwitch({ checked, onChange, disabled = false, label }) {
  const actionLabel = label || (checked ? 'Tắt trạng thái' : 'Bật trạng thái');

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={actionLabel}
      title={actionLabel}
      className={`crud-switch ${checked ? 'is-on' : ''}`}
      onClick={onChange}
      disabled={disabled}
    >
      <span />
    </button>
  );
}

/**
 * Nút thao tác chuẩn có icon (dạng icon gọn hoặc kèm chữ).
 */
export function CrudActionButton({
  preset,
  icon,
  label,
  tone,
  title,
  onClick,
  disabled = false,
  type = 'button',
}) {
  const presetCfg = preset ? ACTION_PRESETS[preset] : null;
  const Icon = icon || presetCfg?.icon || Eye;
  const resolvedTone = tone || presetCfg?.tone || 'neutral';
  const resolvedTitle = title || label || presetCfg?.title || '';

  return (
    <button
      type={type}
      className={label ? `crud-action-btn ${resolvedTone}` : `crud-icon-btn ${resolvedTone}`}
      title={resolvedTitle}
      aria-label={resolvedTitle}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      disabled={disabled}
    >
      <Icon size={16} />
      {label && <span>{label}</span>}
    </button>
  );
}

/**
 * Nhãn trạng thái chuẩn dùng trong bảng.
 */
export function CrudStatusBadge({ tone = 'neutral', icon: Icon, children }) {
  return (
    <span className={`crud-badge ${tone}`}>
      {Icon && <Icon size={13} />}
      <span>{children}</span>
    </span>
  );
}

/**
 * Modal CRUD chuẩn (có thể truyền onSubmit để tự bọc thành <form>).
 */
export function CrudModal({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  onSubmit,
  submitLabel = 'Lưu lại',
  cancelLabel = 'Đóng',
  saving = false,
  submitDisabled = false,
  submitTone = 'primary',
  submitIcon: SubmitIcon = Save,
  footer,
  children,
}) {
  if (!open) return null;

  const content = (
    <>
      <div className="crud-modal-header">
        <div>
          <h2>{title}</h2>
          {subtitle && <div className="crud-modal-subtitle">{subtitle}</div>}
        </div>
        <button
          type="button"
          className="crud-modal-close"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
        >
          <X size={19} />
        </button>
      </div>

      <div className="crud-modal-body">{children}</div>

      {(footer !== undefined || onSubmit || cancelLabel) && (
        <div className="crud-modal-footer">
          {footer !== undefined ? (
            footer
          ) : onSubmit ? (
            <>
              <button type="button" className="crud-btn secondary" onClick={onClose}>
                <X size={15} />
                <span>{cancelLabel}</span>
              </button>
              <button
                type="submit"
                className={`crud-btn ${submitTone}`}
                disabled={saving || submitDisabled}
              >
                {saving ? <LoaderCircle size={15} className="crud-spin" /> : <SubmitIcon size={15} />}
                <span>{saving ? 'Đang xử lý...' : submitLabel}</span>
              </button>
            </>
          ) : (
            <button type="button" className="crud-btn secondary" onClick={onClose}>
              <X size={15} />
              <span>{cancelLabel}</span>
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="crud-overlay" onClick={onClose}>
      {onSubmit ? (
        <form
          onSubmit={onSubmit}
          className={`crud-modal ${size}`}
          onClick={(e) => e.stopPropagation()}
        >
          {content}
        </form>
      ) : (
        <div
          className={`crud-modal ${size}`}
          onClick={(e) => e.stopPropagation()}
        >
          {content}
        </div>
      )}
    </div>
  );
}

export { Check, Plus, Save, X };
