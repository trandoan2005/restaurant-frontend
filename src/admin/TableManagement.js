import React, { useState, useEffect } from 'react';
import { tableService } from '../services/tableService';
import './TableManagement.css';

const TableManagement = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    capacity: 4
  });

  // Load tables
  const loadTables = async () => {
    setLoading(true);
    try {
      let result;
      if (filterStatus === 'ALL') {
        result = await tableService.getAllTables();
      } else {
        result = await tableService.getTablesByStatus(filterStatus);
      }
      setTables(result.data || []);
    } catch (error) {
      console.error('Lỗi tải bàn:', error);
      alert('Lỗi tải danh sách bàn: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, [filterStatus]);

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'capacity' ? parseInt(value) || 0 : value
    }));
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTable) {
        // Update table - bạn cần thêm API update trong backend
        alert('Chức năng cập nhật đang phát triển');
      } else {
        // Create new table
        await tableService.createTable(formData);
        setShowForm(false);
        setFormData({ name: '', description: '', capacity: 4 });
        loadTables();
        alert('✅ Tạo bàn thành công!');
      }
    } catch (error) {
      alert('❌ Lỗi: ' + error.message);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (tableId, newStatus) => {
    try {
      await tableService.updateTableStatus(tableId, newStatus);
      loadTables();
      alert('✅ Cập nhật trạng thái thành công!');
    } catch (error) {
      alert('❌ Lỗi: ' + error.message);
    }
  };

  // Handle delete table
  const handleDeleteTable = async (tableId) => {
    if (!window.confirm('Bạn có chắc muốn xóa bàn này?')) return;
    
    try {
      await tableService.deleteTable(tableId);
      loadTables();
      alert('✅ Xóa bàn thành công!');
    } catch (error) {
      alert('❌ Lỗi: ' + error.message);
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE': return '#22c55e'; // green
      case 'OCCUPIED': return '#ef4444'; // red
      case 'RESERVED': return '#f59e0b'; // amber
      default: return '#6b7280'; // gray
    }
  };

  // Get status text
  const getStatusText = (status) => {
    switch (status) {
      case 'AVAILABLE': return '🟢 Trống';
      case 'OCCUPIED': return '🔴 Đang dùng';
      case 'RESERVED': return '🟡 Đã đặt';
      default: return status;
    }
  };

  return (
    <div className="table-management">
      {/* Header */}
      <div className="table-header">
        <h1>🍽️ Quản Lý Bàn</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          ➕ Thêm Bàn Mới
        </button>
      </div>

      {/* Filter */}
      <div className="filter-section">
        <label>Lọc theo trạng thái:</label>
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="ALL">Tất cả</option>
          <option value="AVAILABLE">Trống</option>
          <option value="OCCUPIED">Đang dùng</option>
          <option value="RESERVED">Đã đặt</option>
        </select>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>{editingTable ? 'Chỉnh Sửa Bàn' : 'Thêm Bàn Mới'}</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="table-form">
              <div className="form-group">
                <label>Tên bàn *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="VD: Bàn 1, Bàn VIP..."
                />
              </div>

              <div className="form-group">
                <label>Mô tả</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Mô tả vị trí, đặc điểm..."
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Sức chứa *</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleInputChange}
                  min="1"
                  max="20"
                  required
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={() => setShowForm(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn-primary">
                  {editingTable ? 'Cập Nhật' : 'Tạo Bàn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tables Grid */}
      {loading ? (
        <div className="loading">🔄 Đang tải danh sách bàn...</div>
      ) : (
        <div className="tables-grid">
          {tables.map(table => (
            <div key={table.id} className="table-card">
              <div className="table-header">
                <h3>{table.name}</h3>
                <span 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(table.status) }}
                >
                  {getStatusText(table.status)}
                </span>
              </div>

              <div className="table-info">
                <p>👥 Sức chứa: {table.capacity} người</p>
                {table.description && (
                  <p>📝 {table.description}</p>
                )}
                <p className="create-time">
                  ⏰ {new Date(table.createdAt).toLocaleDateString('vi-VN')}
                </p>
              </div>

              <div className="table-actions">
                {table.status === 'AVAILABLE' ? (
                  <button
                    onClick={() => handleStatusUpdate(table.id, 'OCCUPIED')}
                    className="btn btn-warning"
                  >
                    🪑 Đặt Bàn
                  </button>
                ) : table.status === 'OCCUPIED' ? (
                  <button
                    onClick={() => handleStatusUpdate(table.id, 'AVAILABLE')}
                    className="btn btn-success"
                  >
                    ✅ Giải Phóng
                  </button>
                ) : null}

                <button
                  onClick={() => handleDeleteTable(table.id)}
                  className="btn btn-danger"
                  disabled={table.status === 'OCCUPIED'}
                >
                  🗑️ Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && tables.length === 0 && (
        <div className="empty-state">
          <p>📭 Chưa có bàn nào</p>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            ➕ Thêm Bàn Đầu Tiên
          </button>
        </div>
      )}
    </div>
  );
};

export default TableManagement;