import React from 'react';

const CartModal = ({ showCart, onClose, onCheckout }) => {
  if (!showCart) return null;

  return (
    <div className="cart-modal">
      <h3>Giỏ hàng</h3>
      {/* Nội dung giỏ hàng */}
      <button onClick={onCheckout}>Thanh toán</button>
      <button onClick={onClose}>Đóng</button>
    </div>
  );
};

export default CartModal;
