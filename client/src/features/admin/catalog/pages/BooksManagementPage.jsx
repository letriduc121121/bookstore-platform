import React, { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import {
  createBook,
  getBook,
  listBooks,
  updateBook,
  uploadBookImage,
} from '../../../catalog/api/books';
import { listAllCategories } from '../../../catalog/api/categories';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import { resolveMediaUrl } from '../../../../shared/api/http';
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

const emptyForm = {
  sku: '',
  title: '',
  isbn: '',
  description: '',
  authorName: '',
  categoryIds: [],
  active: true,
  publisherName: '',
  coverUrl: '',
  images: '',
  price: '',
  oldPrice: '',
  publishedYear: '',
  pageCount: '',
  language: 'vi',
};

const toPayload = (form) => ({
  sku: form.sku.trim(),
  isbn: form.isbn?.trim() || null,
  title: form.title.trim(),
  authorName: form.authorName.trim(),
  description: form.description?.trim() || null,
  price: Number(form.price),
  oldPrice: form.oldPrice === '' || form.oldPrice == null ? null : Number(form.oldPrice),
  coverUrl: form.coverUrl?.trim() || '',
  categoryIds: [...new Set((form.categoryIds || []).map(Number))],
  publisherName: form.publisherName?.trim() || null,
  publishedYear: form.publishedYear === '' || form.publishedYear == null ? null : Number(form.publishedYear),
  pageCount: form.pageCount === '' || form.pageCount == null ? null : Number(form.pageCount),
  language: form.language?.trim() || 'vi',
  images: (form.images || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean),
  active: form.active ?? true,
});

export default function BooksManagementPage() {
  const { token } = useAuth();
  const { notify } = useFeedback();

  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const fetcher = useCallback(
    (params) => listBooks(token, { ...params, includeInactive: true }),
    [token],
  );

  const {
    filters,
    setFilter,
    setPage,
    reload,
    pageData,
    rows: books,
    loading,
    error,
    setError,
  } = useCrudPagination(fetcher, { keyword: '', stockStatus: '' }, {
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (!token) return;
    let active = true;
    listAllCategories(token)
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch((cause) => {
        if (active) setError(cause.message);
      });
    return () => {
      active = false;
    };
  }, [token, setError]);

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ type: 'form' });
  };

  const openEdit = async (book) => {
    setSaving(true);
    try {
      const detail = await getBook(token, book.id);
      const isAct = detail.active ?? detail.isActive ?? true;
      const categoryIds = detail.categoryIds || (detail.categories || []).map((category) => category.id);
      setForm({
        ...emptyForm,
        ...detail,
        categoryIds: categoryIds.map(String),
        active: isAct,
        images: (detail.images || []).join('\n'),
      });
      setModal({ type: 'form', book: { ...detail, isActive: isAct, active: isAct } });
    } catch (err) {
      setError(err.message);
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (book) => {
    try {
      const detail = await getBook(token, book.id);
      setModal({ type: 'detail', book: detail });
    } catch (err) {
      setError(err.message);
      notify('error', err.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (modal.book) {
        await updateBook(token, modal.book.id, toPayload(form));
        notify('success', 'Đã cập nhật thông tin sách.');
      } else {
        await createBook(token, toPayload(form));
        notify('success', 'Đã thêm sách mới thành công.');
      }
      setModal(null);
      reload();
    } catch (err) {
      setError(err.message);
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const uploadImage = async (file) => {
    if (!file) return;
    setSaving(true);
    try {
      const result = await uploadBookImage(token, file);
      setForm((current) => ({
        ...current,
        coverUrl: result.url,
        images: current.images ? `${current.images}\n${result.url}` : result.url,
      }));
      notify('success', 'Upload ảnh bìa thành công.');
    } catch (err) {
      setError(err.message);
      notify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleBookActive = async (book) => {
    const active = !(book.active ?? book.isActive ?? true);
    setTogglingId(book.id);
    setError('');
    try {
      await updateBook(token, book.id, {
        sku: book.sku,
        isbn: book.isbn || null,
        title: book.title,
        authorName: book.authorName,
        description: book.description || null,
        price: Number(book.price),
        oldPrice: book.oldPrice == null ? null : Number(book.oldPrice),
        coverUrl: book.coverUrl || '',
        categoryIds: (book.categoryIds || (book.categories || []).map((category) => category.id))
          .map(Number),
        publisherName: book.publisherName || null,
        publishedYear: book.publishedYear ?? null,
        pageCount: book.pageCount ?? null,
        language: book.language || 'vi',
        images: book.images || [],
        active,
      });
      notify('success', active ? 'Đã bật bán sách.' : 'Đã tắt bán sách.');
      reload();
    } catch (err) {
      setError(err.message);
      notify('error', err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const columns = [
    {
      key: 'sku',
      title: 'SKU',
      width: '100px',
      nowrap: true,
      render: (book) => (
        <code style={{ fontSize: '0.8rem', background: '#f1f5f9', padding: '3px 6px', borderRadius: 4 }}>
          {book.sku}
        </code>
      ),
    },
    {
      key: 'title',
      title: 'Thông tin sách',
      render: (book) => {
        const categoryNames = (book.categories || [])
          .map((category) => category.name)
          .filter(Boolean);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <img
              src={resolveMediaUrl(book.coverUrl) || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100'}
              alt={book.title}
              style={{
                width: 42,
                height: 58,
                objectFit: 'cover',
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                flexShrink: 0,
                background: '#f8fafc',
              }}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=100';
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.875rem', lineHeight: 1.35, marginBottom: 3 }}>
                {book.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Tác giả: <strong>{book.authorName}</strong>
                {categoryNames.length > 0 && ` · ${categoryNames.join(', ')}`}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'price',
      title: 'Giá bán',
      width: '120px',
      align: 'right',
      nowrap: true,
      render: (book) => (
        <strong style={{ color: '#0f172a' }}>{Number(book.price).toLocaleString('vi-VN')} đ</strong>
      ),
    },
    {
      key: 'stock',
      title: 'Tồn kho',
      width: '90px',
      align: 'center',
      render: (book) => (
        <span style={{ fontWeight: 700, color: book.stock > 0 ? '#166534' : '#dc2626' }}>
          {book.stock}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '115px',
      align: 'center',
      render: (book) => {
        const isBookActive = book.active ?? book.isActive ?? true;
        return (
          <CrudStatusBadge tone={isBookActive ? 'success' : 'danger'}>
            {isBookActive ? 'Đang bán' : 'Ngừng bán'}
          </CrudStatusBadge>
        );
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '150px',
      align: 'center',
      render: (book) => (
        <CrudActions>
          {(book.active ?? book.isActive ?? true) && (
            <>
              <CrudActionButton preset="view" title="Xem chi tiết" onClick={() => openDetail(book)} />
              <CrudActionButton preset="edit" title="Chỉnh sửa" onClick={() => openEdit(book)} />
            </>
          )}
          <CrudSwitch
            checked={book.active ?? book.isActive ?? true}
            label={(book.active ?? book.isActive ?? true) ? 'Tắt bán sách' : 'Bật bán sách'}
            onChange={() => toggleBookActive(book)}
            disabled={togglingId === book.id}
          />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title="Quản lý sách"
      description="Quản lý danh mục sách, giá bán, tồn kho và trạng thái mở bán."
      primaryAction={{ label: 'Thêm sách mới', icon: Plus, onClick: openCreate }}
      error={error}
    >
      <CrudToolbar
        searchValue={filters.keyword}
        onSearchChange={(val) => setFilter('keyword', val)}
        searchPlaceholder="Tìm theo tên sách, SKU hoặc ISBN..."
        onRefresh={reload}
        refreshing={loading}
        totalElements={pageData.totalElements}
        totalLabel="cuốn sách"
      >
        <select value={filters.stockStatus} onChange={(e) => setFilter('stockStatus', e.target.value)}>
          <option value="">Tất cả tồn kho</option>
          <option value="IN_STOCK">Còn hàng (&gt; 0)</option>
          <option value="OUT">Hết hàng (= 0)</option>
        </select>
      </CrudToolbar>

      <CrudTable
        columns={columns}
        rows={books}
        rowClassName={(book) => ((book.active ?? book.isActive ?? true) ? '' : 'is-inactive')}
        loading={loading}
        emptyText="Chưa có cuốn sách nào."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="cuốn sách"
      />

      {/* Modal chi tiết */}
      <CrudModal
        open={modal?.type === 'detail'}
        onClose={() => setModal(null)}
        title="Chi tiết sách"
        size="md"
      >
        {modal?.book && (
          <div style={{ display: 'flex', gap: 18 }}>
            <img
              src={resolveMediaUrl(modal.book.coverUrl) || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=140'}
              alt={modal.book.title}
              style={{ width: 90, height: 124, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0', flexShrink: 0 }}
            />
            <div style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#334155' }}>
              <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>{modal.book.title}</h3>
              <div>SKU: <code>{modal.book.sku}</code> {modal.book.isbn ? `· ISBN: ${modal.book.isbn}` : ''}</div>
              <div>Tác giả: <strong>{modal.book.authorName}</strong></div>
              <div>Danh mục: <strong>{(modal.book.categories || []).map((category) => category.name).join(', ') || 'Chưa có'}</strong></div>
              <div>Giá bán: <strong style={{ color: 'var(--primary)' }}>{Number(modal.book.price).toLocaleString('vi-VN')} đ</strong></div>
              <div>Tồn kho: <strong>{modal.book.stock}</strong> cuốn</div>
              <div>
                Trạng thái:{' '}
                <CrudStatusBadge tone={(modal.book.active ?? modal.book.isActive ?? true) ? 'success' : 'danger'}>
                  {(modal.book.active ?? modal.book.isActive ?? true) ? 'Đang bán' : 'Ngừng bán'}
                </CrudStatusBadge>
              </div>
              {modal.book.description && (
                <p style={{ marginTop: 10, color: '#475569' }}>{modal.book.description}</p>
              )}
            </div>
          </div>
        )}
      </CrudModal>

      {/* Modal thêm / sửa */}
      <CrudModal
        open={modal?.type === 'form'}
        onClose={() => setModal(null)}
        title={modal?.book ? 'Chỉnh sửa sách' : 'Thêm sách mới'}
        size="lg"
        onSubmit={save}
        saving={saving}
        submitLabel="Lưu cuốn sách"
        cancelLabel="Hủy"
        submitDisabled={(form.categoryIds || []).length === 0}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {!modal?.book && (
            <label>
              Mã SKU *
              <input
                required
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="VD: BOOK-001"
              />
            </label>
          )}
          <label style={{ gridColumn: modal?.book ? '1 / -1' : 'auto' }}>
            Tên sách *
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Nhập tên sách..."
            />
          </label>
          <label>
            Mã ISBN
            <input
              value={form.isbn || ''}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              disabled={Boolean(modal?.book)}
              placeholder="Mã ISBN (tùy chọn)"
            />
          </label>
          <label>
            Tác giả *
            <input
              required
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              placeholder="Tên tác giả"
            />
          </label>
          <div style={{ gridColumn: '1 / -1' }}>
            <div style={{ marginBottom: 8, color: '#334155', fontSize: '0.82rem', fontWeight: 700 }}>
              Danh mục * (chọn một hoặc nhiều)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {categories.map((category) => {
                const selected = (form.categoryIds || []).map(String).includes(String(category.id));
                return (
                  <label className="crud-check" key={category.id} style={{ margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={(event) => {
                        setForm((current) => {
                          const currentIds = (current.categoryIds || []).map(String);
                          const nextIds = event.target.checked
                            ? [...currentIds, String(category.id)]
                            : currentIds.filter((id) => id !== String(category.id));
                          return { ...current, categoryIds: nextIds };
                        });
                      }}
                    />
                    {category.name}
                  </label>
                );
              })}
            </div>
            {(form.categoryIds || []).length === 0 && (
              <small style={{ display: 'block', marginTop: 6, color: '#b91c1c' }}>
                Chọn ít nhất một danh mục.
              </small>
            )}
          </div>
          <label>
            Nhà xuất bản
            <input
              value={form.publisherName || ''}
              onChange={(e) => setForm({ ...form, publisherName: e.target.value })}
              placeholder="Tên nhà xuất bản"
            />
          </label>
          <label>
            Giá bán (VNĐ) *
            <input
              type="number"
              required
              min="0"
              step="1000"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </label>
          <label>
            Giá gốc cũ (VNĐ)
            <input
              type="number"
              min="0"
              step="1000"
              value={form.oldPrice || ''}
              onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
            />
          </label>
          <label>
            Năm xuất bản
            <input
              type="number"
              value={form.publishedYear || ''}
              onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
            />
          </label>
          <label>
            Số trang
            <input
              type="number"
              value={form.pageCount || ''}
              onChange={(e) => setForm({ ...form, pageCount: e.target.value })}
            />
          </label>
        </div>

        <div style={{ marginTop: 4, marginBottom: 12, padding: 14, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {form.coverUrl ? (
              <img
                src={resolveMediaUrl(form.coverUrl)}
                alt="Xem trước ảnh bìa"
                style={{ width: 52, height: 72, objectFit: 'cover', borderRadius: 6, border: '1px solid #cbd5e1', flexShrink: 0 }}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : (
              <div style={{ width: 52, height: 72, background: '#e2e8f0', borderRadius: 6, display: 'grid', placeItems: 'center', fontSize: '0.65rem', color: '#64748b', textAlign: 'center', flexShrink: 0 }}>
                Chưa có ảnh
              </div>
            )}
            <div style={{ flex: 1 }}>
              <label style={{ margin: 0, fontWeight: 700, fontSize: '0.8125rem' }}>
                Tải lên ảnh bìa sách
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => uploadImage(e.target.files?.[0])}
                  style={{ marginTop: 6 }}
                />
              </label>
              <input
                required
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                placeholder="Đường dẫn URL ảnh bìa"
                style={{ marginTop: 8 }}
              />
            </div>
          </div>
        </div>

        <label>
          Ảnh sách phụ (mỗi URL một dòng)
          <textarea
            value={form.images}
            onChange={(e) => setForm({ ...form, images: e.target.value })}
            placeholder="https://... (mỗi ảnh một dòng)"
          />
        </label>

        <label>
          Mô tả nội dung sách
          <textarea
            value={form.description || ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Tóm tắt nội dung cuốn sách..."
          />
        </label>

      </CrudModal>
    </CrudPage>
  );
}
