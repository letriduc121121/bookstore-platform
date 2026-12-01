import { request } from '../../../../shared/api/http';

export function getAdminDashboard(token, { fromDate, toDate, groupBy = 'DAY' } = {}) {
  const params = new URLSearchParams({ groupBy });
  if (fromDate) params.set('fromDate', fromDate);
  if (toDate) params.set('toDate', toDate);
  return request(`/admin/dashboard?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}
