import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom'; // ✅ THÊM IMPORT
import './StaffLogin.css';

const StaffLogin = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate(); // ✅ THÊM HOOK NÀY
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [registerSuccess, setRegisterSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setRegisterSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLoginMode) {
      // Đăng nhập
      if (!formData.username || !formData.password) {
        setError('Vui lòng nhập đầy đủ thông tin');
        return;
      }

      setIsLoggingIn(true);
      setError('');

      try {
        await login(formData.username, formData.password);
        // ✅ THÊM CHUYỂN HƯỚNG SAU KHI LOGIN THÀNH CÔNG
        console.log('✅ Login successful, redirecting to staff orders...');
        navigate('/staff/orders', { replace: true });
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoggingIn(false);
      }
    } else {
      // Đăng ký
      if (!formData.username || !formData.password || !formData.fullName || !formData.phone) {
        setError('Vui lòng nhập đầy đủ thông tin bắt buộc');
        return;
      }

      if (formData.password.length < 6) {
        setError('Mật khẩu phải có ít nhất 6 ký tự');
        return;
      }

      setIsRegistering(true);
      setError('');

      try {
        await registerStaff(formData);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsRegistering(false);
      }
    }
  };

  // Hàm đăng ký staff - ĐÃ SỬA ROLE THÀNH "EMPLOYEE"
  const registerStaff = async (staffData) => {
    try {
      const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8082';
      
      console.log('🔗 Đang kết nối đến:', API_URL);
      
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: staffData.username,
          password: staffData.password,
          fullName: staffData.fullName,
          email: staffData.email || `${staffData.username}@coffee.pos`,
          phone: staffData.phone,
          role: "EMPLOYEE"
        }),
      });

      console.log('📤 Register request sent to:', `${API_URL}/api/auth/register`);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Register error response:', errorText);
        console.error('🔧 Response status:', response.status);
        
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.message || `Đăng ký thất bại (${response.status})`);
        } catch {
          throw new Error(errorText || `Đăng ký thất bại (${response.status})`);
        }
      }

      const result = await response.json();
      console.log('✅ Register success:', result);
      
      if (result.success) {
        setRegisterSuccess('✅ Đăng ký thành công! Vui lòng đăng nhập.');
        
        setTimeout(() => {
          setIsLoginMode(true);
          setFormData({
            username: '',
            password: '',
            fullName: '',
            email: '',
            phone: ''
          });
        }, 2000);
      } else {
        throw new Error(result.message || 'Đăng ký thất bại');
      }

      return result;
    } catch (error) {
      console.error('💥 Register exception:', error);
      throw new Error(error.message || 'Lỗi kết nối server');
    }
  };

  const switchMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setRegisterSuccess('');
    setFormData({
      username: '',
      password: '',
      fullName: '',
      email: '',
      phone: ''
    });
  };

  // Demo accounts
  const demoAccounts = [
    { username: 'staff01', password: '123456' },
    { username: 'manager', password: 'admin123' }
  ];

  const fillDemoAccount = (account) => {
    setFormData({
      username: account.username,
      password: account.password,
      fullName: '',
      email: '',
      phone: ''
    });
  };

  return (
    <div className="staff-login">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <span className="logo-icon">☕</span>
            <h1>CoffeePOS {isLoginMode ? 'Staff' : 'Đăng ký'}</h1>
          </div>
          <p className="login-subtitle">
            {isLoginMode ? 'Đăng nhập để quản lý nhà hàng' : 'Đăng ký tài khoản nhân viên mới'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Tên đăng nhập *</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Nhập tên đăng nhập"
              disabled={isLoggingIn || isRegistering}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mật khẩu *</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={isLoginMode ? "Nhập mật khẩu" : "Nhập mật khẩu (ít nhất 6 ký tự)"}
              disabled={isLoggingIn || isRegistering}
            />
          </div>

          {!isLoginMode && (
            <>
              <div className="form-group">
                <label htmlFor="fullName">Họ và tên *</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Nhập họ và tên đầy đủ"
                  disabled={isRegistering}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Nhập email (không bắt buộc)"
                  disabled={isRegistering}
                />
              </div>

              <div className="form-group">
                <label htmlFor="phone">Số điện thoại *</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại"
                  disabled={isRegistering}
                />
              </div>
            </>
          )}

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          {registerSuccess && (
            <div className="success-message">
              ✅ {registerSuccess}
            </div>
          )}

          <button 
            type="submit" 
            className={`login-btn ${!isLoginMode ? 'register-btn' : ''}`}
            disabled={isLoggingIn || isRegistering}
          >
            {isLoginMode ? (
              isLoggingIn ? (
                <>
                  <div className="spinner-small"></div>
                  Đang đăng nhập...
                </>
              ) : (
                '🔐 Đăng nhập'
              )
            ) : (
              isRegistering ? (
                <>
                  <div className="spinner-small"></div>
                  Đang đăng ký...
                </>
              ) : (
                '📝 Đăng ký tài khoản'
              )
            )}
          </button>
        </form>

        <div className="switch-mode">
          <p>
            {isLoginMode ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}
            <button 
              type="button" 
              className="switch-btn"
              onClick={switchMode}
              disabled={isLoggingIn || isRegistering}
            >
              {isLoginMode ? ' Đăng ký ngay' : ' Đăng nhập'}
            </button>
          </p>
        </div>

        {isLoginMode && (
          <div className="demo-accounts">
            <h3>Tài khoản demo:</h3>
            {demoAccounts.map((account, index) => (
              <div key={index} className="demo-account">
                <span><strong>User:</strong> {account.username}</span>
                <span><strong>Pass:</strong> {account.password}</span>
                <button
                  type="button"
                  className="fill-btn"
                  onClick={() => fillDemoAccount(account)}
                  disabled={isLoggingIn}
                >
                  Điền
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="login-footer">
          <p>
            {isLoginMode 
              ? '💼 Chỉ dành cho nhân viên và quản lý' 
              : '👥 Đăng ký tài khoản nhân viên mới'
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default StaffLogin;