import { request } from '../../../../shared/api/http';

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

function authJson(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

/** US19-API01 – Danh sách khách hàng */
export async function listCustomers(token, { keyword, status, page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (keyword) params.set('keyword', keyword);
  if (status) params.set('status', status);
  const res = await request(`/admin/customers?${params}`, { headers: auth(token) });
  const list = res?.content || res?.data || (Array.isArray(res) ? res : []);
  return {
    data: list,
    content: list,
    currentPage: res?.page ?? 0,
    totalPages: res?.totalPages || 1,
    totalElements: res?.totalElements ?? list.length,
  };
}

/** US19-API02 – Hồ sơ chi tiết khách hàng */
export function getCustomer(token, customerId) {
  return request(`/admin/customers/${customerId}`, { headers: auth(token) });
}

/** US19-API03 – Lịch sử đơn hàng của khách hàng */
export async function getCustomerOrders(token, customerId, { page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  const res = await request(`/admin/customers/${customerId}/orders?${params}`, { headers: auth(token) });
  const list = res?.content || res?.data || (Array.isArray(res) ? res : []);
  return {
    data: list,
    content: list,
    currentPage: res?.page ?? 0,
    totalPages: res?.totalPages || 1,
    totalElements: res?.totalElements ?? list.length,
  };
}

/** Tạo khách hàng mới */
export function createCustomer(token, body) {
  return request('/admin/customers', {
    method: 'POST',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** Cập nhật thông tin khách hàng */
export function updateCustomer(token, customerId, body) {
  return request(`/admin/customers/${customerId}`, {
    method: 'PUT',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** Khóa / mở khóa tài khoản khách hàng */
export function changeCustomerStatus(token, customerId, body) {
  return request(`/admin/customers/${customerId}/status`, {
    method: 'PUT',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** Xóa khách hàng (soft delete) */
export function deleteCustomer(token, customerId) {
  return request(`/admin/customers/${customerId}`, {
    method: 'DELETE',
    headers: auth(token),
  });
}
