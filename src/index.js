import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
// import reportWebVitals from './reportWebVitals'; // Bạn có thể comment hoặc bỏ nếu không dùng

// THÊM DÒNG NÀY ĐỂ TẮT HOT RELOAD TẠM THỜI
if (module.hot) {
  module.hot.decline('./App');
  module.hot.decline('./pages/home/StaffOrders');
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Nếu không dùng reportWebVitals thì bỏ hoặc comment dòng dưới
// reportWebVitals();