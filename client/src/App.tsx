import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layouts
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';

// Auth Components
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import CarsList from './pages/CarsList';
import CarDetail from './pages/CarDetail';
import CompareCars from './pages/CompareCars';
import InstallmentCalc from './pages/InstallmentCalc';
import ShowroomsMap from './pages/ShowroomsMap';
import Booking from './pages/Booking';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ProfileDashboard from './pages/ProfileDashboard';
import CarRental from './pages/CarRental';
import PaymentResult from './pages/PaymentResult';
import PaymentSuccess from './pages/PaymentSuccess';
import MomoSandbox from './pages/MomoSandbox';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import TestDrive from './pages/TestDrive';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminChat from './pages/admin/AdminChat';
import AdminCars from './pages/admin/AdminCars';
import AdminOrders from './pages/admin/AdminOrders';
import AdminTestDrives from './pages/admin/AdminTestDrives';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRentals from './pages/admin/AdminRentals';
import AdminPromotions from './pages/admin/AdminPromotions';
import AdminArticles from './pages/admin/AdminArticles';
import AdminShowrooms from './pages/admin/AdminShowrooms';
import Wishlist from './pages/Wishlist';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* ==================== Customer Routes ==================== */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cars" element={<CarsList />} />
          <Route path="/cars/:slug" element={<CarDetail />} />
          <Route path="/compare" element={<CompareCars />} />
          <Route path="/installment" element={<InstallmentCalc />} />
          <Route path="/showrooms" element={<ShowroomsMap />} />
          <Route path="/rental" element={<CarRental />} />
          <Route path="/test-drive" element={<TestDrive />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<NewsDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/payment-result" element={<PaymentResult />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/momo-sandbox" element={<MomoSandbox />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Auth Routes (no layout) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* ==================== Admin Routes ==================== */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin', 'staff']} redirectTo="/login">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="chat" element={<AdminChat />} />
          <Route path="cars" element={<AdminCars />} />
          <Route path="showrooms" element={<AdminShowrooms />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="test-drives" element={<AdminTestDrives />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="rentals" element={<AdminRentals />} />
          <Route path="promotions" element={<AdminPromotions />} />
          <Route path="articles" element={<AdminArticles />} />
        </Route>

        {/* 404 fallback */}
        <Route
          path="*"
          element={
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-gray-900 text-center p-4">
              <h1 className="text-6xl font-black text-blue-600 mb-4">404</h1>
              <p className="text-xl font-bold mb-2">Trang không tìm thấy</p>
              <p className="text-gray-500 mb-8 text-sm">Đường dẫn bạn nhập không tồn tại trong hệ thống.</p>
              <a href="/" className="btn-electric px-8 py-3 text-sm">Quay về Trang Chủ</a>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

