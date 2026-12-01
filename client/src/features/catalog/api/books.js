import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  if (!token) return extra;
  return { Authorization: `Bearer ${token}`, ...extra };
}

export async function listBooks(token, filters = {}) {
  const params = new URLSearchParams({ page: String(filters.page ?? 0), size: String(filters.size ?? 10) });
  if (filters.keyword) params.set('keyword', filters.keyword);
  if (filters.categoryId) params.set('categoryId', String(filters.categoryId));
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.stockStatus === 'IN_STOCK') params.set('inStock', 'true');
  else if (filters.stockStatus === 'OUT') params.set('inStock', 'false');
  const endpoint = filters.includeInactive ? '/books/admin' : '/books';
  const res = await request(`${endpoint}?${params}`, { headers: authHeaders(token) });
  return {
    data: res?.content || res?.data || [],
    currentPage: res?.page ?? 0,
    totalPages: res?.totalPages || 1,
    totalElements: res?.totalElements || 0,
  };
}

export const getBook = (token, id) =>
  request(`/books/${id}`, { headers: authHeaders(token) });

export const createBook = (token, body) =>
  request('/books', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });

export const updateBook = (token, id, body) =>
  request(`/books/${id}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  });

export const deleteBook = (token, id) =>
  request(`/books/${id}`, { method: 'DELETE', headers: authHeaders(token) });

export const uploadBookImage = (token, file) => {
  const form = new FormData();
  form.append('file', file);
  return request('/media/upload', { method: 'POST', headers: authHeaders(token), body: form });
};
