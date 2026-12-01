import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  return { Authorization: `Bearer ${token}`, ...extra };
}

/** Tạo đơn hàng mới (Checkout) */
export function createOrder(token, payload) {
  return request('/orders', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
}

/** Lấy danh sách đơn hàng của người dùng hiện tại */
export function getMyOrders(token, { page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  return request(`/orders?${params}`, { headers: authHeaders(token) });
}

/** Xem chi tiết một đơn hàng theo numeric ID */
export function getOrder(token, id) {
  return request(`/orders/${encodeURIComponent(id)}`, { headers: authHeaders(token) });
}

/** Xem chi tiết một đơn hàng theo orderCode (VD: ORD-20250710-000001) */
export function getOrderByCode(token, orderCode) {
  return request(`/orders/code/${encodeURIComponent(orderCode)}`, { headers: authHeaders(token) });
}

/** Theo dõi tiến trình / tracking đơn hàng theo numeric ID */
export function getOrderTracking(token, id) {
  return request(`/orders/${encodeURIComponent(id)}/tracking`, { headers: authHeaders(token) });
}

/** Theo dõi tiến trình / tracking đơn hàng theo orderCode */
export function getOrderTrackingByCode(token, orderCode) {
  return request(`/orders/code/${encodeURIComponent(orderCode)}/tracking`, { headers: authHeaders(token) });
}

/** Tra cứu đơn hàng công khai theo orderCode + SĐT hoặc Email (không cần JWT) */
export function lookupOrderPublic(orderCode, contact) {
  const params = new URLSearchParams({
    orderCode: String(orderCode).trim(),
    contact: String(contact).trim(),
  });
  return request(`/orders/lookup?${params}`);
}

/** Khách hàng huỷ đơn hàng khi còn PENDING */
export function cancelOrder(token, id) {
  return request(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

/** Nhân viên/Admin lấy danh sách đơn hàng hệ thống */
export function getStaffOrders(token, { status, keyword, page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (status && status !== 'ALL') params.set('status', status);
  if (keyword && keyword.trim()) params.set('keyword', keyword.trim());
  return request(`/staff/orders?${params}`, { headers: authHeaders(token) });
}

/** Nhân viên/Admin xem chi tiết một đơn hàng */
export function getStaffOrder(token, id) {
  return request(`/staff/orders/${encodeURIComponent(id)}`, { headers: authHeaders(token) });
}

/** Nhân viên/Admin cập nhật trạng thái đơn hàng */
export function updateOrderStatus(token, id, status) {
  return request(`/orders/${encodeURIComponent(id)}/status`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status }),
  });
}

/** Thanh toán giả lập (Mock Payment) */
export function mockPayment(token, { orderId, paymentMethod = 'MOCK_BANKING', status = 'SUCCESS' }) {
  return request('/payments/mock', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ orderId: Number(orderId), paymentMethod, status }),
  });
}
