import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import styles from './AllProductD.module.css';
import API from '../api';
import { imageUrl } from '../utils/imageUrl';

const FALLBACK_BANNER = '/images/b_c_image.jpg';
const FALLBACK_PRODUCT_IMG = '/images/logoicon.png';

const getRowColumnCount = (width) => {
  if (width <= 350) return 1;
  if (width <= 1024) return 2;
  if (width <= 1200) return 3;
  return 4;
};

const CategoryProductRow = ({ category }) => {
  const [rowCols, setRowCols] = useState(() =>
    typeof window !== 'undefined' ? getRowColumnCount(window.innerWidth) : 4
  );
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    const fetchCategoryProducts = async () => {
      try {
        setLoading(true);
        const response = await API.get(`/products?categoryId=${category.category_id}`);
        const list = Array.isArray(response.data)
          ? response.data
          : (response.data?.products || []);
        if (!cancelled) {
          setProducts(list);
        }
      } catch (error) {
        console.error(`Failed to load products for category ${category.name}:`, error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchCategoryProducts();
    return () => {
      cancelled = true;
    };
  }, [category.category_id, category.name]);

  useEffect(() => {
    const handleResize = () => {
      setRowCols(getRowColumnCount(window.innerWidth));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navigateToCategory = () => {
    const slugOrId = category.slug || category.category_id;
    navigate(`/category/${slugOrId}/products`, {
      state: {
        cat_id: category.category_id,
        name: category.name
      }
    });
  };

  const handleBuyNow = (product) => {
    navigate('/buying', {
      state: {
        product: {
          product_id: product.product_id,
          name: product.name,
          sku: product.sku,
          price: product.price,
          quantity: 1,
          image: product.primary_image,
          delivery_available: product.delivery_available,
          cod_only: product.only_cod,
          colombo_only: product.only_colombo
        }
      }
    });
  };

  const handleDetails = (productId) => {
    navigate(`/products/${productId}`);
  };

  const displayedProducts = products.slice(0, rowCols);
  const isRowFull = displayedProducts.length >= rowCols;

  return (
    <div className={styles.productLayout}>
      <div
        className={styles.productSidebar}
        onClick={navigateToCategory}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigateToCategory();
          }
        }}
        style={{ cursor: 'pointer' }}
      >
        <h2>{category.name}</h2>
        <img
          src={imageUrl(category.thumbnail) || FALLBACK_BANNER}
          alt={category.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_BANNER;
          }}
        />
      </div>

      <div
        className={`${styles.productsFirstRow} ${isRowFull ? styles.productsFirstRowFull : ''}`}
      >
        {!loading && products.length === 0 && (
          <div className={styles.emptyProducts}>
            No products available in {category.name} yet.
          </div>
        )}

        {displayedProducts.map((product, idx) => (
          <div className={styles.productCard} key={`${product.product_id || product.sku}-${idx}`}>
            <img
              src={imageUrl(product.primary_image) || FALLBACK_PRODUCT_IMG}
              alt={product.name}
              className={styles.productImage}
              loading="lazy"
              onClick={() => handleDetails(product.product_id)}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_PRODUCT_IMG;
              }}
            />
            <div className={styles.productDetails}>
              <h3 className={styles.productTitle}>{product.name}</h3>
              {product.sku && <p className={styles.productPart}>Part Number: {product.sku}</p>}
              <p className={styles.productPrice}>
                Rs. {product.price} <span>inc VAT</span>
              </p>
              {product.unit && <p className={styles.productUnit}>{product.unit}</p>}
              <div className={styles.productActions}>
                <button
                  className={styles.buyToCart}
                  onClick={() => handleBuyNow(product)}
                  aria-label={`Buy ${product.name} now`}
                >
                  Buy now
                </button>
                <button
                  className={styles.addToCart1}
                  onClick={() => handleDetails(product.product_id)}
                  aria-label={`View details for ${product.name}`}
                >
                  Details
                </button>
              </div>
            </div>
          </div>
        ))}

        {products.length > 0 && (
          <div className={styles.seeAllArrowWrap}>
            <button
              type="button"
              className={styles.seeAllArrowBtn}
              onClick={navigateToCategory}
              aria-label={`See all products in ${category.name}`}
              title={`See all products in ${category.name}`}
            >
              <FiArrowRight />
            </button>
            <span className={styles.seeAllArrowLabel}>See All</span>
          </div>
        )}
      </div>
    </div>
  );
};

const HomeCategorySections = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const fetchCategories = async () => {
      try {
        const response = await API.get('/categories/primary');
        const list = Array.isArray(response.data)
          ? response.data
          : (response.data?.categories || []);
        if (!cancelled) {
          setCategories(list);
        }
      } catch (error) {
        console.error('Failed to fetch primary categories for homepage sections:', error);
      }
    };
    fetchCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  if (categories.length === 0) {
    return null;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {categories.map((category) => (
        <CategoryProductRow key={category.category_id} category={category} />
      ))}
    </div>
  );
};

export default HomeCategorySections;
