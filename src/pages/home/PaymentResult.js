import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function PaymentResult() {
  const { requestId } = useParams();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`http://localhost:8082/api/payments/status/${requestId}`);
        const result = await res.json();
        setStatus(result.data);
      } catch (error) {
        console.error("Lỗi khi kiểm tra trạng thái thanh toán:", error);
        setStatus("ERROR");
      }
    };

    fetchStatus();
  }, [requestId]);

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Kết quả thanh toán</h2>
      {status === "COMPLETED" && <p className="text-success">✅ Thanh toán thành công!</p>}
      {status === "FAILED" && <p className="text-danger">❌ Thanh toán thất bại.</p>}
      {status === "PENDING" && <p>⏳ Đang chờ xử lý...</p>}
      {status === "ERROR" && <p>⚠️ Không thể kiểm tra trạng thái thanh toán.</p>}
      {!status && <p>🔄 Đang kiểm tra...</p>}
    </div>
  );
}

export default PaymentResult;
