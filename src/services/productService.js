// src/services/productService.js

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8082/api';

export const getProducts = async () => {
  try {
    console.log('🛍️ Đang tải sản phẩm từ API...');
    
    const response = await fetch(`${API_BASE}/products`);
    
    if (!response.ok) {
      throw new Error(`Lỗi khi tải sản phẩm: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Đã tải sản phẩm:', result.data.length, 'sản phẩm');
      return result.data; // ✅ Lấy data từ ApiResponse
    } else {
      throw new Error(result.message || 'Lỗi tải sản phẩm');
    }
  } catch (error) {
    console.error('💥 Lỗi tải sản phẩm:', error);
    throw error;
  }
};

export const getProductsByCategory = async (categoryId) => {
  try {
    const response = await fetch(`${API_BASE}/products/category/${categoryId}`);
    
    if (!response.ok) {
      throw new Error(`Lỗi khi tải sản phẩm theo danh mục: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.message || 'Lỗi tải sản phẩm theo danh mục');
    }
  } catch (error) {
    console.error('💥 Lỗi tải sản phẩm theo danh mục:', error);
    throw error;
  }
};