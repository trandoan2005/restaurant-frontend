import React from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Home from "../pages/home/Home";
import CustomerOrder from "../pages/home/CustomerOrder";
import TodaySpecial from "../pages/home/TodaySpecial";
import StaffOrders from "../pages/home/StaffOrders";
import StaffLogin from "../pages/home/StaffLogin";
import StaffManagement from '../pages/home/StaffManagement';
import CartModal from "../components/CartModal";
import Navbar from "../components/Navbar";
import PaymentResult from "../pages/home/PaymentResult";

// COMPONENT BẢO VỆ ROUTE CƠ BẢN
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="loading-fullscreen">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/staff/login" replace />;
};

// COMPONENT BẢO VỆ ROUTE CHO ADMIN
const AdminRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="loading-fullscreen">
        <div className="spinner"></div>
        <p>Đang tải...</p>
      </div>
    );
  }
  
  return user && user.role === 'ADMIN' ? children : <Navigate to="/staff/orders" replace />;
};

const Main = ({ showCart, setShowCart }) => {
  const location = useLocation();
  
  // Ẩn Navbar ở trang login staff
  const hideNavbar = location.pathname === '/staff/login';

  const handleOrderSubmit = (orderData) => {
    console.log('📦 Nhận order từ CustomerOrder:', orderData);
    
    const totalAmount = orderData?.total || 0;
    console.log('💰 Tổng tiền:', totalAmount.toLocaleString('vi-VN'));
  };

  return (
    <main>
      {/* ẨN NAVBAR Ở TRANG LOGIN STAFF */}
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* 🏠 Trang chủ */}
        <Route path="/" element={<Home />} />
        
        {/* 🛒 Đặt món - toàn bộ menu */}
        <Route 
          path="/order" 
          element={
            <CustomerOrder 
              onOrderSubmit={handleOrderSubmit}
            />
          } 
        />
        <Route path="/payment-result/:requestId" element={<PaymentResult />} />

        {/* 🎯 Hôm nay có gì? - Món mới & bán chạy */}
        <Route path="/today" element={<TodaySpecial />} />

        {/* 👨‍💼 STAFF ROUTES */}
        {/* Trang login staff */}
        <Route path="/staff/login" element={<StaffLogin />} />
        
        {/* Quản lý đơn hàng - Cho EMPLOYEE và ADMIN */}
        <Route 
          path="/staff/orders" 
          element={
            <ProtectedRoute>
              <StaffOrders />
            </ProtectedRoute>
          } 
        />

        {/* 🛠️ Quản lý nhân viên - CHỈ DÀNH CHO ADMIN */}
        <Route 
          path="/staff/management" 
          element={
            <AdminRoute>
              <StaffManagement />
            </AdminRoute>
          } 
        />

        {/* 🔀 Redirect mặc định */}
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/menu" element={<Navigate to="/order" replace />} />
        
        {/* Redirect từ /staff đến /staff/orders */}
        <Route path="/staff" element={<Navigate to="/staff/orders" replace />} />

        {/* 🚨 Trang không tồn tại */}
        <Route
          path="*"
          element={
            <div className="not-found">
              <h1>404 - Không tìm thấy trang</h1>
              <p>Vui lòng kiểm tra lại đường dẫn.</p>
            </div>
          }
        />
      </Routes>

      {/* 🛒 Modal giỏ hàng */}
      {showCart && <CartModal onClose={() => setShowCart(false)} />}
    </main>
  );
};

export default Main;