import { request } from '../../../shared/api/http';

function authHeaders(token, extra = {}) {
  return token ? { Authorization: `Bearer ${token}`, ...extra } : { ...extra };
}

// ==========================================
// API DÀNH CHO KHÁCH HÀNG & GUEST (/api/v1/chat)
// ==========================================

/** Lấy hoặc tạo phòng chat đang OPEN của khách */
export function getOrCreateCustomerConversation(token) {
  return request('/chat/conversation', {
    headers: authHeaders(token),
  });
}

/** Lấy lịch sử tin nhắn của cuộc trò chuyện */
export function getCustomerMessages(token, conversationId) {
  return request(`/chat/conversation/${encodeURIComponent(conversationId)}/messages`, {
    headers: authHeaders(token),
  });
}

/** Gửi tin nhắn */
export function sendCustomerMessage(token, conversationId, { content, clientMessageId }) {
  return request(`/chat/conversation/${encodeURIComponent(conversationId)}/messages`, {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ content, clientMessageId }),
  });
}

/** Đánh dấu đã đọc */
export function markCustomerRead(token, conversationId) {
  return request(`/chat/conversation/${encodeURIComponent(conversationId)}/read`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

/** Đóng cuộc trò chuyện */
export function closeCustomerConversation(token, conversationId) {
  return request(`/chat/conversation/${encodeURIComponent(conversationId)}/close`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

// ==========================================
// API DÀNH CHO NHÂN VIÊN STAFF (/api/v1/staff/chat)
// ==========================================

/** Lấy danh sách hội thoại chờ tiếp nhận */
export function getWaitingConversations(token) {
  return request('/staff/chat/conversations/waiting', {
    headers: authHeaders(token),
  });
}

/** Lấy danh sách hội thoại nhân viên đang hỗ trợ */
export function getMyConversations(token) {
  return request('/staff/chat/conversations/my', {
    headers: authHeaders(token),
  });
}

/** Tiếp nhận cuộc trò chuyện */
export function claimConversation(token, conversationId) {
  return request(`/staff/chat/conversations/${encodeURIComponent(conversationId)}/claim`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

/** Lấy tin nhắn dành cho staff */
export function getStaffMessages(token, conversationId) {
  return request(`/staff/chat/conversations/${encodeURIComponent(conversationId)}/messages`, {
    headers: authHeaders(token),
  });
}

/** Staff gửi tin nhắn */
export function sendStaffMessage(token, conversationId, { content, clientMessageId }) {
  return request(`/staff/chat/conversations/${encodeURIComponent(conversationId)}/messages`, {
    method: 'POST',
    headers: authHeaders(token, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ content, clientMessageId }),
  });
}

/** Staff đánh dấu đã đọc */
export function markStaffRead(token, conversationId) {
  return request(`/staff/chat/conversations/${encodeURIComponent(conversationId)}/read`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}

/** Staff đóng cuộc trò chuyện */
export function closeStaffConversation(token, conversationId) {
  return request(`/staff/chat/conversations/${encodeURIComponent(conversationId)}/close`, {
    method: 'PUT',
    headers: authHeaders(token),
  });
}
