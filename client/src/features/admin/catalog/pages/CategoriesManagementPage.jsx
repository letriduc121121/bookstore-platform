import React, { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../auth/context/AuthContext';
import { useFeedback } from '../../../../shared/context/FeedbackProvider';
import {
  createCategory,
  listCategories,
  updateCategory,
} from '../../../catalog/api/categories';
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

const emptyCategory = { name: '', description: '', active: true };

export default function CategoriesManagementPage() {
  const { token } = useAuth();
  const { notify } = useFeedback();

  const fetcher = useCallback(
    (params) => listCategories(token, params),
    [token],
  );

  const {
    filters,
    setFilter,
    setPage,
    reload,
    pageData,
    rows: categories,
    loading,
    error,
    setError,
  } = useCrudPagination(fetcher, { keyword: '' }, {
    enabled: Boolean(token),
    onError: (msg) => notify('error', msg),
  });

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const openCreate = () => {
    setForm(emptyCategory);
    setModal({});
  };

  const openEdit = (category) => {
    setForm({
      name: category.name,
      description: category.description || '',
      active: category.active ?? true,
    });
    setModal(category);
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description?.trim() || null,
      active: form.active,
    };
    try {
      if (modal.id) {
        await updateCategory(token, modal.id, payload);
        notify('success', 'Đã cập nhật danh mục thành công.');
      } else {
        await createCategory(token, payload);
        notify('success', 'Đã thêm danh mục mới thành công.');
      }
      setModal(null);
      reload();
    } catch (e) {
      setError(e.message);
      notify('error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (category) => {
    const active = category.active === false;
    setTogglingId(category.id);
    try {
      await updateCategory(token, category.id, {
        name: category.name,
        description: category.description || null,
        active,
      });
      notify('success', active ? 'Đã bật danh mục.' : 'Đã tắt danh mục.');
      reload();
    } catch (e) {
      setError(e.message);
      notify('error', e.message);
    } finally {
      setTogglingId(null);
    }
  };

  const columns = [
    {
      key: 'id',
      title: 'ID',
      width: '75px',
      render: (category) => <span style={{ color: '#64748b', fontWeight: 600 }}>#{category.id}</span>,
    },
    {
      key: 'name',
      title: 'Tên danh mục',
      width: '240px',
      render: (category) => <strong style={{ color: '#0f172a' }}>{category.name}</strong>,
    },
    {
      key: 'description',
      title: 'Mô tả',
      render: (category) => <span style={{ color: '#475569' }}>{category.description || '—'}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      width: '130px',
      align: 'center',
      render: (category) => (
        <CrudStatusBadge
          tone={category.active === false ? 'danger' : 'success'}
        >
          {category.active === false ? 'Ngừng hoạt động' : 'Hoạt động'}
        </CrudStatusBadge>
      ),
    },
    {
      key: 'actions',
      title: 'Thao tác',
      width: '120px',
      align: 'center',
      render: (category) => (
        <CrudActions>
          <CrudActionButton
            preset="edit"
            title="Sửa danh mục"
            onClick={() => openEdit(category)}
          />
          <CrudSwitch
            checked={category.active !== false}
            label={category.active === false ? 'Bật danh mục' : 'Tắt danh mục'}
            onChange={() => toggleActive(category)}
            disabled={togglingId === category.id}
          />
        </CrudActions>
      ),
    },
  ];

  return (
    <CrudPage
      title="Quản lý danh mục sách"
      description="Thêm, sửa và xóa mềm các thể loại sách trong hệ thống."
      primaryAction={{ label: 'Thêm danh mục', icon: Plus, onClick: openCreate }}
      error={error}
    >
      <CrudToolbar
        searchValue={filters.keyword}
        onSearchChange={(val) => setFilter('keyword', val)}
        searchPlaceholder="Tìm kiếm theo tên hoặc mô tả danh mục..."
        onRefresh={reload}
        refreshing={loading}
        totalElements={pageData.totalElements}
        totalLabel="danh mục"
      />

      <CrudTable
        columns={columns}
        rows={categories}
        rowClassName={(category) => (category.active === false ? 'is-inactive' : '')}
        loading={loading}
        emptyText="Chưa có danh mục nào."
        pagination={pageData}
        onPageChange={setPage}
        itemLabel="danh mục"
      />

      <CrudModal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        title={modal?.id ? 'Sửa danh mục' : 'Thêm danh mục mới'}
        size="sm"
        onSubmit={save}
        saving={saving}
        submitLabel="Lưu danh mục"
        cancelLabel="Hủy"
      >
        <label>
          Tên danh mục *
          <input
            required
            minLength="2"
            maxLength="100"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="VD: Văn học, Kinh tế, Thiếu nhi..."
          />
        </label>

        <label>
          Mô tả danh mục
          <textarea
            maxLength="500"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Mô tả tóm tắt về danh mục sách này..."
          />
        </label>

        <label>
          Trạng thái
          <select
            value={form.active ? 'true' : 'false'}
            onChange={(event) => setForm({ ...form, active: event.target.value === 'true' })}
          >
            <option value="true">Hoạt động</option>
            <option value="false">Ngừng hoạt động</option>
          </select>
        </label>
      </CrudModal>
    </CrudPage>
  );
}
