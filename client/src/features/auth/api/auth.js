import { request } from '../../../shared/api/http';

function postJson(path, body, guestToken) {
  return request(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(guestToken ? { Authorization: 'Bearer ' + guestToken } : {}),
    },
    body: JSON.stringify(body),
  });
}

export const register = (details, guestToken) => postJson('/auth/register', details, guestToken);

export function login(identifier, password, guestToken) {
  return postJson('/auth/login', { identifier, password }, guestToken);
}
export function googleLogin(idToken) {
  return postJson('/auth/google', { idToken });
}

export function loginAsGuest() {
  return request('/auth/guest', { method: 'POST' });
}

export function getCurrentUser(token) {
  return request('/users/me', { headers: { Authorization: `Bearer ${token}` } });
}

export function logout(token) {
  return request('/auth/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
}

export function forgotPassword(email) {
  return postJson('/auth/forgot-password', { email });
}

export function resetPassword(payload) {
  return postJson('/auth/reset-password', payload);
}
