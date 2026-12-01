import { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import { ROLES, useAuth } from '../../../auth/context/AuthContext';
import {
  Check,
  CrudActionButton,
  CrudActions,
  CrudModal,
  CrudPage,
  CrudStatusBadge,
  CrudTable,
  CrudToolbar,
} from '../../../../shared/components/admin/CrudLayout';
import { DEFAULT_PAGE_SIZE, paginateItems } from '../../../../shared/hooks/useCrudPagination';

export default function ReviewsModerationPage() {
  const { currentRole, currentUser } = useAuth();
  const isAdmin = currentRole === ROLES.ADMIN;

  const [reviews, setReviews] = useState([]);
  const [bookIdFilter, setBookIdFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const [detailReview, setDetailReview] = useState(null);
  const [actionModal, setActionModal] = useState(null);
  const [reason, setReason] = useState('');

  const filteredReviews = useMemo(
    () =>
      reviews.filter((r) => {
        if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
        if (ratingFilter && String(r.rating) !== ratingFilter) return false;
        if (bookIdFilter && String(r.bookId) !== bookIdFilter) return false;
        if (keyword && !r.content?.toLowerCase().includes(keyword.toLowerCase())) return false;
        return true;
      }),
    [reviews, statusFilter, ratingFilter, bookIdFilter, keyword],
  );

  const pageData = useMemo(
    () => paginateItems(filteredReviews, page, DEFAULT_PAGE_SIZE),
    [filteredReviews, page],
  );

  const handleConfirmAction = (e) => {
    e.preventDefault();
    if (!actionModal) return;
    const { review, mode } = actionModal;
    if ((mode === 'HIDE' || mode === 'DELETE') && !reason.trim()) return;

    const nextStatus = mode === 'HIDE' ? 'HIDDEN' : (mode === 'SHOW' ? 'VISIBLE' : 'DELETED');
    setReviews(reviews.map((r) => (r.id === review.id
      ? {
          ...r,
          status: nextStatus,
          version: (r.version || 1) + 1,
          moderationHistory: [
            ...(r.moderationHistory || []),
            {
              id: Date.now(),
              action: mode,
              actorUserId: currentUser?.id,
              reason: reason.trim(),
              createdAt: new Date().toISOString(),
            },
          ],
        }
      : r)));
    setActionModal(null);
    setReason('');
  };

  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '65px',
      render: (rev) => <span style={{ fontWeight: 600, color: '#64748b' }}>#{rev.id}</span>,
    },
    {
      key: 'bookTitle',
      title: 'Sách',
      width: '210px',
      render: (rev) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{rev.bookTitle}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Mã sách: #{rev.bookId}</div>
        </div>
      ),
    },
    {
      key: 'reviewerName',
      title: 'Người đánh giá',
      width: '150px',
      render: (rev) => <span style={{ color: '#334155', fontWeight: 600 }}>{rev.reviewerName}</span>,
    },
    {
      key: 'rating',
      title: 'Sao',
      width: '80px',
      align: 'center',
      render: (rev) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700, color: '#b45309' }}>
          {rev.rating} <Star size={13} fill="#f59e0b" color="#f59e0b" />
        </span>
      ),
    },
    {
      key: 'content',
      title: 'Nội dung',
      render: (rev) => <span style={{ color: '#334155' }}>{rev.content}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '130px',
      align: 'center',
      render: (rev) => (
        <CrudStatusBadge tone={rev.status === 'VISIBLE' ? 'success' : (rev.status === 'HIDDEN' ? 'warning' : 'danger')}>
          {rev.status === 'VISIBLE' ? 'Đang hiển thị' : (rev.status === 'HIDDEN' ? 'Đã ẩn' : 'Đã xóa')}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '135px',
      align: 'center',
      render: (rev) => (
        <CrudActions>
          <CrudActionButton
            preset="history"
            title="Lịch sử kiểm duyệt"
            onClick={() => setDetailReview(rev)}
          />
          {rev.status !== 'DELETED' && (
            <CrudActionButton
              preset={rev.status === 'VISIBLE' ? 'hide' : 'show'}
              title={rev.status === 'VISIBLE' ? 'Ẩn đánh giá' : 'Hiện lại đánh giá'}
              onClick={() => {
                setReason('');
                setActionModal({ review: rev, mode: rev.status === 'VISIBLE' ? 'HIDE' : 'SHOW' });
              }}
            />
          )}
          {isAdmin && rev.status !== 'DELETED' && (
            <CrudActionButton
              preset="delete"
              title="Xóa mềm đánh giá"
              onClick={() => {
                setReason('');
                setActionModal({ review: rev, mode: 'DELETE' });
              }}
            />
          )}
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title={isAdmin ? 'Kiểm duyệt & Quản lý đánh giá' : 'Kiểm duyệt đánh giá'}
      description={`Ẩn hoặc hiện đánh giá vi phạm kèm lý do kiểm duyệt. ${isAdmin ? 'Quản trị viên có quyền xóa mềm đánh giá vi phạm.' : ''}`}
    >
      <CrudToolbar
        searchValue={keyword}
        onSearchChange={(val) => {
          setKeyword(val);
          setPage(0);
        }}
        searchPlaceholder="Tìm theo từ khóa nội dung đánh giá..."
        totalElements={pageData.totalElements}
        totalLabel="đánh giá"
      >
        <input
          type="number"
          placeholder="Mã sách"
          value={bookIdFilter}
          onChange={(e) => {
            setBookIdFilter(e.target.value);
            setPage(0);
          }}
          style={{ width: 130 }}
        />

        <select
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="">Tất cả số sao</option>
          {[5, 4, 3, 2, 1].map((s) => (
            <option key={s} value={String(s)}>
              {s} sao
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="VISIBLE">Đang hiển thị</option>
          <option value="HIDDEN">Đã ẩn</option>
          <option value="DELETED">Đã xóa</option>
        </select>
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={pageData.content}
        emptyText="Chưa có dữ liệu đánh giá cần kiểm duyệt."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="đánh giá"
      />

      {/* History Detail Modal */}
      <CrudModal
        open={Boolean(detailReview)}
        onClose={() => setDetailReview(null)}
        title={detailReview ? `Lịch sử kiểm duyệt đánh giá #${detailReview.id}` : ''}
        size="md"
      >
        {detailReview && (detailReview.moderationHistory || []).length === 0 ? (
          <p style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>Chưa có lịch sử kiểm duyệt.</p>
        ) : (
          <div style={{ display: 'grid', gap: 8 }}>
            {(detailReview?.moderationHistory || []).map((h) => (
              <div key={h.id} style={{ padding: 12, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.8125rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <strong style={{ color: 'var(--primary)' }}>{h.action}</strong>
                  <span style={{ color: '#64748b' }}>{new Date(h.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Người thực hiện: #{h.actorUserId}</div>
                <div style={{ color: '#334155', marginTop: 4 }}>Lý do: <strong>{h.reason}</strong></div>
              </div>
            ))}
          </div>
        )}
      </CrudModal>

      {/* Action Modal */}
      <CrudModal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        title={
          actionModal?.mode === 'HIDE'
            ? 'Ẩn đánh giá'
            : (actionModal?.mode === 'SHOW' ? 'Hiện lại đánh giá' : 'Xóa mềm đánh giá')
        }
        size="sm"
        onSubmit={handleConfirmAction}
        submitLabel="Xác nhận"
        cancelLabel="Hủy"
        submitTone={actionModal?.mode === 'DELETE' ? 'danger' : 'primary'}
        submitIcon={Check}
      >
        <label>
          Lý do kiểm duyệt (tối đa 500 ký tự) {actionModal?.mode !== 'SHOW' && '*'}
          <textarea
            rows={3}
            maxLength={500}
            required={actionModal?.mode !== 'SHOW'}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do kiểm duyệt..."
          />
        </label>
      </CrudModal>
    </CrudPage>
  );
}
