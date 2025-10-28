import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
    this.eventListeners = new Map(); // Theo dõi listeners
    this.connectionCallbacks = []; // Callbacks khi connection thay đổi
    
    this.connect();
  }

  connect() {
    if (this.socket?.connected) {
      console.log('🔌 Socket already connected');
      return this.socket;
    }

    try {
      console.log('🔌 Attempting to connect to server...');
      this.socket = io('http://localhost:3001', {
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
        reconnectionDelayMax: 5000,
        randomizationFactor: 0.5
      });

      this.setupEventListeners();
      return this.socket;
    } catch (error) {
      console.error('💥 Failed to create socket connection:', error);
      this.handleReconnection();
      return null;
    }
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('✅ Connected to server');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionChange(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Disconnected from server:', reason);
      this.isConnected = false;
      this.notifyConnectionChange(false);
      
      if (reason === 'io server disconnect') {
        // Server đã ngắt kết nối, cần kết nối lại thủ công
        setTimeout(() => {
          this.socket.connect();
        }, 1000);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('💥 Connection error:', error.message);
      this.isConnected = false;
      this.notifyConnectionChange(false);
      this.handleReconnection();
    });

    this.socket.on('reconnect_attempt', (attempt) => {
      console.log(`🔄 Reconnection attempt ${attempt}`);
      this.reconnectAttempts = attempt;
    });

    this.socket.on('reconnect', (attempt) => {
      console.log(`✅ Reconnected after ${attempt} attempts`);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionChange(true);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('💥 Reconnection failed after all attempts');
      this.isConnected = false;
      this.notifyConnectionChange(false);
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('💥 Reconnection error:', error);
    });

    // Ping/pong để kiểm tra kết nối
    this.socket.on('ping', () => {
      console.log('🏓 Received ping from server');
    });

    this.socket.on('pong', () => {
      console.log('🏓 Sent pong to server');
    });
  }

  handleReconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      console.log(`🔄 Scheduled reconnection in ${delay}ms (attempt ${this.reconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      console.error(`💥 Max reconnection attempts (${this.maxReconnectAttempts}) reached`);
    }
  }

  // 🔄 Quản lý connection state callbacks
  onConnectionChange(callback) {
    this.connectionCallbacks.push(callback);
    // Trả về function để unsubscribe
    return () => {
      const index = this.connectionCallbacks.indexOf(callback);
      if (index > -1) {
        this.connectionCallbacks.splice(index, 1);
      }
    };
  }

  notifyConnectionChange(connected) {
    this.connectionCallbacks.forEach(callback => {
      try {
        callback(connected);
      } catch (error) {
        console.error('Error in connection callback:', error);
      }
    });
  }

  disconnect() {
    console.log('🔌 Disconnecting socket...');
    
    // Clear all listeners
    this.eventListeners.forEach((listeners, event) => {
      listeners.forEach(callback => {
        this.socket?.off(event, callback);
      });
    });
    this.eventListeners.clear();
    
    this.connectionCallbacks = [];
    
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    
    this.isConnected = false;
    this.reconnectAttempts = 0;
  }

  // Get socket instance
  getSocket() {
    return this.socket;
  }

  // Get connection status
  getConnectionStatus() {
    return this.isConnected && this.socket?.connected;
  }

  // Get reconnection info
  getReconnectionInfo() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }

  // ✅ Socket methods với error handling và tracking
  emit(event, data, callback) {
    if (this.socket && this.isConnected) {
      try {
        if (callback) {
          this.socket.emit(event, data, callback);
        } else {
          this.socket.emit(event, data);
        }
        console.log(`📤 Emitted event: ${event}`, data);
      } catch (error) {
        console.error(`💥 Error emitting event ${event}:`, error);
      }
    } else {
      console.warn('⚠️ Socket not connected, cannot emit:', event);
      // Có thể thêm retry logic hoặc queue ở đây
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
      
      // Track listener để cleanup
      if (!this.eventListeners.has(event)) {
        this.eventListeners.set(event, []);
      }
      this.eventListeners.get(event).push(callback);
      
      console.log(`📥 Listening to event: ${event}`);
    } else {
      console.warn('⚠️ Socket not initialized, cannot listen to:', event);
    }
  }

  off(event, callback) {
    if (this.socket) {
      this.socket.off(event, callback);
      
      // Remove from tracking
      if (this.eventListeners.has(event)) {
        const listeners = this.eventListeners.get(event);
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
        if (listeners.length === 0) {
          this.eventListeners.delete(event);
        }
      }
    }
  }

  // ✅ Remove all listeners for a specific event
  removeAllListeners(event) {
    if (this.socket) {
      this.socket.removeAllListeners(event);
      this.eventListeners.delete(event);
      console.log(`🧹 Removed all listeners for: ${event}`);
    }
  }

  // ✅ Manual reconnection
  reconnect() {
    console.log('🔄 Manual reconnection requested');
    this.reconnectAttempts = 0;
    this.disconnect();
    setTimeout(() => {
      this.connect();
    }, 500);
  }

  // ✅ Health check
  async healthCheck() {
    return new Promise((resolve) => {
      if (!this.isConnected) {
        resolve({ healthy: false, message: 'Socket not connected' });
        return;
      }

      const timeout = setTimeout(() => {
        this.socket?.off('health_check_response', healthCallback);
        resolve({ healthy: false, message: 'Health check timeout' });
      }, 5000);

      const healthCallback = (data) => {
        clearTimeout(timeout);
        resolve({ healthy: true, message: 'Socket healthy', data });
      };

      this.socket?.once('health_check_response', healthCallback);
      this.emit('health_check');
    });
  }
}

// Tạo instance duy nhất - default export
const socketService = new SocketService();
export default socketService;