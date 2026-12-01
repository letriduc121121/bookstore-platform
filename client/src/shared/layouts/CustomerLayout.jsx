import React from 'react';
import { Outlet } from 'react-router-dom';
import AnnouncementBar from '../components/customer/AnnouncementBar';
import CustomerHeader from '../components/customer/CustomerHeader';
import CustomerNav from '../components/customer/CustomerNav';
import CustomerFooter from '../components/customer/CustomerFooter';
import ChatWidget from '../../features/chat/components/ChatWidget';

export default function CustomerLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AnnouncementBar />
      <CustomerHeader />
      <CustomerNav />

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <CustomerFooter />

      {/* Bong bóng chat trực tuyến cho Khách vãng lai & Khách hàng */}
      <ChatWidget />
    </div>
  );
}
