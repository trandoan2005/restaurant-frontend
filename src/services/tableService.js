const API_URL = 'http://localhost:8082/api';

export const tableService = {
  // Lấy tất cả bàn
  getAllTables: async () => {
    try {
      console.log('🛋️ Đang tải danh sách bàn...');
      const response = await fetch(`${API_URL}/tables`);
      if (!response.ok) throw new Error('Lỗi tải danh sách bàn');
      const result = await response.json();
      console.log('✅ Đã tải bàn:', result.data?.length || 0, 'bàn');
      return result;
    } catch (error) {
      console.error('❌ Lỗi tải bàn:', error);
      throw error;
    }
  },

  // Tạo bàn mới
  createTable: async (tableData) => {
    try {
      console.log('➕ Đang tạo bàn mới:', tableData);
      const response = await fetch(`${API_URL}/tables`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tableData),
      });
      if (!response.ok) throw new Error('Lỗi tạo bàn');
      const result = await response.json();
      console.log('✅ Đã tạo bàn:', result.data);
      return result;
    } catch (error) {
      console.error('❌ Lỗi tạo bàn:', error);
      throw error;
    }
  },

  // Cập nhật trạng thái bàn
// Cập nhật trạng thái bàn - ĐÃ SỬA
updateTableStatus: async (id, status) => {
  try {
    console.log('🔄 Đang cập nhật trạng thái bàn:', id, status);
    
    // THÊM: Đọc error message từ backend
    const response = await fetch(`${API_URL}/tables/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    
    if (!response.ok) {
      // THÊM: Đọc chi tiết lỗi từ backend
      const errorData = await response.json();
      console.error('❌ Backend error:', errorData);
      throw new Error(errorData.message || `Lỗi cập nhật trạng thái: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('✅ Đã cập nhật trạng thái:', result.data);
    return result;
  } catch (error) {
    console.error('❌ Lỗi cập nhật trạng thái:', error);
    throw error;
  }
},
  // Xóa bàn
  deleteTable: async (id) => {
    try {
      console.log('🗑️ Đang xóa bàn:', id);
      const response = await fetch(`${API_URL}/tables/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Lỗi xóa bàn');
      const result = await response.json();
      console.log('✅ Đã xóa bàn');
      return result;
    } catch (error) {
      console.error('❌ Lỗi xóa bàn:', error);
      throw error;
    }
  },

  // Lấy bàn theo trạng thái
  getTablesByStatus: async (status) => {
    try {
      console.log('🔍 Đang lọc bàn theo trạng thái:', status);
      const response = await fetch(`${API_URL}/tables/status/${status}`);
      if (!response.ok) throw new Error('Lỗi lọc bàn');
      const result = await response.json();
      console.log('✅ Đã lọc bàn:', result.data?.length || 0, 'bàn');
      return result;
    } catch (error) {
      console.error('❌ Lỗi lọc bàn:', error);
      throw error;
    }
  }
};