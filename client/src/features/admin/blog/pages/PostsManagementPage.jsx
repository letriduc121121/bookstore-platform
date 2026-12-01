import { useMemo, useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import { ROLES, useAuth } from '../../../auth/context/AuthContext';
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

export default function PostsManagementPage() {
  const { currentRole, currentUser } = useAuth();
  const isAdmin = currentRole === ROLES.ADMIN;

  const [posts, setPosts] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [mineOnly, setMineOnly] = useState(!isAdmin);
  const [authorUserId, setAuthorUserId] = useState('');
  const [page, setPage] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    coverUrl: '',
    contentHtml: '',
    relatedBookIds: '',
  });
  const [notice, setNotice] = useState('');

  const currentUserId = currentUser?.id;

  const filteredPosts = useMemo(
    () =>
      posts.filter((p) => {
        if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
        if (keyword && !p.title.toLowerCase().includes(keyword.toLowerCase())) return false;
        if (isAdmin && authorUserId && String(p.authorUserId) !== String(authorUserId)) return false;
        if (!isAdmin && mineOnly && currentUserId && p.authorUserId !== currentUserId) return false;
        return true;
      }),
    [posts, statusFilter, keyword, isAdmin, authorUserId, mineOnly, currentUserId],
  );

  const pageData = useMemo(
    () => paginateItems(filteredPosts, page, DEFAULT_PAGE_SIZE),
    [filteredPosts, page],
  );

  const openCreate = () => {
    setEditingPost(null);
    setFormData({ title: '', summary: '', coverUrl: '', contentHtml: '', relatedBookIds: '' });
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      summary: post.summary || '',
      coverUrl: post.coverUrl || '',
      contentHtml: post.contentHtml || '',
      relatedBookIds: (post.relatedBookIds || []).join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const bookIds = formData.relatedBookIds
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);

    if (editingPost) {
      setPosts(posts.map((p) => (p.id === editingPost.id
        ? { ...p, ...formData, relatedBookIds: bookIds, version: (p.version || 1) + 1 }
        : p)));
    } else {
      setPosts([
        {
          id: Date.now(),
          title: formData.title.trim(),
          summary: formData.summary.trim(),
          coverUrl: formData.coverUrl.trim() || null,
          contentHtml: formData.contentHtml,
          relatedBookIds: bookIds,
          authorUserId: currentUser?.id,
          authorName: currentUser?.fullName || '',
          status: 'DRAFT',
          createdAt: new Date().toISOString(),
          publishedAt: null,
          version: 1,
        },
        ...posts,
      ]);
      setPage(0);
    }
    setModalOpen(false);
  };

  const handleToggleStatus = (post) => {
    const nextStatus = post.status === 'PUBLISHED' ? 'HIDDEN' : 'PUBLISHED';
    setPosts(posts.map((p) => (p.id === post.id
      ? {
          ...p,
          status: nextStatus,
          publishedAt: nextStatus === 'PUBLISHED' ? new Date().toISOString() : p.publishedAt,
          version: (p.version || 1) + 1,
        }
      : p)));
  };

  const handleSoftDelete = (postId) => {
    setPosts(posts.filter((p) => p.id !== postId));
  };

  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '80px',
      render: (post) => <span style={{ fontWeight: 600, color: '#64748b' }}>#{post.id}</span>,
    },
    {
      key: 'title',
      title: 'Tiêu đề & Tóm tắt',
      render: (post) => (
        <div>
          <div style={{ fontWeight: 700, color: '#0f172a' }}>{post.title}</div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{post.summary || '—'}</div>
        </div>
      ),
    },
    {
      key: 'authorName',
      title: 'Tác giả',
      width: '180px',
      render: (post) => (
        <span style={{ color: '#334155' }}>{post.authorName || `Người dùng #${post.authorUserId}`}</span>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '125px',
      align: 'center',
      render: (post) => (
        <CrudStatusBadge tone={post.status === 'PUBLISHED' ? 'success' : (post.status === 'DRAFT' ? 'warning' : 'danger')}>
          {post.status === 'PUBLISHED' ? 'Đã đăng' : (post.status === 'DRAFT' ? 'Bản nháp' : 'Đã ẩn')}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'publishedAt',
      title: 'Ngày công bố',
      width: '150px',
      render: (post) => (
        <span style={{ color: '#64748b', fontSize: '0.8rem' }}>
          {post.publishedAt ? new Date(post.publishedAt).toLocaleString('vi-VN') : '--'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '135px',
      align: 'center',
      render: (post) => (
        <CrudActions>
          <CrudActionButton preset="edit" title="Chỉnh sửa bài viết" onClick={() => openEdit(post)} />
          <CrudActionButton
            preset={post.status === 'PUBLISHED' ? 'hide' : 'show'}
            title={post.status === 'PUBLISHED' ? 'Ẩn bài viết' : 'Đăng bài viết'}
            onClick={() => handleToggleStatus(post)}
          />
          <CrudActionButton preset="delete" title="Xóa bài viết" onClick={() => handleSoftDelete(post.id)} />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title={isAdmin ? 'Quản lý bài viết toàn hệ thống' : 'Quản lý bài viết'}
      description={
        isAdmin
          ? 'Quản trị viên xem, chỉnh sửa, đăng hoặc ẩn và xóa mềm bài viết của mọi nhân viên.'
          : 'Nhân viên tạo bản nháp, tải ảnh bìa, đăng hoặc ẩn và xóa mềm bài viết thuộc sở hữu.'
      }
      primaryAction={{ label: 'Tạo bài viết mới', icon: Plus, onClick: openCreate }}
      notice={notice}
    >
      <CrudToolbar
        searchValue={keyword}
        onSearchChange={(val) => {
          setKeyword(val);
          setPage(0);
        }}
        searchPlaceholder="Tìm theo tiêu đề bài viết..."
        totalElements={pageData.totalElements}
        totalLabel="bài viết"
      >
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="DRAFT">Bản nháp</option>
          <option value="PUBLISHED">Đã đăng</option>
          <option value="HIDDEN">Đã ẩn</option>
        </select>

        {isAdmin ? (
          <input
            type="number"
            placeholder="Lọc theo mã tác giả"
            value={authorUserId}
            onChange={(e) => {
              setAuthorUserId(e.target.value);
              setPage(0);
            }}
            style={{ width: 170 }}
          />
        ) : (
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', fontWeight: 600, color: '#334155', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={mineOnly}
              onChange={(e) => {
                setMineOnly(e.target.checked);
                setPage(0);
              }}
            />
            Chỉ bài viết của tôi
          </label>
        )}
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={pageData.content}
        emptyText="Chưa có dữ liệu bài viết nào."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="bài viết"
      />

      <CrudModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPost ? 'Cập nhật bài viết' : 'Tạo bài viết nháp'}
        size="md"
        onSubmit={handleSave}
        submitLabel="Lưu bài viết"
        cancelLabel="Hủy"
      >
        <label>
          Tiêu đề (1–200 ký tự) *
          <input
            type="text"
            required
            maxLength={200}
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Nhập tiêu đề bài viết..."
          />
        </label>

        <label>
          Tóm tắt (tối đa 300 ký tự)
          <textarea
            rows={2}
            maxLength={300}
            value={formData.summary}
            onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
            placeholder="Mô tả ngắn gọn về bài viết..."
          />
        </label>

        <label>
          Ảnh bìa bài viết
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="Đường dẫn ảnh bìa sau khi tải lên..."
              value={formData.coverUrl}
              onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
              style={{ flex: 1 }}
            />
            <label className="crud-btn secondary" style={{ cursor: 'pointer', marginBottom: 0 }}>
              <Upload size={14} />
              <span>Tải ảnh</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={() => setNotice('Đã chọn tệp ảnh bìa (JPG/PNG/WEBP, tối đa 2MB). Chức năng tải lên sẽ hoạt động khi kết nối máy chủ.')}
              />
            </label>
          </div>
        </label>

        <label>
          Nội dung bài viết
          <textarea
            rows={6}
            value={formData.contentHtml}
            onChange={(e) => setFormData({ ...formData, contentHtml: e.target.value })}
            placeholder="<p>Nội dung bài viết...</p>"
          />
        </label>

        <label>
          Mã sách liên quan (cách nhau bởi dấu phẩy)
          <input
            type="text"
            value={formData.relatedBookIds}
            onChange={(e) => setFormData({ ...formData, relatedBookIds: e.target.value })}
            placeholder="VD: 1, 2"
          />
        </label>
      </CrudModal>
    </CrudPage>
  );
}
