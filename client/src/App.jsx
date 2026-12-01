import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, PERMISSIONS, ROLES } from './features/auth/context/AuthContext';
import RequireRole from './features/auth/components/RequireRole';
import CustomerLayout from './shared/layouts/CustomerLayout';
import AdminLayout from './shared/layouts/AdminLayout';
import AuthLayout from './features/auth/layouts/AuthLayout';
import HomePage from './features/catalog/pages/HomePage/HomePage';
import BooksCatalogPage from './features/catalog/pages/BooksCatalogPage/BooksCatalogPage';
import BookDetailPage from './features/catalog/pages/BookDetailPage/BookDetailPage';
import CartPage from './features/cart/pages/CartPage/CartPage';
import CheckoutPage from './features/checkout/pages/CheckoutPage/CheckoutPage';
import OrderTrackingPage from './features/orders/pages/OrderTrackingPage/OrderTrackingPage';
import AccountPage from './features/account/pages/AccountPage/AccountPage';
import BlogPage from './features/blog/pages/BlogPage/BlogPage';
import LoginPage from './features/auth/pages/LoginPage/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage/RegisterPage';
import ForgotPasswordPage from './features/auth/pages/ForgotPasswordPage/ForgotPasswordPage';
import DashboardPage from './features/admin/dashboard/pages/DashboardPage/DashboardPage';
import OrdersManagementPage from './features/admin/orders/pages/OrdersManagementPage';
import InventoryPage from './features/admin/inventory/pages/InventoryPage';
import StockDocumentsPage from './features/admin/inventory/pages/StockDocumentsPage';
import PostsManagementPage from './features/admin/blog/pages/PostsManagementPage';
import ReviewsModerationPage from './features/admin/reviews/pages/ReviewsModerationPage';
import BooksManagementPage from './features/admin/catalog/pages/BooksManagementPage';
import CategoriesManagementPage from './features/admin/catalog/pages/CategoriesManagementPage';
import StaffPermissionsPage from './features/admin/users/pages/StaffPermissionsPage';
import CustomersManagementPage from './features/admin/users/pages/CustomersManagementPage';
import VouchersManagementPage from './features/admin/vouchers/pages/VouchersManagementPage';
import SettingsManagementPage from './features/admin/settings/pages/SettingsManagementPage';
import AdminChatPage from './features/admin/chat/pages/AdminChatPage';
import { FeedbackProvider } from './shared/context/FeedbackProvider';
import { CartProvider } from './shared/context/CartContext';
import CartDrawer from './shared/components/customer/CartDrawer';

export default function App() {
  return (
    <FeedbackProvider><AuthProvider><CartProvider>
      <BrowserRouter>
        <Routes>
          {/* 1. KHÁCH VÃNG LAI & KHÁCH HÀNG */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksCatalogPage />} />
            <Route path="/books/:bookId" element={<BookDetailPage />} />
            <Route path="/category/:slug" element={<BooksCatalogPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:postId" element={<BlogPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders/lookup" element={<OrderTrackingPage />} />
            <Route path="/orders/:orderCode/tracking" element={<OrderTrackingPage />} />
            <Route path="/orders/:orderCode/confirmation" element={<OrderTrackingPage />} />

            {/* TÀI KHOẢN KHÁCH HÀNG */}
            <Route element={<RequireRole allowed={[ROLES.CUSTOMER]} />}>
              <Route path="/account" element={<AccountPage key="profile" />} />
              <Route path="/orders" element={<AccountPage key="orders" defaultTab="orders" />} />
            </Route>
            <Route element={<RequireRole allowed={[ROLES.CUSTOMER, ROLES.STAFF, ROLES.ADMIN]} />}>
              <Route path="/notifications" element={<AccountPage key="notifications" defaultTab="notifications" />} />
            </Route>
          </Route>

          {/* 2. AUTH ROUTES */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* 3. STAFF & ADMIN PORTAL (US14-US24) */}
          <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} />}>
            <Route path="/dashboard" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.ORDER_MANAGE]} />}>
                <Route path="orders" element={<OrdersManagementPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.CHAT_MANAGE]} />}>
                <Route path="chat" element={<AdminChatPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.WAREHOUSE_MANAGE]} />}>
                <Route path="inventory" element={<InventoryPage />} />
                <Route path="stock-documents" element={<StockDocumentsPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.POST_MANAGE]} />}>
                <Route path="posts" element={<PostsManagementPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.REVIEW_MODERATE]} />}>
                <Route path="reviews" element={<ReviewsModerationPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN, ROLES.STAFF]} anyPermissions={[PERMISSIONS.CATALOG_MANAGE]} />}>
                <Route path="books" element={<BooksManagementPage />} />
                <Route path="categories" element={<CategoriesManagementPage />} />
              </Route>

              <Route element={<RequireRole allowed={[ROLES.ADMIN]} />}>
                <Route path="staff" element={<StaffPermissionsPage />} />
                <Route path="customers" element={<CustomersManagementPage />} />
                <Route path="vouchers" element={<VouchersManagementPage />} />
                <Route path="settings" element={<SettingsManagementPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <CartDrawer />
      </BrowserRouter>
    </CartProvider></AuthProvider></FeedbackProvider>
  );
}
