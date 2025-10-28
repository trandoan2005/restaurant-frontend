import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="cafe-footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>☕ CoffeePOS</h3>
          <p>Hệ thống đặt món và quản lý quán cà phê chuyên nghiệp</p>
        </div>
        
        <div className="footer-section">
          <h4>Liên hệ</h4>
          <p>📞 090 123 4567</p>
          <p>✉️ info@coffeepos.com</p>
          <p>📍 123 Đường Cà Phê, TP.HCM</p>
        </div>
        
        <div className="footer-section">
          <h4>Giờ mở cửa</h4>
          <p>Thứ 2 - Chủ Nhật</p>
          <p>7:00 - 22:00</p>
        </div>
      </div>
      
      <div className="footer-bottom">
        <p>&copy; 2024 CoffeePOS. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;