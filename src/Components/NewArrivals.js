import React, { useState, useEffect } from "react";
import ProductCard from "./ProductCard";
import "./NewArrivals.css";
import PromotionalBanner from "./PromotionalBanner";
import API from "../api";

const NewArrivals = () => {
  const [products, setProducts] = useState([]);
  const [banner, setBanner] = useState(undefined);

  useEffect(() => {
    let cancelled = false;

    const fetchNewArrivalsData = async () => {
      const [productsRes, bannerRes] = await Promise.all([
        API.get('/products/new-arrivals').catch((err) => {
          console.error('Failed to fetch new arrivals:', err);
          return { data: [] };
        }),
        API.get('/content/promotional-banners/location/home-page-new-arrivals').catch(() => ({
          data: null
        }))
      ]);

      if (!cancelled) {
        const list = Array.isArray(productsRes.data)
          ? productsRes.data
          : (productsRes.data?.products || []);
        setProducts(list);
        setBanner(bannerRes.data);
      }
    };

    fetchNewArrivalsData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Hide section if admin explicitly disabled it or there are no products to display
  if (banner && banner.is_active !== undefined && !Boolean(banner.is_active)) {
    return null;
  }

  if (banner !== undefined && products.length === 0) {
    return null;
  }

  const sectionTitle = banner?.name?.trim() || "New Arrivals";

  return (
    <div className="product-list-wrapper">
      <div className="product-list-container">
        <h2 className="product-list-title">
          <span className="product-list-title-red" style={{ color: '#CC0100' }}>
            {sectionTitle}
          </span>
        </h2>

        <PromotionalBanner
          location="home-page-new-arrivals"
          bannerData={banner}
          fallbackImage="/images/b_c_image.jpg"
        />

        <div className="product-list-grid">
          {products.map((product, index) => (
            <ProductCard key={product.product_id || index} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NewArrivals;
