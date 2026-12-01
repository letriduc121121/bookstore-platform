import { request } from '../../../shared/api/http';

export const getStoreCategories = () => request('/categories');

export function getStoreBooks(filters = {}) {
  const params = new URLSearchParams({ page: String(filters.page ?? 0), size: String(filters.size ?? 10) });
  for (const key of ['keyword', 'categoryId', 'minPrice', 'maxPrice', 'minRating', 'sort']) {
    if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') params.set(key, String(filters[key]));
  }
  if (filters.inStock) params.set('inStock', 'true');
  return request(`/books?${params}`).then((res) => {
    // res là PageResponse: { content, page, totalElements, totalPages, ... }
    const raw = Array.isArray(res) ? res : (res?.content || []);
    return {
      data: raw.map(normalizeBook),
      page: res?.page ?? 0,
      totalElements: res?.totalElements ?? raw.length,
      totalPages: res?.totalPages ?? 1,
    };
  });
}

export const getStoreBook = (id) =>
  request(`/books/${encodeURIComponent(id)}`).then(normalizeBook);

export const getStoreBookReviews = (id, page = 0, size = 10) =>
  request(`/books/${encodeURIComponent(id)}/reviews?page=${page}&size=${size}`);

// Chuẩn hoá field từ backend (authorName) sang field frontend dùng (author)
function normalizeBook(b) {
  if (!b) return b;
  return {
    ...b,
    author: b.author ?? b.authorName ?? '',
    coverUrl: b.coverUrl ?? (b.images && b.images[0]) ?? null,
  };
}