import React, { useState } from 'react';
import { X, BookOpen } from 'lucide-react';

export default function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div style={{
      backgroundColor: '#0d2822',
      color: '#e5e7eb',
      fontSize: '0.8125rem',
      padding: '7px 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      fontWeight: 500,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <BookOpen size={14} color="#f59e0b" />
        <span>Chào mừng đến với nhà sách trực tuyến Spring Book — Giao hàng toàn quốc</span>
      </div>
      <button
        onClick={() => setVisible(false)}
        aria-label="Đóng thông báo"
        style={{
          position: 'absolute',
          right: '16px',
          color: '#9ca3af',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <X size={15} />
      </button>
    </div>
  );
}
