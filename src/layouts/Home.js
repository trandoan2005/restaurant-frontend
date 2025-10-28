import React from 'react';
import Header from './Header';
import Footer from './Footer';
import './HomeLayout.css';

const HomeLayout = ({ children }) => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const openSupport = () => {
    alert('Liên hệ nhân viên: 090 123 4567');
  };

  return (
    <div className="home-layout">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="home-main">
        <div className="layout-container">
          <div className="content-wrapper">
            {children}
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* Quick Actions */}
      <div className="quick-actions">
        <button 
          className="action-btn support-btn"
          onClick={openSupport}
          title="Gọi nhân viên"
        >
          <span className="action-icon">🛎️</span>
          <span className="action-text">Hỗ trợ</span>
        </button>
        
        <button 
          className="action-btn scroll-top-btn"
          onClick={scrollToTop}
          title="Lên đầu trang"
        >
          <span className="action-icon">⬆️</span>
          <span className="action-text">Lên đầu</span>
        </button>
      </div>
    </div>
  );
};

export default HomeLayout;