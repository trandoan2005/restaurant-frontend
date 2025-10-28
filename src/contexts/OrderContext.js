import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import orderService from '../services/orderService';

const OrderContext = createContext();
export const useOrder = () => useContext(OrderContext);

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSync, setLastSync] = useState(null);

  // 🎯 0. TEST API CONNECTION
  useEffect(() => {
    const testAPI = async () => {
      console.log('🧪 OrderProvider: Testing API connection...');
      
      try {
        const serviceResult = await orderService.testAPI();
        console.log('🧪 Service test result:', serviceResult);
      } catch (error) {
        console.error('🧪 Service test error:', error);
      }
    };
    
    testAPI();
  }, []);

  // 🎯 1. LOAD ORDERS TỪ SERVER - SỬA LẠI
// 🎯 1. LOAD ORDERS TỪ SERVER - CHỈ KHI CẦN
const loadOrdersFromServer = useCallback(async () => {
  setIsLoading(true);
  try {
    console.log('🔄 Loading orders from database...');
    const result = await orderService.getOrders();
    
    if (result && Array.isArray(result)) {
      console.log('📡 Database orders loaded:', result.length);
      
      // 🔥 CHỈ HIỂN THỊ ORDERS CHƯA HOÀN THÀNH
      const activeOrders = result.filter(order => 
        !['COMPLETED', 'CANCELLED'].includes(order.status)
      );
      
      console.log('📦 Active orders:', activeOrders.length);
      setOrders(activeOrders);
      setLastSync(new Date());
      
    }
  } catch (error) {
    console.error('❌ Error loading from database:', error);
  } finally {
    setIsLoading(false);
  }
}, []);
  // 🎯 2. KHỞI TẠO: Load orders khi component mount
  useEffect(() => {
    const initializeOrders = async () => {
      // Thử load từ localStorage trước cho nhanh
      const savedOrders = localStorage.getItem('restaurant_orders');
      const savedTimestamp = localStorage.getItem('restaurant_orders_timestamp');
      
      if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders);
        console.log('📦 Loaded orders from localStorage:', parsedOrders.length);
        setOrders(parsedOrders);
        
        if (savedTimestamp) {
          setLastSync(new Date(savedTimestamp));
        }
      }

      // Sau đó sync với server
      await loadOrdersFromServer();
    };

    initializeOrders();
  }, [loadOrdersFromServer]);

  // 🎯 3. UPDATE ORDER STATUS - SỬA LẠI ĐỂ TỐI ƯU
  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    if (!orderId) {
      console.error('❌ Order ID is required');
      return;
    }

    console.log('🧾 Updating order status:', orderId, '→', newStatus);

    // Tìm order hiện tại để backup
    const currentOrder = orders.find(order => order.id === orderId);
    if (!currentOrder) {
      console.error('❌ Order not found:', orderId);
      return;
    }

    // 🎯 BƯỚC 1: Cập nhật UI ngay lập tức
    setOrders(prev => {
      const updatedOrders = prev.map(order =>
        order.id === orderId 
          ? { 
              ...order, 
              status: newStatus,
              _source: 'local',
              _synced: false,
              updatedAt: new Date().toISOString()
            } 
          : order
      );
      
      // Nếu status là COMPLETED hoặc CANCELLED -> ẩn khỏi danh sách staff
      if (newStatus === 'COMPLETED' || newStatus === 'CANCELLED') {
        console.log('🎯 Hiding order from staff list:', orderId);
        return updatedOrders.filter(order => order.id !== orderId);
      }
      
      return updatedOrders;
    });

    // 🎯 BƯỚC 2: Gọi API để cập nhật database (background)
    try {
      console.log('📡 Calling updateOrderStatus API...');
      await orderService.updateOrderStatus(orderId, newStatus);
      console.log('✅ Order updated in database');
      
      setLastSync(new Date());
      console.log('🎉 Order status update completed successfully');
      
    } catch (err) {
      console.error('❌ Error updating order in database:', err);
      
      // Rollback nếu API fail
      setOrders(prev => {
        const rollbackOrders = prev.map(order =>
          order.id === orderId ? currentOrder : order
        );
        
        // Nếu order bị ẩn do status change, khôi phục lại
        if (!rollbackOrders.find(o => o.id === orderId)) {
          return [...rollbackOrders, currentOrder];
        }
        
        return rollbackOrders;
      });
      
      alert(`❌ Không thể cập nhật đơn hàng: ${err.message}`);
    }
  }, [orders]);

  // 🎯 4. ADD NEW ORDER REAL-TIME - HÀM MỚI
  const addNewOrder = useCallback((newOrder) => {
    console.log('🆕 Adding new order to context:', newOrder);
    
    setOrders(prev => {
      // Kiểm tra xem order đã tồn tại chưa
      const exists = prev.find(order => order.id === newOrder.id);
      if (exists) {
        console.log('⚠️ Order already exists, updating:', newOrder.id);
        return prev.map(order =>
          order.id === newOrder.id 
            ? { ...newOrder, _source: 'socket', _synced: true }
            : order
        );
      }
      
      // Thêm order mới
      console.log('✅ Adding new order to list:', newOrder.id);
      return [...prev, { ...newOrder, _source: 'socket', _synced: true }];
    });
    
    setLastSync(new Date());
  }, []);

  // 🎯 5. CÁC HÀM TIỆN ÍCH
  const forceReloadFromServer = useCallback(async () => {
    console.log('🚀 Force reloading from server...');
    await loadOrdersFromServer();
  }, [loadOrdersFromServer]);

  const clearLocalCache = useCallback(() => {
    if (window.confirm('Bạn có chắc muốn xóa cache local? Orders sẽ được tải lại từ server.')) {
      localStorage.removeItem('restaurant_orders');
      localStorage.removeItem('restaurant_orders_timestamp');
      setOrders([]);
      loadOrdersFromServer();
      console.log('🗑️ Local cache cleared');
    }
  }, [loadOrdersFromServer]);

  const getOrderStats = useCallback(() => {
    const pending = orders.filter(o => o.status === 'PENDING').length;
    const preparing = orders.filter(o => o.status === 'PREPARING').length;
    const ready = orders.filter(o => o.status === 'READY').length;
    const completed = orders.filter(o => o.status === 'COMPLETED').length;
    const cancelled = orders.filter(o => o.status === 'CANCELLED').length;
    
    return { 
      pending, 
      preparing, 
      ready,
      completed, 
      cancelled, 
      total: orders.length,
      active: pending + preparing + ready
    };
  }, [orders]);

  const checkConnection = useCallback(() => {
    const connected = orderService.isConnected && orderService.isConnected();
    setIsOnline(connected);
    return connected;
  }, []);

  // 🎯 6. SOCKET EVENT HANDLERS - SỬA LẠI QUAN TRỌNG
  useEffect(() => {
    console.log('🧠 OrderProvider mounted - Setting up socket listeners');
    
    // Setup socket listeners
    if (orderService.setOnNewOrder) {
      orderService.setOnNewOrder((newOrder) => {
        console.log('🆕 REAL-TIME: New order received via socket:', newOrder);
        addNewOrder(newOrder);
      });
    }
    
    if (orderService.setOnOrderUpdated) {
      orderService.setOnOrderUpdated(({ orderId, status }) => {
        console.log('🔄 REAL-TIME: Order updated via socket:', orderId, status);
        setOrders(prev =>
          prev.map(order =>
            order.id === orderId 
              ? { ...order, status, _source: 'socket', updatedAt: new Date().toISOString() }
              : order
          )
        );
      });
    }
    
    if (orderService.setOnOrdersList) {
      orderService.setOnOrdersList((ordersList) => {
        console.log('📦 REAL-TIME: Orders list received via socket:', ordersList.length);
        setOrders(ordersList);
        setLastSync(new Date());
      });
    }

    // Check connection status
    checkConnection();
    
    // Cleanup
    return () => {
      console.log('🧹 OrderProvider cleanup');
    };
  }, [addNewOrder, checkConnection]);

  // 🎯 7. AUTO-RELOAD MỖI 30 GIÂY (fallback)
  useEffect(() => {
    const interval = setInterval(() => {
      // Chỉ reload nếu không có socket connection
      if (!isOnline) {
        console.log('🔄 Auto-reloading orders (socket offline)');
        loadOrdersFromServer();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isOnline, loadOrdersFromServer]);

  // 🎯 8. PROVIDER VALUE
  const value = {
    // State
    orders,
    isOnline,
    isLoading,
    lastSync,
    
    // Actions
    loadOrders: loadOrdersFromServer,
    updateOrderStatus,
    forceReloadFromServer,
    clearLocalCache,
    getOrderStats,
    checkConnection,
    addNewOrder, // 🔥 THÊM HÀM MỚI
    
    // Utilities
    hasOrders: orders.length > 0,
    pendingOrders: orders.filter(o => o.status === 'PENDING'),
    preparingOrders: orders.filter(o => o.status === 'PREPARING'),
    readyOrders: orders.filter(o => o.status === 'READY'),
    
    // Real-time helpers
    isRealTime: isOnline,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};