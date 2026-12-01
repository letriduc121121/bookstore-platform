// Trang này đã được gộp vào InventoryPage. Giữ file để tránh lỗi import trong App.jsx.
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function StockDocumentsPage() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/dashboard/inventory', { replace: true }); }, [navigate]);
  return null;
}
