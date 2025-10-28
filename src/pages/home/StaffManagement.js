import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './StaffManagement.css';

const StaffManagement = () => {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    name: '',
    role: 'staff'
  });

  // Mock data - trong thực tế sẽ gọi API
  const mockStaff = [
    {
      id: 1,
      username: 'staff01',
      name: 'Nguyễn Văn A',
      role: 'staff',
      isActive: true,
      createdAt: new Date('2024-01-15')
    },
    {
      id: 2,
      username: 'staff02',
      name: 'Trần Thị B',
      role: 'staff',
      isActive: true,
      createdAt: new Date('2024-02-20')
    },
    {
      id: 3,
      username: 'manager',
      name: 'Lê Quản Lý',
      role: 'manager',
      isActive: true,
      createdAt: new Date('2024-01-01')
    }
  ];

  // Load staff list
  useEffect(() => {
    if (user?.role === 'manager') {
      loadStaffList();
    }
  }, [user]);

  const loadStaffList = async () => {
    try {
      setIsLoading(true);
      // Giả lập API call
      setTimeout(() => {
        setStaffList(mockStaff);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      setMessage(`Lỗi: ${error.message}`);
      setIsLoading(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.password || !formData.name) {
      setMessage('❌ Vui lòng nhập đầy đủ thông tin');
      return;
    }

    if (formData.password.length < 6) {
      setMessage('❌ Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    try {
      setIsLoading(true);
      
      // Giả lập API call
      setTimeout(() => {
        const newStaff = {
          id: staffList.length + 1,
          ...formData,
          isActive: true,
          createdAt: new Date()
        };
        
        setStaffList(prev => [...prev, newStaff]);
        setMessage('✅ Tạo tài khoản thành công!');
        setFormData({ username: '', password: '', name: '', role: 'staff' });
        setShowCreateForm(false);
        setIsLoading(false);
      }, 1500);
      
    } catch (error) {
      setMessage(`❌ Lỗi: ${error.message}`);
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setMessage(''); // Clear message when user types
  };

  const handleToggleStatus = (staffId) => {
    setStaffList(prev => 
      prev.map(staff => 
        staff.id === staffId 
          ? { ...staff, isActive: !staff.isActive }
          : staff
      )
    );
  };

  if (user?.role !== 'manager') {
    return (
      <div className="staff-management">
        <div className="access-denied">
          <div className="denied-icon">⛔</div>
          <h2>Truy Cập Bị Từ Chối</h2>
          <p>Chỉ quản lý mới có quyền truy cập trang này.</p>
          <p className="current-role">
            Vai trò hiện tại của bạn: <span className="role-badge">{user?.role === 'staff' ? 'Nhân Viên' : 'Không xác định'}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="staff-management">
      {/* Header */}
      <div className="management-header">
        <div className="header-content">
          <h1>👥 Quản Lý Nhân Viên</h1>
          <p className="header-subtitle">Quản lý tài khoản và phân quyền nhân viên</p>
        </div>
        <button 
          className="btn-create"
          onClick={() => setShowCreateForm(true)}
          disabled={isLoading}
        >
          <span className="btn-icon">➕</span>
          Tạo Tài Khoản Mới
        </button>
      </div>

      {/* Message Alert */}
      {message && (
        <div className={`message-alert ${message.includes('❌') ? 'error' : 'success'}`}>
          <span className="alert-icon">{message.includes('❌') ? '⚠️' : '✅'}</span>
          {message}
        </div>
      )}

      {/* Create Account Form Modal */}
      {showCreateForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>➕ Tạo Tài Khoản Mới</h3>
              <button 
                className="modal-close"
                onClick={() => setShowCreateForm(false)}
                disabled={isLoading}
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateAccount} className="staff-form">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Tên đăng nhập *</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    placeholder="vd: staff03"
                    className="form-input"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mật khẩu *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Ít nhất 6 ký tự"
                    className="form-input"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Họ tên *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Nhập họ tên đầy đủ"
                    className="form-input"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Vai trò</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="form-select"
                    disabled={isLoading}
                  >
                    <option value="staff">👨‍💼 Nhân Viên</option>
                    <option value="manager">👑 Quản Lý</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button 
                  type="submit" 
                  className="btn-submit"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Đang tạo...
                    </>
                  ) : (
                    '✅ Tạo Tài Khoản'
                  )}
                </button>
                <button 
                  type="button" 
                  className="btn-cancel"
                  onClick={() => setShowCreateForm(false)}
                  disabled={isLoading}
                >
                  ❌ Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff List Section */}
      <div className="staff-section">
        <div className="section-header">
          <h2>📋 Danh Sách Nhân Viên</h2>
          <div className="stats">
            <span className="stat-total">Tổng: {staffList.length}</span>
            <span className="stat-active">
              Đang hoạt động: {staffList.filter(s => s.isActive).length}
            </span>
          </div>
        </div>
        
        {isLoading ? (
          <div className="loading-state">
            <div className="loading-spinner large"></div>
            <p>Đang tải danh sách nhân viên...</p>
          </div>
        ) : (
          <div className="staff-grid">
            {staffList.map(staff => (
              <div key={staff.id} className={`staff-card ${!staff.isActive ? 'inactive' : ''}`}>
                <div className="card-header">
                  <div className="staff-avatar">
                    {staff.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                  </div>
                  <div className="staff-basic-info">
                    <h4 className="staff-name">{staff.name}</h4>
                    <p className="staff-username">@{staff.username}</p>
                  </div>
                  <div className="staff-role-badge">
                    <span className={`role ${staff.role}`}>
                      {staff.role === 'manager' ? '👑 Quản Lý' : '👨‍💼 Nhân Viên'}
                    </span>
                  </div>
                </div>
                
                <div className="card-body">
                  <div className="staff-details">
                    <div className="detail-item">
                      <span className="detail-label">Trạng thái:</span>
                      <span className={`status ${staff.isActive ? 'active' : 'inactive'}`}>
                        {staff.isActive ? '🟢 Đang hoạt động' : '🔴 Ngừng hoạt động'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Tham gia:</span>
                      <span className="join-date">
                        {new Date(staff.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="card-actions">
                  <button 
                    className={`btn-status ${staff.isActive ? 'deactivate' : 'activate'}`}
                    onClick={() => handleToggleStatus(staff.id)}
                  >
                    {staff.isActive ? '⏸️ Tạm ngừng' : '▶️ Kích hoạt'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {staffList.length === 0 && !isLoading && (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>Chưa có nhân viên nào</h3>
            <p>Nhấn nút "Tạo Tài Khoản Mới" để thêm nhân viên đầu tiên</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StaffManagement;