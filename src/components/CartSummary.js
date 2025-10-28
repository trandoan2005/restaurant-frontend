import React from 'react';

const CartSummary = ({ cart, onRemove, onAdd, customerName, customerPhone }) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePayment = async () => {
    try {
      const response = await fetch("http://localhost:8082/api/payments/create-online", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          paymentMethod: "MOMO",
          amount: total,
          orderId: `ORDER${Date.now()}`,
          customerName: customerName || "Khách lẻ",
          customerPhone: customerPhone || "0000000000"
        })
      });

      const result = await response.json();

      if (result.success && result.data.paymentUrl) {
        window.location.href = result.data.paymentUrl;
      } else {
        alert("Không thể tạo thanh toán. Vui lòng thử lại.");
      }
    } catch (error) {
      console.error("Lỗi khi gọi API thanh toán:", error);
      alert("Có lỗi xảy ra khi thanh toán.");
    }
  };

  return (
    <div className="cart-summary">
      <h3>🛒 Giỏ hàng ({cart.length})</h3>
      {cart.length === 0 ? (
        <p>Chưa có món nào</p>
      ) : (
        <>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <span>{item.title}</span>
              <div>
                <button onClick={() => onRemove(item.id)}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => onAdd(item)}>+</button>
              </div>
              <span>{(item.price * item.quantity).toLocaleString('vi-VN')}đ</span>
            </div>
          ))}
          <strong>Tổng: {total.toLocaleString('vi-VN')}đ</strong>
          <br />
          <button onClick={handlePayment} className="btn btn-primary" style={{ marginTop: '10px' }}>
            Thanh toán với Momo
          </button>
        </>
      )}
    </div>
  );
};

export default CartSummary;
