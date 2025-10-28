import React from 'react';

const ProductCard = ({ product, onAdd }) => {
  const canAdd = product.stockQuantity > 0;

  return (
    <div className="product-card">
      <img src={product.photo || '/images/default.jpg'} alt={product.title} />
      <h4>{product.title}</h4>
      <p>{product.price.toLocaleString('vi-VN')}đ</p>
      <button
        onClick={() => onAdd(product)}
        disabled={!canAdd}
      >
        {canAdd ? '+ Thêm' : '❌ Hết hàng'}
      </button>
    </div>
  );
};

export default ProductCard;
