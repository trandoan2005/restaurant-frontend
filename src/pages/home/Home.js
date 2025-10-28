import React, { useState } from 'react';
import CustomerOrder from './CustomerOrder';

const Home = () => {
  const [tableNumber, setTableNumber] = useState(''); // THÊM STATE Ở ĐÂY

  return (
    <div className="home">
      <CustomerOrder 
        tableNumber={tableNumber}
        setTableNumber={setTableNumber}
      />
    </div>
  );
};

export default Home;