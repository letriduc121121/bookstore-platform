import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  return { Authorization: `Bearer ${token}`, ...extra };
}

export function getMyProfile(token) {
  return request('/users/me', { headers: authHeaders(token) });
}

export function updateMyProfile(token, payload) {
  return request('/users/me', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
}

export function uploadMyAvatar(token, file) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/media/upload', {
    method: 'POST',
    headers: authHeaders(token),
    body: formData,
  });
}

export function getMyAddresses(token) {
  return request('/users/me/addresses', { headers: authHeaders(token) }).catch(() => []);
}

export function createAddress(token, payload) {
  return request('/users/me/addresses', {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).catch(() => null);
}

export function updateAddress(token, addressId, payload) {
  return request(`/users/me/addresses/${encodeURIComponent(addressId)}`, {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).catch(() => null);
}

export function deleteAddress(token, addressId) {
  return request(`/users/me/addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  }).catch(() => null);
}

export function changeMyPassword(token, payload) {
  return request('/users/me/password', {
    method: 'PUT',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
}

export function getMyEmails(token, { page = 0, size = 10 } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  return request(`/users/me/emails?${params}`, { headers: authHeaders(token) });
}

export function getUnreadEmailCount(token) {
  return request('/users/me/emails/unread-count', { headers: authHeaders(token) });
}

export function markEmailRead(token, emailId) {
  return request(`/users/me/emails/${encodeURIComponent(emailId)}/read`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

export function markAllEmailsRead(token) {
  return request('/users/me/emails/read-all', {
    method: 'PUT',
    headers: authHeaders(token),
  });
}
