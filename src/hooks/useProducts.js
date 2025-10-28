import { useState, useEffect } from 'react';
import { fetchProducts, filterProductsByCategory } from '../services/productService';

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', 'Coffee', 'Dessert', 'Instant']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');

  // Fetch products
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await fetchProducts();
      
      if (result.success) {
        setProducts(result.data);
        setCategories(result.categories);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(`Lỗi không xác định: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on active category
  const filteredProducts = filterProductsByCategory(products, activeCategory);

  // Refresh products
  const refreshProducts = () => {
    setError(null);
    loadProducts();
  };

  // Load products on component mount
  useEffect(() => {
    loadProducts();
  }, []);

  return {
    products,
    filteredProducts,
    categories,
    loading,
    error,
    activeCategory,
    setActiveCategory,
    refreshProducts,
    loadProducts
  };
};