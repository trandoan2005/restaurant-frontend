import React, { useState, useEffect } from 'react';
import './Header.css';

const Header = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [greeting, setGreeting] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  // Cập nhật thời gian và lời chào
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      const hour = now.getHours();
      if (hour < 12) setGreeting('Chào buổi sáng! ☀️');
      else if (hour < 18) setGreeting('Chào buổi chiều! 🌤️');
      else setGreeting('Chào buổi tối! 🌙');
    }, 1000);

    // Hiệu ứng scroll
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);

    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className={`cafe-header ${isScrolled ? 'scrolled' : ''}`}>
      <div className="header-background"></div>
      
      <div className="header-content">
        {/* Logo & Brand */}
        <div className="brand-section">
          <div className="logo">
            <div className="logo-icon-wrapper">
              <span className="logo-icon">☕</span>
              <div className="logo-glow"></div>
            </div>
            <div className="brand-text">
              <h1>CoffeePOS</h1>
              <p>Trải nghiệm cà phê tuyệt vời</p>
            </div>
          </div>
        </div>

        {/* Welcome & Time */}
        <div className="welcome-section">
          <div className="greeting">
            <span className="greeting-text">{greeting}</span>
            <div className="time-display">
              <span className="current-time">
                {currentTime.toLocaleTimeString('vi-VN')}
              </span>
              <span className="current-date">
                {currentTime.toLocaleDateString('vi-VN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Info */}
        <div className="info-section">
          <div className="info-items">
            <div className="info-item">
              <span className="info-icon">🚚</span>
              <div className="info-text">
                <span className="info-title">Miễn phí giao hàng</span>
                <span className="info-desc">Cho đơn từ 100k</span>
              </div>
            </div>
            
            <div className="info-item">
              <span className="info-icon">⏰</span>
              <div className="info-text">
                <span className="info-title">Mở cửa</span>
                <span className="info-desc">7:00 - 22:00</span>
              </div>
            </div>
            
            <div className="info-item">
              <span className="info-icon">⭐</span>
              <div className="info-text">
                <span className="info-title">Đánh giá 5 sao</span>
                <span className="info-desc">500+ khách hàng</span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact & Social */}
        <div className="contact-section">
          <div className="contact-info">
            <div className="phone-number">
              <span className="phone-icon">📞</span>
              <span className="number">1900 1234</span>
            </div>
            <div className="social-links">
              <button className="social-btn">📘</button>
              <button className="social-btn">📷</button>
              <button className="social-btn">💬</button>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="header-decoration">
        <div className="floating-coffee">☕</div>
        <div className="floating-croissant">🥐</div>
        <div className="floating-cake">🍰</div>
      </div>
    </header>
  );
};

export default Header;