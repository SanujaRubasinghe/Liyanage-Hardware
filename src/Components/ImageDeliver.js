import React from 'react';
import './ImageComponent.css'; 

function ImageComponent(){
  return (
    <div className="delivery-banner">
      <img src="/images/deliver4.png" alt="Free delivery in Colombo" />
      <div className="delivery-banner-mobile">
        <strong>Free delivery in Colombo</strong>
        <span>Building materials, power tools, plumbing and electrical</span>
      </div>
    </div>
  );
};

export default ImageComponent;
