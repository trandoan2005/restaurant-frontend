// src/services/categoryService.js

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8082/api';

export const getCategories = async () => {
  try {
    console.log('📂 Đang tải danh mục từ API...');
    
    const response = await fetch(`${API_BASE}/categories`);
    
    if (!response.ok) {
      throw new Error(`Lỗi khi tải danh mục: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Đã tải danh mục:', result.data.length, 'danh mục');
      return result.data; // ✅ Lấy data từ ApiResponse
    } else {
      throw new Error(result.message || 'Lỗi tải danh mục');
    }
  } catch (error) {
    console.error('💥 Lỗi tải danh mục:', error);
    throw error;
  }
};