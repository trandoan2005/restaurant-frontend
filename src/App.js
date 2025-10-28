// src/App.js
import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext'; // ✅ IMPORT AuthProvider
import { OrderProvider } from './contexts/OrderContext';
import Header from './layouts/Header';
import Footer from './layouts/Footer';
import Main from './layouts/Main';
import "./assets/scss/style.scss";

function App() {
  const [showBlog, setShowBlog] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showChat, setShowChat] = useState(false);

  return (
    <AuthProvider> {/* ✅ BỌC TOÀN BỘ APP VỚI AuthProvider */}
      <OrderProvider>
        <div className="App">
          <Header 
            onShowBlog={setShowBlog} 
            onToggleCart={() => setShowCart(!showCart)}
            onToggleChat={() => setShowChat(!showChat)}
          />
          <Main 
            showBlog={showBlog} 
            setShowBlog={setShowBlog}
            showCart={showCart}
            setShowCart={setShowCart}
            showChat={showChat}
            setShowChat={setShowChat}
          />
          <Footer />
        </div>
      </OrderProvider>
    </AuthProvider>
  );
}

export default App;