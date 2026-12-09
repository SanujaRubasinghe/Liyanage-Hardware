import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="header-container-h">
      <img 
        src="/images/n3.png"
        alt="Free delivery on orders over Rs. 6,000. Open weekdays 8am to 5pm. Established in 2000. High quality service."
        className="header-image"
      />
      <div className="header-benefits" aria-label="Store information">
        <span>Free delivery over Rs. 6,000</span>
        <span>Weekdays, 8am–5pm</span>
        <span>Established 2000</span>
        <span>Quality service</span>
      </div>
    </header>
  );
};

export default Header;
