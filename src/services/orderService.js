import socketClient from './socketClient';

// Export URL base chung cho tất cả service
export const API_BASE_URL = 'http://localhost:8082/api';

class OrderService {
  constructor() {
    this.socket = socketClient.getSocket();
    this.setupSocketListeners();
  }

  // 🎯 SETUP SOCKET LISTENERS
  setupSocketListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ OrderService: Socket connected');
    });

    this.socket.on('orders_list', (orders) => {
      console.log('📦 OrderService: Received orders list via socket', orders);
      if (this.onOrdersList) {
        this.onOrdersList(orders);
      }
    });

    this.socket.on('new_order', (order) => {
      console.log('🆕 OrderService: New order via socket', order);
      if (this.onNewOrder) {
        this.onNewOrder(order);
      }
    });

    this.socket.on('order_updated', (data) => {
      console.log('🔄 OrderService: Order updated via socket', data);
      if (this.onOrderUpdated) {
        this.onOrderUpdated(data);
      }
    });
  }

  // 🎯 CREATE ORDER - GỬI NHANH QUA SOCKET TRƯỚC
  async createOrder(orderData) {
    try {
      console.log('🚀 OrderService: Gửi order nhanh...', orderData);

      // 🔥 ƯU TIÊN 1: Gửi qua socket ngay lập tức (real-time)
      if (this.socket?.connected) {
        console.log('⚡ Gửi order qua socket real-time...');
        this.socket.emit('customer-place-order', {
          ...orderData,
          _source: 'socket',
          timestamp: new Date().toISOString()
        });
      } else {
        console.log('⚠️ Socket không kết nối, chỉ gửi qua API');
      }

      // 🔥 ƯU TIÊN 2: Gửi qua API (background)
      try {
        console.log('📡 Đang gửi order qua API...');
        const response = await fetch(`${API_BASE_URL}/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData),
          mode: 'cors',
          credentials: 'omit',
        });

        if (response.ok) {
          const result = await response.json();
          console.log('✅ OrderService: Order created via API', result);
          
          // 🔥 Nếu API thành công, gửi lại qua socket với ID thật từ server
          if (result.data && this.socket?.connected) {
            this.socket.emit('customer-place-order', {
              ...orderData,
              id: result.data.id, // Dùng ID thật từ server
              _source: 'api',
              timestamp: new Date().toISOString()
            });
          }
          
          return result;
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (apiError) {
        console.warn('⚠️ OrderService: API create failed, but socket may have delivered', apiError);
        
        // Vẫn trả về success vì đã gửi qua socket
        return { 
          success: true, 
          message: 'Order sent via real-time (API backup failed)',
          data: { ...orderData, id: 'TEMP-' + Date.now() }
        };
      }

    } catch (error) {
      console.error('❌ OrderService: Lỗi createOrder', error);
      throw error;
    }
  }

  // 🎯 GET ORDSERS - TỐI ƯU TỐC ĐỘ
  async getOrders() {
    try {
      console.log('📡 OrderService: Gọi API lấy danh sách orders...');
      
      // Sử dụng Promise.race để timeout nhanh
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout')), 5000)
      );

      const fetchPromise = fetch(`${API_BASE_URL}/orders`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
        credentials: 'omit',
      });

      const response = await Promise.race([fetchPromise, timeoutPromise]);
      
      console.log('📡 OrderService: Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ OrderService: Orders loaded from API', result.length, 'orders');
      return result;
      
    } catch (error) {
      console.error('❌ OrderService: Lỗi getOrders', error);
      
      // Fallback nhanh: Request orders via socket
      if (this.socket?.connected) {
        console.log('🔄 OrderService: Requesting orders via socket...');
        this.socket.emit('get_orders');
      }
      
      // Trả về empty array thay vì mock data để tránh hiển thị data cũ
      return [];
    }
  }

  // 🎯 UPDATE ORDER STATUS - GỬI NHANH QUA SOCKET
  async updateOrderStatus(orderId, newStatus) {
    try {
      console.log('⚡ OrderService: Cập nhật order status nhanh...', orderId, newStatus);

      // 🔥 ƯU TIÊN: Gửi qua socket ngay lập tức
      if (this.socket?.connected) {
        this.socket.emit('update-order-status', { 
          orderId, 
          status: newStatus,
          timestamp: new Date().toISOString()
        });
      }

      // 🔥 Gửi qua API (background - không chờ kết quả)
      this.sendStatusUpdateToAPI(orderId, newStatus);

      return { success: true, message: 'Status update sent' };
      
    } catch (error) {
      console.error('❌ OrderService: Lỗi updateOrderStatus', error);
      throw error;
    }
  }

  // 🎯 HÀM GỬI API BACKGROUND (không chờ kết quả)
  async sendStatusUpdateToAPI(orderId, newStatus) {
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
        mode: 'cors',
        credentials: 'omit',
      });

      if (response.ok) {
        console.log('✅ OrderService: Status updated in API');
      } else {
        console.warn('⚠️ OrderService: API status update failed');
      }
    } catch (error) {
      console.warn('⚠️ OrderService: API status update failed (background)', error);
    }
  }

  // 🎯 FAST ORDER CREATION - Cho Customer (không chờ API)
  async createOrderFast(orderData) {
    return new Promise((resolve) => {
      console.log('⚡ OrderService: Gửi order siêu tốc...');

      // Luôn gửi qua socket trước
      if (this.socket?.connected) {
        const socketOrder = {
          ...orderData,
          id: 'FAST-' + Date.now(),
          _source: 'socket-fast',
          timestamp: new Date().toISOString()
        };
        
        this.socket.emit('customer-place-order', socketOrder);
        console.log('⚡ Order sent via socket (fast)');
      }

      // API gửi background (không chờ)
      this.createOrder(orderData).catch(error => {
        console.warn('⚠️ Background API create failed:', error);
      });

      resolve({ 
        success: true, 
        message: 'Order sent via real-time',
        data: orderData 
      });
    });
  }

  // 🎯 CANCEL ORDER - NHANH
  async cancelOrder(orderId) {
    try {
      console.log('⚡ OrderService: Hủy order nhanh...', orderId);

      // Gửi qua socket ngay
      if (this.socket?.connected) {
        this.socket.emit('staff-cancel-order', { 
          orderId,
          timestamp: new Date().toISOString()
        });
      }

      // API background
      this.sendStatusUpdateToAPI(orderId, 'CANCELLED');

      return { success: true, message: 'Cancel order sent' };
      
    } catch (error) {
      console.error('❌ OrderService: Lỗi cancelOrder', error);
      throw error;
    }
  }

  // 🎯 TEST METHOD
  async testAPI() {
    try {
      console.log('🧪 OrderService: Testing API connection...');
      const response = await fetch(`${API_BASE_URL}/orders/health`, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
      });
      
      const result = await response.json();
      console.log('🧪 OrderService: API Test Result:', result);
      return result;
    } catch (error) {
      console.error('🧪 OrderService: API Test Failed:', error);
      return { error: error.message };
    }
  }

  // 🎯 SOCKET EVENT LISTENERS SETUP
  setOnOrdersList(callback) {
    this.onOrdersList = callback;
  }

  setOnNewOrder(callback) {
    this.onNewOrder = callback;
  }

  setOnOrderUpdated(callback) {
    this.onOrderUpdated = callback;
  }

  // 🎯 UTILITY METHODS
  isConnected() {
    return this.socket?.connected || false;
  }

  getSocket() {
    return this.socket;
  }
}

// 🎯 Tạo instance duy nhất
const orderService = new OrderService();

// 🎯 Export cả instance và class
export default orderService;
export { OrderService };