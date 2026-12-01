import { request } from '../../../../shared/api/http';

const BASE = '/inventory';

// GET /inventory?keyword=&belowThreshold=&page=&size=
export const listInventory = (token, { keyword = '', belowThreshold, page = 0, size = 10 } = {}) => {
  const params = new URLSearchParams({ page, size });
  if (keyword) params.set('keyword', keyword);
  if (belowThreshold !== undefined && belowThreshold !== '') params.set('belowThreshold', belowThreshold);
  return request(`${BASE}?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// POST /inventory/import — { items: [{ bookId, quantity }], note }
export const importStock = (token, body) =>
  request(`${BASE}/import`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

// POST /inventory/export  — { bookId, quantity, note }

// POST /inventory/open-sale  — { bookId, quantity, note }

// POST /inventory/close-sale  — { bookId, quantity, note }

// PUT /inventory/{id}/adjust  — { quantity, minThreshold, note }
export const adjustStock = (token, inventoryId, body) =>
  request(`${BASE}/${inventoryId}/adjust`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

// GET /inventory/{id}/transactions?page=&size=
export const listTransactions = (token, inventoryId, { type = '', page = 0, size = 10 } = {}) => {
  const params = new URLSearchParams({ page, size });
  if (type) params.set('type', type);
  return request(`${BASE}/${inventoryId}/transactions?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};
