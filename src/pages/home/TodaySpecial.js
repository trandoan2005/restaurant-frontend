// TodaySpecial.js
import React from 'react';
import './TodaySpecial.css';

const TodaySpecial = () => {
  // Dữ liệu mẫu - món mới
  const newItems = [
    {
      id: 1,
      name: "Matcha Latte Đặc Biệt",
      price: 55000,
      image: "🍵",
      description: "Matcha Nhật Bản hảo hạng",
      isNew: true
    },
    {
      id: 2,
      name: "Caramel Macchiato",
      price: 52000,
      image: "🥤",
      description: "Caramel thơm ngọt ngào",
      isNew: true
    },
    {
      id: 3,
      name: "Bánh Tiramisu",
      price: 45000,
      image: "🍰",
      description: "Vị Ý truyền thống",
      isNew: true
    }
  ];

  // Dữ liệu mẫu - món bán chạy
  const popularItems = [
    {
      id: 4,
      name: "Cappuccino",
      price: 45000,
      image: "☕",
      description: "Bán chạy nhất tuần",
      soldCount: 128,
      badge: "🔥"
    },
    {
      id: 5,
      name: "Latte",
      price: 50000,
      image: "🥛",
      description: "Yêu thích hàng đầu",
      soldCount: 115,
      badge: "⭐"
    },
    {
      id: 6,
      name: "Espresso",
      price: 35000,
      image: "⚫",
      description: "Chọn lựa cổ điển",
      soldCount: 98,
      badge: "👑"
    },
    {
      id: 7,
      name: "Bánh Croissant",
      price: 35000,
      image: "🥐",
      description: "Hương vị Pháp",
      soldCount: 76,
      badge: "💫"
    }
  ];

  const addToCart = (item) => {
    // Logic thêm vào giỏ hàng
    console.log('Thêm vào giỏ:', item);
    // Có thể tích hợp với Cart context/store
  };

  return (
    <div className="today-special">
      {/* Header */}
      <div className="special-header">
        <h1>🎯 Hôm nay có gì?</h1>
        <p>Khám phá các món mới và được yêu thích nhất</p>
      </div>

      <div className="special-content">
        {/* Section Món mới */}
        <section className="new-items-section">
          <div className="section-header">
            <h2>🆕 Món mới</h2>
            <span className="section-badge">Vừa cập nhật</span>
          </div>
          <div className="items-grid">
            {newItems.map(item => (
              <div key={item.id} className="special-card new-item">
                <div className="item-badge new-badge">MỚI</div>
                <div className="item-image">{item.image}</div>
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <p className="item-description">{item.description}</p>
                  <div className="item-price">{item.price.toLocaleString()}đ</div>
                </div>
                <button 
                  className="add-to-cart-btn"
                  onClick={() => addToCart(item)}
                >
                  Thêm vào giỏ
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Section Món bán chạy */}
        <section className="popular-items-section">
          <div className="section-header">
            <h2>🔥 Được yêu thích</h2>
            <span className="section-badge">Bán chạy nhất</span>
          </div>
          <div className="items-grid">
            {popularItems.map(item => (
              <div key={item.id} className="special-card popular-item">
                <div className="item-badge popular-badge">
                  {item.badge} {item.soldCount}+
                </div>
                <div className="item-image">{item.image}</div>
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <p className="item-description">{item.description}</p>
                  <div className="item-stats">
                    <span className="sold-count">Đã bán: {item.soldCount}</span>
                    <span className="item-price">{item.price.toLocaleString()}đ</span>
                  </div>
                </div>
                <button 
                  className="add-to-cart-btn popular-btn"
                  onClick={() => addToCart(item)}
                >
                  Thêm vào giỏ
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default TodaySpecial;