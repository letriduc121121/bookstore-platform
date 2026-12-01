import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  return { Authorization: `Bearer ${token}`, ...extra };
}

/** Lấy giỏ hàng của user đang đăng nhập */
export function getCart(token) {
  return request('/cart', { headers: authHeaders(token) });
}

/** Thêm sách vào giỏ */
export function addToCart(token, { bookId, quantity = 1 }) {
  return request('/cart/items', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ bookId: Number(bookId), quantity: Number(quantity) }),
  });
}

/** Cập nhật số lượng của một mục trong giỏ */
export function updateCartQuantity(token, itemId, quantity) {
  return request(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ quantity: Number(quantity) }),
  });
}

/** Xoá một mục khỏi giỏ */
export function removeCartItem(token, itemId) {
  return request(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}

/** Xoá toàn bộ giỏ hàng */
export function clearCart(token) {
  return request('/cart', {
    method: 'DELETE',
    headers: authHeaders(token),
  });
}
