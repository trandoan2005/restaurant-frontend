import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useOrder } from '../../contexts/OrderContext';
import orderService from '../../services/orderService';
import { tableService } from '../../services/tableService';
import socketClient from '../../services/socketClient';
import './StaffOrders.css';

// 🎯 COMPONENTS - GIỮ NGUYÊN
const OrderCard = ({ order, onStatusUpdate, onCancel, onStartChat }) => {
  // ... (giữ nguyên OrderCard component)
};

const TableCard = ({ table, orders, activeChats, onStatusUpdate, onStartChat, onUpdateTable, onDeleteTable }) => {
  // ... (giữ nguyên TableCard component)
};

// 🎯 MAIN COMPONENT
const StaffOrders = () => {
  const { user, logout } = useAuth();
  const { 
    orders, 
    isOnline, 
    isLoading, 
    lastSync,
    updateOrderStatus, 
    forceReloadFromServer,
    getOrderStats
    // 🔥 LOẠI BỎ addNewOrder - KHÔNG DÙNG NỮA
  } = useOrder();
  
  const [socket, setSocket] = useState(null);
  const [socketStatus, setSocketStatus] = useState('disconnected');
  const [activeTab, setActiveTab] = useState('orders');
  const [activeChats, setActiveChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageInput, setMessageInput] = useState('');
  const [tables, setTables] = useState([]);
  const [tablesLoading, setTablesLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('synced');
  const messagesEndRef = useRef(null);

  const stats = getOrderStats();

  // 🎯 SCROLL TO BOTTOM
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedChat?.messages]);

  // 🎯 LOAD TABLES
  const loadTables = async () => {
    setTablesLoading(true);
    try {
      console.log('🛋️ Loading tables...');
      const result = await tableService.getAllTables();
      
      if (result.success && result.data) {
        const formattedTables = result.data.map(table => ({
          id: table.id,
          number: table.name,
          status: table.status === 'OCCUPIED' ? 'occupied' : 
                  table.status === 'RESERVED' ? 'reserved' : 'available',
          capacity: table.capacity || 4,
          description: table.description,
          rawTable: table
        }));
        
        setTables(formattedTables);
        console.log('✅ Tables loaded:', formattedTables.length);
      }
    } catch (error) {
      console.error('❌ Error loading tables:', error);
    } finally {
      setTablesLoading(false);
    }
  };

  // 🎯 UPDATE TABLE STATUS
  const updateTableStatus = async (tableId, newStatus) => {
    try {
      const backendStatus = newStatus === 'occupied' ? 'OCCUPIED' :
                          newStatus === 'reserved' ? 'RESERVED' : 'FREE';
      
      const result = await tableService.updateTableStatus(tableId, backendStatus);
      
      if (result.success) {
        setTables(prev => prev.map(table => 
          table.id === tableId ? { ...table, status: newStatus } : table
        ));
      }
    } catch (error) {
      console.error('❌ Error updating table:', error);
      alert('Lỗi cập nhật bàn: ' + error.message);
    }
  };

  // 🎯 DELETE TABLE
  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Bạn có chắc muốn xóa bàn này?')) return;
    
    try {
      const result = await tableService.deleteTable(tableId);
      if (result.success) {
        await loadTables();
      }
    } catch (error) {
      console.error('❌ Error deleting table:', error);
      alert('Lỗi xóa bàn: ' + error.message);
    }
  };

  // 🎯 CHAT FUNCTIONS
  const startChatWithTable = (tableNumber) => {
    const existingChat = activeChats.find(chat => chat.tableNumber == tableNumber);
    
    if (existingChat) {
      setSelectedChat(existingChat);
    } else {
      const newChat = {
        tableNumber: tableNumber,
        customerName: `Bàn ${tableNumber}`,
        lastMessage: 'Bắt đầu cuộc trò chuyện',
        timestamp: new Date(),
        unread: 0,
        messages: []
      };
      setActiveChats(prev => [...prev, newChat]);
      setSelectedChat(newChat);
    }
    setActiveTab('chat');
  };

  const sendMessage = () => {
    if (!messageInput.trim() || !selectedChat) return;

    const newMessage = {
      id: Date.now(),
      sender: 'staff',
      text: messageInput.trim(),
      timestamp: new Date()
    };

    const updatedChat = {
      ...selectedChat,
      lastMessage: messageInput,
      timestamp: new Date(),
      messages: [...(selectedChat.messages || []), newMessage]
    };

    setActiveChats(prev => 
      prev.map(chat => 
        chat.tableNumber === selectedChat.tableNumber ? updatedChat : chat
      )
    );
    setSelectedChat(updatedChat);
    setMessageInput('');
  };

  // 🎯 HÀM HIỂN THỊ THÔNG BÁO
  const showNotification = (message, type = 'info') => {
    const notification = document.createElement('div');
    notification.className = `socket-notification ${type}`;
    notification.innerHTML = `
      <span>${message}</span>
      <button onclick="this.parentElement.remove()">×</button>
    `;
    
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 16px;
      background: ${type === 'error' ? '#fef2f2' : type === 'success' ? '#f0fdf4' : '#fffbeb'};
      border: 1px solid ${type === 'error' ? '#fecaca' : type === 'success' ? '#bbf7d0' : '#fed7aa'};
      border-left: 4px solid ${type === 'error' ? '#ef4444' : type === 'success' ? '#22c55e' : '#f59e0b'};
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      z-index: 10000;
      max-width: 400px;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  };

  // 🎯 HÀM PHÁT ÂM THANH THÔNG BÁO
  const playNewOrderSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.2);
      
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Không thể phát âm thanh:', error);
    }
  };

  // 🎯 HÀM HỖ TRỢ
  const getStatusDisplayText = (status) => {
    switch (status) {
      case 'PENDING': return '⏳ Chờ xác nhận';
      case 'PREPARING': return '👨‍🍳 Đang chế biến';
      case 'READY': return '✅ Sẵn sàng';
      case 'COMPLETED': return '🎉 Hoàn thành';
      case 'CANCELLED': return '❌ Đã hủy';
      default: return status;
    }
  };

  // 🎯 ORDER STATUS UPDATE
  const handleStatusUpdate = async (orderId, newStatus) => {
    setSyncStatus('syncing');
    try {
      // 1. Gửi qua socket real-time (optional)
      if (socketClient.getConnectionStatus()) {
        socketClient.emit('update-order-status', {
          orderId: orderId,
          status: newStatus,
          updatedBy: user?.fullName || 'Staff',
          timestamp: new Date()
        });
      }
      
      // 2. Cập nhật qua API (quan trọng - cập nhật database)
      await updateOrderStatus(orderId, newStatus);
      setSyncStatus('synced');
      
      // 3. Hiển thị thông báo
      const statusText = getStatusDisplayText(newStatus);
      showNotification(`✅ Đã cập nhật order #${orderId} thành: ${statusText}`, 'success');
      
    } catch (error) {
      setSyncStatus('error');
      console.error('❌ Lỗi cập nhật order:', error);
      showNotification(`❌ Lỗi cập nhật order: ${error.message}`, 'error');
    }
  };

  const handleCancelOrder = (orderId) => {
    if (window.confirm('Bạn có chắc muốn hủy order này?')) {
      if (socketClient.getConnectionStatus()) {
        socketClient.emit('staff-cancel-order', {
          orderId: orderId,
          cancelledBy: user?.fullName || 'Staff',
          timestamp: new Date()
        });
      }
      handleStatusUpdate(orderId, 'CANCELLED');
    }
  };

  // 🎯 KẾT NỐI SOCKET.IO - ĐÚNG FLOW THỰC TẾ
  useEffect(() => {
    console.log('🔌 Staff đang kết nối Socket.io...');
    
    const socket = socketClient.getSocket();
    setSocket(socket);
    
    if (socket) {
      socket.on('connect', () => {
        console.log('✅ Staff đã kết nối Socket.io');
        setSocketStatus('connected');
      });

      socket.on('disconnect', () => {
        console.log('❌ Staff mất kết nối Socket.io');
        setSocketStatus('disconnected');
      });

      // 🎯 QUAN TRỌNG: Socket chỉ để thông báo có order mới, sau đó load từ database
      socket.on('customer-place-order', (notificationData) => {
        console.log('🎉 CÓ ORDER MỚI - Thông báo từ socket:', notificationData);
        
        // Hiển thị thông báo
        showNotification(`📦 CÓ ORDER MỚI từ bàn ${notificationData.tableId}`, 'success');
        
        // Play sound
        playNewOrderSound();
        
        // 🔥 QUAN TRỌNG: Load orders mới nhất từ database
        console.log('🔄 Tự động load orders từ database...');
        forceReloadFromServer();
      });

      // 🎯 LẮNG NGHE TIN NHẮN TỪ CUSTOMER
      socket.on('customer-chat-message', (message) => {
        console.log('💬 Tin nhắn từ customer:', message);
        setActiveChats(prev => {
          const existingChat = prev.find(chat => chat.tableNumber == message.tableNumber);
          if (existingChat) {
            return prev.map(chat => 
              chat.tableNumber == message.tableNumber 
                ? {
                    ...chat,
                    lastMessage: message.message,
                    timestamp: new Date(),
                    unread: chat.unread + 1,
                    messages: [...(chat.messages || []), {
                      id: Date.now(),
                      sender: 'customer',
                      text: message.message,
                      timestamp: new Date()
                    }]
                  }
                : chat
            );
          } else {
            return [...prev, {
              tableNumber: message.tableNumber,
              customerName: `Bàn ${message.tableNumber}`,
              lastMessage: message.message,
              timestamp: new Date(),
              unread: 1,
              messages: [{
                id: Date.now(),
                sender: 'customer',
                text: message.message,
                timestamp: new Date()
              }]
            }];
          }
        });
      });

      // Các sự kiện khác
      socket.on('order-status-updated', (data) => {
        console.log('🔄 Order status updated via socket:', data);
        showNotification(`Order #${data.orderId} → ${getStatusDisplayText(data.status)}`, 'info');
      });
    }

    return () => {
      if (socket) {
        socket.off('connect');
        socket.off('disconnect');
        socket.off('customer-place-order');
        socket.off('customer-chat-message');
        socket.off('order-status-updated');
      }
    };
  }, [forceReloadFromServer]); // 🔥 CHỈ CẦN forceReloadFromServer

  // 🎯 INITIALIZATION
  useEffect(() => {
    console.log('🎯 StaffOrders mounted');
    loadTables();

    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
      .socket-notification {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .socket-notification button {
        background: none;
        border: none;
        font-size: 18px;
        cursor: pointer;
        margin-left: 10px;
        color: #666;
      }
      .socket-notification button:hover {
        color: #000;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // 🎯 RENDER FUNCTIONS
  const renderOrdersTab = () => (
    <div className="tab-content">
      <div className="section-header">
        <h2>📦 Quản Lý Orders ({stats.total})</h2>
        <div className="section-actions">
          <button 
            className="btn btn-secondary"
            onClick={forceReloadFromServer}
            disabled={isLoading}
          >
            {isLoading ? '⏳' : '🔄'} Làm mới
          </button>
          
          {/* 🆕 THÊM NÚT DEBUG */}
          <button 
            className="btn btn-info"
            onClick={() => {
              console.log('🔍 DEBUG INFO:');
              console.log('- Current orders:', orders);
              console.log('- Orders count:', orders.length);
              console.log('- Socket status:', socketStatus);
              console.log('- Last sync:', lastSync);
              console.log('- Stats:', stats);
            }}
            title="Debug Info"
          >
            🔍 Debug
          </button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3>Chưa có order nào</h3>
          <p>Orders từ khách hàng sẽ xuất hiện ở đây</p>
        </div>
      ) : (
        <div className="orders-grid">
          {orders
            .filter(order => !['COMPLETED', 'CANCELLED'].includes(order.status))
            .map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onStatusUpdate={handleStatusUpdate}
                onCancel={handleCancelOrder}
                onStartChat={startChatWithTable}
              />
            ))
          }
        </div>
      )}

      {orders.filter(order => ['COMPLETED', 'CANCELLED'].includes(order.status)).length > 0 && (
        <details className="completed-orders">
          <summary>
            📋 Lịch sử orders ({orders.filter(order => ['COMPLETED', 'CANCELLED'].includes(order.status)).length})
          </summary>
          <div className="orders-grid">
            {orders
              .filter(order => ['COMPLETED', 'CANCELLED'].includes(order.status))
              .map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onStatusUpdate={handleStatusUpdate}
                  onCancel={handleCancelOrder}
                  onStartChat={startChatWithTable}
                />
              ))
            }
          </div>
        </details>
      )}
    </div>
  );

  const renderTablesTab = () => (
    <div className="tab-content">
      <div className="section-header">
        <h2>🪑 Quản Lý Bàn ({tables.length})</h2>
        <div className="section-actions">
          <button 
            className="btn btn-secondary"
            onClick={loadTables}
            disabled={tablesLoading}
          >
            {tablesLoading ? '⏳' : '🔄'} Làm mới
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => {
              const name = prompt('Tên bàn:');
              const capacity = prompt('Sức chứa:', '4');
              if (name && capacity) {
                tableService.createTable({
                  name,
                  capacity: parseInt(capacity),
                  status: 'FREE'
                }).then(loadTables);
              }
            }}
          >
            ➕ Thêm bàn
          </button>
        </div>
      </div>

      <div className="tables-grid">
        {tables.map(table => (
          <TableCard
            key={table.id}
            table={table}
            orders={orders}
            activeChats={activeChats}
            onStatusUpdate={handleStatusUpdate}
            onStartChat={startChatWithTable}
            onUpdateTable={updateTableStatus}
            onDeleteTable={handleDeleteTable}
          />
        ))}
      </div>
    </div>
  );

  const renderChatTab = () => (
    <div className="tab-content">
      <div className="chat-layout">
        <div className="chat-sidebar">
          <div className="chat-header">
            <h3>💬 Tin nhắn</h3>
            <span className="chat-count">{activeChats.length}</span>
          </div>
          <div className="chat-list">
            {activeChats.map(chat => (
              <div
                key={chat.tableNumber}
                className={`chat-item ${selectedChat?.tableNumber === chat.tableNumber ? 'active' : ''}`}
                onClick={() => setSelectedChat(chat)}
              >
                <div className="chat-avatar">B{chat.tableNumber}</div>
                <div className="chat-info">
                  <div className="chat-name">Bàn {chat.tableNumber}</div>
                  <div className="chat-preview">{chat.lastMessage}</div>
                </div>
                {chat.unread > 0 && (
                  <div className="unread-badge">{chat.unread}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="chat-main">
          {selectedChat ? (
            <>
              <div className="chat-header">
                <div className="chat-with">
                  <h3>Bàn {selectedChat.tableNumber}</h3>
                </div>
              </div>
              
              <div className="messages-container">
                {selectedChat.messages?.map(message => (
                  <div key={message.id} className={`message ${message.sender}`}>
                    <div className="message-content">{message.text}</div>
                    <div className="message-time">
                      {new Date(message.timestamp).toLocaleTimeString('vi-VN')}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className="message-input-container">
                <input
                  type="text"
                  className="message-input"
                  placeholder="Nhập tin nhắn..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button 
                  className="btn btn-primary"
                  onClick={sendMessage}
                  disabled={!messageInput.trim()}
                >
                  Gửi
                </button>
              </div>
            </>
          ) : (
            <div className="no-chat-selected">
              <div className="empty-icon">💬</div>
              <h3>Chọn một cuộc trò chuyện</h3>
              <p>Chọn từ danh sách bên trái để bắt đầu chat</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // 🎯 MAIN RENDER
  return (
    <div className="staff-dashboard">
      <header className="dashboard-header">
        <div className="header-main">
          <div className="brand">
            <h1>🍽️ Restaurant Management</h1>
            <div className="user-info">
              <span className="user-name">Xin chào, {user?.fullName}</span>
              <span className="user-role">{user?.role === 'ADMIN' ? 'Quản lý' : 'Nhân viên'}</span>
            </div>
          </div>
          
          <div className="header-stats">
            <div className="stat">
              <span className="stat-number">{stats.pending}</span>
              <span className="stat-label">Chờ xác nhận</span>
            </div>
            <div className="stat">
              <span className="stat-number">{stats.preparing}</span>
              <span className="stat-label">Đang làm</span>
            </div>
            <div className="stat">
              <span className="stat-number">{stats.ready || 0}</span>
              <span className="stat-label">Sẵn sàng</span>
            </div>
            <div className="stat">
              <span className="stat-number">{tables.filter(t => t.status === 'occupied').length}</span>
              <span className="stat-label">Bàn đang dùng</span>
            </div>
            <div className="stat">
              <span className={`status ${isOnline ? 'online' : 'offline'}`}>
                {isOnline ? '🟢 Online' : '🔴 Offline'}
              </span>
            </div>
            <div className="stat">
              <span className={`status ${socketStatus === 'connected' ? 'online' : 'offline'}`}>
                {socketStatus === 'connected' ? '🔵 Real-time' : '⚪ No WS'}
              </span>
            </div>
          </div>

          <div className="header-actions">
            <button className="btn btn-logout" onClick={logout}>
              🚪 Đăng xuất
            </button>
          </div>
        </div>

        <nav className="dashboard-tabs">
          <button 
            className={`tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📦 Orders {stats.pending > 0 && <span className="badge">{stats.pending}</span>}
          </button>
          <button 
            className={`tab ${activeTab === 'tables' ? 'active' : ''}`}
            onClick={() => setActiveTab('tables')}
          >
            🪑 Bàn {tables.length}
          </button>
          <button 
            className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            💬 Chat {activeChats.filter(c => c.unread > 0).length > 0 && 
              <span className="badge alert">{activeChats.filter(c => c.unread > 0).length}</span>}
          </button>
        </nav>
      </header>

      <main className="dashboard-main">
        {(isLoading || tablesLoading) && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Đang tải dữ liệu...</p>
          </div>
        )}

        {!isLoading && !tablesLoading && (
          <>
            {activeTab === 'orders' && renderOrdersTab()}
            {activeTab === 'tables' && renderTablesTab()}
            {activeTab === 'chat' && renderChatTab()}
          </>
        )}
      </main>

      <div id="notifications-container"></div>
    </div>
  );
};

export default StaffOrders;