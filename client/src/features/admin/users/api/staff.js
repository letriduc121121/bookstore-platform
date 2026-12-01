import { request } from '../../../../shared/api/http';

function authJson(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

function auth(token) {
  return { Authorization: `Bearer ${token}` };
}

/** US18-API01 – Danh sách nhân viên */
export async function listStaff(token, { keyword, permission, status, page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (keyword) params.set('keyword', keyword);
  if (permission) params.set('permission', permission);
  if (status) params.set('status', status);
  const res = await request(`/admin/staff?${params}`, { headers: auth(token) });
  let list = res?.content || res?.data || (Array.isArray(res) ? res : []);
  if (permission) {
    list = list.filter((s) => Array.isArray(s.permissions) && s.permissions.includes(permission));
  }
  return {
    data: list,
    content: list,
    currentPage: res?.page ?? 0,
    totalPages: res?.totalPages || 1,
    totalElements: res?.totalElements ?? list.length,
  };
}

/** US18-API02 – Chi tiết nhân viên */
export function getStaff(token, staffId) {
  return request(`/admin/staff/${staffId}`, { headers: auth(token) });
}

/** US18-API03 – Tạo nhân viên */
export function createStaff(token, body) {
  return request('/admin/staff', {
    method: 'POST',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** US18-API04 – Cập nhật thông tin nhân viên */
export function updateStaff(token, staffId, body) {
  return request(`/admin/staff/${staffId}`, {
    method: 'PUT',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** US18-API05 – Cập nhật quyền nhân viên */
export function updateStaffPermissions(token, staffId, body) {
  return request(`/admin/staff/${staffId}/permissions`, {
    method: 'PUT',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** US18-API06 – Khóa / mở khóa tài khoản nhân viên */
export function changeStaffStatus(token, staffId, body) {
  return request(`/admin/staff/${staffId}/status`, {
    method: 'PUT',
    headers: authJson(token),
    body: JSON.stringify(body),
  });
}

/** Xóa nhân viên (soft delete) */
export function deleteStaff(token, staffId) {
  return request(`/admin/staff/${staffId}`, {
    method: 'DELETE',
    headers: auth(token),
  });
}

/** US18-API07 – Reset mật khẩu */
export function resetStaffPassword(token, staffId, reason) {
  return request(`/admin/staff/${staffId}/password-reset`, {
    method: 'POST',
    headers: authJson(token),
    body: JSON.stringify({ reason }),
  });
}
