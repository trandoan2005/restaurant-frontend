import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CartSummary from './CartSummary';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // ✅ Giỏ hàng mẫu để test
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState([
    { id: 1, title: "Cà phê sữa", price: 25000, quantity: 2 },
    { id: 2, title: "Trà đào", price: 30000, quantity: 1 }
  ]);

  const handleAdd = (item) => {
    setCart(prev =>
      prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
    );
  };

  const handleRemove = (id) => {
    setCart(prev =>
      prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i)
        .filter(i => i.quantity > 0)
    );
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-logo">
          <Link to="/">☕ CoffeePOS</Link>
        </div>
        <ul className="navbar-links">
          <li className={isActive('/') ? 'active' : ''}>
            <Link to="/">Trang chủ</Link>
          </li>
          <li className={isActive('/today') ? 'active' : ''}>
            <Link to="/today">Hôm nay có gì?</Link>
          </li>
          {user && (
            <>
              <li className={isActive('/staff/orders') ? 'active' : ''}>
                <Link to="/staff/orders">Quản lý đơn hàng</Link>
              </li>
              {user.role === 'ADMIN' && (
                <li className={isActive('/staff/management') ? 'active' : ''}>
                  <Link to="/staff/management">Quản lý nhân viên</Link>
                </li>
              )}
            </>
          )}
        </ul>
        <div className="navbar-user">
          {user ? (
            <div className="user-menu">
              <span>👤 {user.fullName || user.username} ({user.role})</span>
              <button onClick={handleLogout} className="logout-btn">Đăng xuất</button>
            </div>
          ) : (
            <Link to="/staff/login" className="login-link">🔐 Đăng nhập NV</Link>
          )}
          <button onClick={() => setShowCart(!showCart)} className="cart-btn">🛒 Giỏ hàng</button>
        </div>
      </nav>

      {/* ✅ Hiển thị popup giỏ hàng */}
      {showCart && (
        <div className="cart-popup">
          <CartSummary
            cart={cart}
            onAdd={handleAdd}
            onRemove={handleRemove}
            customerName="Tran"
            customerPhone="0901234567"
          />
          <button onClick={() => setShowCart(false)} className="close-cart">Đóng</button>
        </div>
      )}
    </>
  );
};

export default Navbar;
