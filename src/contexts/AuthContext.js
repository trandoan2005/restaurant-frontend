import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState(null);

  // ✅ API Base URL - khớp với backend Spring Boot
  const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8082/api';

  useEffect(() => {
    // Kiểm tra token trong localStorage
    const savedToken = localStorage.getItem('staff_token');
    const savedUser = localStorage.getItem('staff_user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  // 🔐 Hàm đăng nhập với API - ĐÃ THÊM setIsLoading
  const login = async (username, password) => {
    setIsLoading(true); // ✅ THÊM DÒNG NÀY
    try {
      console.log('🔐 Đang đăng nhập với API...');
      
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      console.log('📊 Login response status:', response.status);

      // ✅ SỬA: Xử lý response tốt hơn
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Login error response:', errorText);
        
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.message || 'Đăng nhập thất bại');
        } catch {
          throw new Error(errorText || 'Đăng nhập thất bại');
        }
      }

      const result = await response.json();
      console.log('📋 Login response data:', result);
      
      if (!result.success) {
        throw new Error(result.message || 'Đăng nhập thất bại');
      }

      // ✅ Lấy data từ JwtResponse
      const userData = result.data;
      const userToken = userData.token;
      
      setUser({
        id: userData.id,
        username: userData.username,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        role: userData.role
      });
      setToken(userToken);
      
      localStorage.setItem('staff_token', userToken);
      localStorage.setItem('staff_user', JSON.stringify({
        id: userData.id,
        username: userData.username,
        fullName: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        role: userData.role
      }));

      console.log('✅ Đăng nhập thành công:', userData.fullName, '- Role:', userData.role);
      return userData;

    } catch (error) {
      console.error('💥 Lỗi đăng nhập:', error);
      throw error;
    } finally {
      setIsLoading(false); // ✅ THÊM DÒNG NÀY
    }
  };

  // 🚪 Hàm đăng xuất
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('staff_token');
    localStorage.removeItem('staff_user');
    console.log('🚪 Đã đăng xuất');
  };

  // 🔄 Hàm đổi mật khẩu
  const changePassword = async (currentPassword, newPassword) => {
    try {
      const response = await fetch(`${API_BASE}/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Đổi mật khẩu thất bại');
      }

      return result;

    } catch (error) {
      console.error('💥 Lỗi đổi mật khẩu:', error);
      throw error;
    }
  };

  // ✅ THÊM CÁC HÀM KIỂM TRA ROLE
  const isAdmin = () => {
    return user?.role === 'ADMIN';
  };

  const isStaff = () => {
    return user?.role === 'EMPLOYEE' || user?.role === 'ADMIN';
  };

  const isCustomer = () => {
    return user?.role === 'CUSTOMER';
  };

  const value = {
    user,
    token,
    login,
    logout,
    changePassword,
    isLoading,
    isAdmin,     // ✅ THÊM
    isStaff,     // ✅ THÊM  
    isCustomer   // ✅ THÊM
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};