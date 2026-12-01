import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  if (!token) return extra;
  return { Authorization: `Bearer ${token}`, ...extra };
}

/** Danh sách danh mục có phân trang từ backend (10 bản ghi/trang). */
export async function listCategories(token, filters = {}) {
  const params = new URLSearchParams({
    page: String(filters.page ?? 0),
    size: String(filters.size ?? 10),
  });
  if (filters.keyword && filters.keyword.trim()) {
    params.set('keyword', filters.keyword.trim());
  }
  const res = await request(`/categories/paged?${params}`, { headers: authHeaders(token) });
  const content = res?.content || res?.data || [];
  return {
    content,
    data: content,
    page: res?.page ?? 0,
    currentPage: res?.page ?? 0,
    size: res?.size ?? Number(filters.size ?? 10),
    totalPages: Math.max(1, res?.totalPages || 1),
    totalElements: res?.totalElements ?? content.length,
  };
}

/** Lấy toàn bộ danh mục (dùng cho dropdown chọn danh mục). */
export async function listAllCategories(token) {
  const res = await request('/categories', { headers: authHeaders(token) });
  return Array.isArray(res) ? res : (res?.content || res?.data || []);
}

export const createCategory = (token, body) =>
  request('/categories', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });

export const updateCategory = (token, id, body) =>
  request(`/categories/${id}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });

export const deleteCategory = (token, id) =>
  request(`/categories/${id}`, { method: 'DELETE', headers: authHeaders(token) });
