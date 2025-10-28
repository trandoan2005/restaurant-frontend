import React, { useState, useMemo, useEffect } from 'react';
import './CustomerOrder.css';
import orderService from '../../services/orderService';
import { getProducts } from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import socketClient from '../../services/socketClient';

const CustomerOrder = ({ tableNumber, setTableNumber }) => {
  const [cart, setCart] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [note, setNote] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [socketStatus, setSocketStatus] = useState('disconnected');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🆕 KẾT NỐI SOCKET VÀ LẮNG NGHE SỰ KIỆN
  useEffect(() => {
    console.log('🔌 Customer đang kết nối Socket.io...');
    
    const socket = socketClient.getSocket();
    
    if (socket) {
      socket.on('connect', () => {
        console.log('✅ Customer đã kết nối Socket.io');
        setSocketStatus('connected');
        
        if (tableNumber.trim()) {
          socket.emit('join-table', tableNumber.trim());
        }
      });

      socket.on('disconnect', () => {
        console.log('❌ Customer mất kết nối Socket.io');
        setSocketStatus('disconnected');
      });

      socket.on('order-confirmed', (data) => {
        console.log('✅ Order được xác nhận:', data);
        alert(`🎉 Order #${data.orderId} đã được xác nhận bởi nhân viên!`);
      });

      socket.on('order-ready-for-customer', (data) => {
        console.log('🍽️ Order đã sẵn sàng:', data);
        alert(`🚀 Order #${data.orderId} đã sẵn sàng! Vui lòng nhận món tại quầy.`);
      });

      socket.on('order-cancelled', (data) => {
        console.log('❌ Order bị hủy:', data);
        alert(`😔 Order #${data.orderId} đã bị hủy: ${data.reason || 'Lý do không xác định'}`);
      });

      socket.on('staff-message', (message) => {
        console.log('💬 Tin nhắn từ staff:', message);
        setChatMessages(prev => [...prev, {
          id: Date.now(),
          sender: 'staff',
          text: message.text,
          timestamp: new Date()
        }]);
      });
    }

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off('disconnect');
        socket.off('order-confirmed');
        socket.off('order-ready-for-customer');
        socket.off('order-cancelled');
        socket.off('staff-message');
      }
    };
  }, [tableNumber]);

  // 🆕 CẬP NHẬT KHI TABLE NUMBER THAY ĐỔI - JOIN ROOM
  useEffect(() => {
    if (tableNumber.trim() && socketClient.getConnectionStatus()) {
      const socket = socketClient.getSocket();
      socket.emit('join-table', tableNumber.trim());
      console.log(`🪑 Customer joined table: ${tableNumber.trim()}`);
    }
  }, [tableNumber]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
          getProducts(),
          getCategories()
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
      } catch (err) {
        console.error('💥 Lỗi tải dữ liệu:', err);
        setError('Không thể tải dữ liệu sản phẩm. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const allCategories = useMemo(() => {
    return [{ id: 'all', title: 'Tất Cả', icon: '📋' }].concat(
      categories.map(cat => ({
        id: cat.id.toString(),
        title: cat.title,
        description: cat.description,
        icon: '📋'
      }))
    );
  }, [categories]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter(p => p.categoryId?.toString() === selectedCategory);
  }, [selectedCategory, products]);

  const total = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev =>
      prev.map(p =>
        p.id === id ? { ...p, quantity: p.quantity - 1 } : p
      ).filter(p => p.quantity > 0)
    );
  };

  // 🆕 HÀM GỬI ORDER ĐÚNG THỰC TẾ: DATABASE TRƯỚC, SOCKET SAU
  const handleSubmit = async () => {
    if (!tableNumber.trim()) {
      alert('Vui lòng nhập số bàn!');
      return;
    }
    if (cart.length === 0) {
      alert('Vui lòng chọn món!');
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      tableId: tableNumber.trim(),
      items: cart.map(item => ({
        productId: item.id,
        productName: item.title,
        quantity: item.quantity,
        price: item.price,
      })),
      total,
      note,
      status: 'PENDING' // 🔥 Status mặc định
    };

    try {
      console.log('💾 Đang lưu order vào database...');
      
      // 🎯 BƯỚC 1: LƯU VÀO DATABASE TRƯỚC
      const result = await orderService.createOrder(orderData);
      console.log('✅ Order đã lưu vào database:', result);
      
      // 🎯 BƯỚC 2: GỬI THÔNG BÁO QUA SOCKET (chỉ để báo có order mới)
      if (socketClient.getConnectionStatus()) {
        console.log('📢 Gửi socket notification...');
        socketClient.emit('customer-place-order', {
          tableId: tableNumber.trim(),
          total: total,
          message: `Có order mới từ bàn ${tableNumber.trim()}`
          // 🔥 KHÔNG gửi toàn bộ order data, chỉ thông tin cơ bản
        });
      } else {
        console.log('⚠️ Socket không kết nối, chỉ lưu database');
      }
      
      // 🎯 BƯỚC 3: RESET GIỎ HÀNG VÀ HIỂN THỊ THÔNG BÁO
      setCart([]);
      setNote('');
      
      alert('✅ Đã đặt order thành công! Nhân viên sẽ tiếp nhận ngay.');
      
    } catch (error) {
      console.error('❌ Lỗi đặt order:', error);
      
      // Hiển thị thông báo lỗi chi tiết hơn
      if (error.message.includes('Network') || error.message.includes('Failed to fetch')) {
        alert('❌ Lỗi kết nối! Vui lòng kiểm tra internet và thử lại.');
      } else {
        alert('❌ Lỗi đặt order: ' + error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    if (window.confirm('Bạn có chắc muốn xóa tất cả món trong giỏ hàng?')) {
      setCart([]);
    }
  };

  // 🆕 CẬP NHẬT HÀM CHAT - DÙNG SOCKET CLIENT
  const sendChatMessage = () => {
    if (!chatInput.trim() || !tableNumber.trim()) return;

    const newMessage = {
      id: Date.now(),
      sender: 'customer',
      text: chatInput.trim(),
      timestamp: new Date(),
      tableNumber: tableNumber.trim()
    };

    setChatMessages(prev => [...prev, newMessage]);

    if (socketClient.getConnectionStatus()) {
      socketClient.emit('customer-chat-message', {
        tableNumber: tableNumber.trim(),
        message: chatInput.trim(),
        timestamp: new Date().toISOString()
      });
    }

    setChatInput('');
  };

  const handleChatKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendChatMessage();
    }
  };

  const quickMessage = (message) => {
    setChatInput(message);
  };

  const popularMessages = [
    "Chào bạn, tôi là khách quen!",
    "Cho tôi order giống lần trước nhé!",
    "Có thể làm ít đường được không?",
    "Món này có thể thêm đá không?",
    "Tôi muốn thanh toán bằng thẻ",
    "Có WiFi không? Cho tôi mật khẩu với"
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Đang tải thực đơn...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>⚠️ {error}</h3>
        <button onClick={() => window.location.reload()}>Thử lại</button>
      </div>
    );
  }

  return (
    <div className="customer-order">
      <div className="order-hero">
        <div className="hero-content">
          <h1>☕ CoffeePOS</h1>
          <p>Hệ thống đặt món thông minh</p>
          
          {/* 🆕 THÊM SOCKET STATUS */}
          <div className="socket-status">
            <span className={`status-indicator ${socketStatus === 'connected' ? 'connected' : 'disconnected'}`}>
              {socketStatus === 'connected' ? '🔵 Real-time' : '⚪ Offline'}
            </span>
          </div>
          
          <div className="table-input-section">
            <div className="input-group">
              <label>Nhập số bàn của bạn</label>
              <input
                type="text"
                className="table-input"
                placeholder="VD: 1, 2, 3..."
                value={tableNumber}
                onChange={e => setTableNumber(e.target.value)}
              />
            </div>
            {tableNumber.trim() && (
              <button
                className={`chat-toggle-btn ${showChat ? 'active' : ''}`}
                onClick={() => setShowChat(!showChat)}
              >
                💬 {showChat ? 'Đóng Chat' : 'Chat với NV'}
              </button>
            )}
          </div>
        </div>
      </div>

      {showChat && tableNumber.trim() && (
        <div className="chat-panel">
          <div className="chat-header">
            <h3>💬 Chat với nhân viên - Bàn {tableNumber}</h3>
            <button className="close-chat" onClick={() => setShowChat(false)}>✕</button>
          </div>

          <div className="quick-messages">
            <p>Tin nhắn nhanh:</p>
            <div className="quick-buttons">
              {popularMessages.map((msg, index) => (
                <button key={index} className="quick-btn" onClick={() => quickMessage(msg)}>
                  {msg}
                </button>
              ))}
            </div>
          </div>

          <div className="chat-messages">
            {chatMessages.length === 0 ? (
              <div className="no-messages">
                <p>Chưa có tin nhắn nào</p>
                <small>Bắt đầu trò chuyện với nhân viên phục vụ</small>
              </div>
            ) : (
              chatMessages.map(message => (
                <div key={message.id} className={`message ${message.sender === 'customer' ? 'sent' : 'received'}`}>
                  <div className="message-content">{message.text}</div>
                  <div className="message-time">
                    {message.timestamp.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="chat-input-container">
            <textarea
              className="chat-input"
              placeholder="Nhập tin nhắn cho nhân viên..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={handleChatKeyPress}
              rows="2"
            />
            <button className="send-chat-btn" onClick={sendChatMessage} disabled={!chatInput.trim()}>
              📤
            </button>
          </div>
        </div>
      )}

      <div className="order-main">
        <div className="menu-section">
          <div className="category-tabs">
            {allCategories.map(cat => (
              <button
                key={cat.id}
                className={`category-tab ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span className="tab-icon">{cat.icon}</span>
                {cat.title}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {filteredProducts.length === 0 ? (
              <div className="no-products">
                <p>😔 Không có sản phẩm nào</p>
                <small>Thử chọn danh mục khác</small>
              </div>
            ) : (
              filteredProducts.map(product => {
                const inCart = cart.find(c => c.id === product.id)?.quantity || 0;
                return (
                  <div key={product.id} className="product-card">
                    <div className="product-image">
                      {product.photo ? (
                        <img src={product.photo} alt={product.title} />
                      ) : (
                        <div className="image-placeholder">📦</div>
                      )}
                    </div>
                    <div className="product-info">
                      <h3 className="product-title">{product.title}</h3>
                      <p className="product-description">{product.description}</p>
                      <div className="product-price">
                        {product.price?.toLocaleString('vi-VN')}đ
                      </div>
                    </div>
                    <button className="add-btn" onClick={() => addToCart(product)}>
                      Thêm vào giỏ
                    </button>
                    {inCart > 0 && (
                      <div className="in-cart-badge">
                        Đã thêm: {inCart}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="cart-section">
          <div className="cart-header">
            <h2>🛒 Giỏ hàng</h2>
            <div className="cart-count">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} món
            </div>
          </div>

          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="empty-cart">
                <div className="empty-icon">🛒</div>
                <p>Chưa có món nào</p>
                <small>Chọn món từ menu để bắt đầu</small>
              </div>
            ) : (
              cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="item-info">
                    <span className="item-name">{item.title}</span>
                    <span className="item-price">
                      {item.price.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                  <div className="item-controls">
                    <button className="quantity-btn" onClick={() => removeFromCart(item.id)}>
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button className="quantity-btn" onClick={() => addToCart(item)}>
                      +
                    </button>
                  </div>
                  <span className="item-total">
                    {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                  </span>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-footer">
              <div className="cart-total">
                <span>Tổng cộng:</span>
                <span className="total-amount">
                  {total.toLocaleString('vi-VN')}đ
                </span>
              </div>

              <div className="note-section">
                <label>Ghi chú cho order:</label>
                <textarea
                  className="note-input"
                  placeholder="Thêm ghi chú cho đơn hàng của bạn..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  rows="3"
                />
              </div>

              <div className="cart-actions">
                <button className="clear-btn" onClick={clearCart}>
                  🗑️ Xóa giỏ hàng
                </button>
                <button
                  className="submit-btn"
                  onClick={handleSubmit}
                  disabled={!tableNumber.trim() || isSubmitting}
                >
                  {isSubmitting ? '⏳ Đang gửi...' : `📤 Gửi Order - Bàn ${tableNumber}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerOrder;