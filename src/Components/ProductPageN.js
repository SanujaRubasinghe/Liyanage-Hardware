import React, { useEffect, useState, useMemo } from 'react';
import { toast } from 'react-toastify';
import API from '../api';
import styles from './ProductPageN.module.css';
import ProductCard from './ProductCard';
import { useLocation, useParams } from 'react-router-dom';
import LoadingPage from './LoadingPage';
import ProductFilter from './ProductFilter';
import { Helmet } from 'react-helmet';

const itemsPerPage = 12;

// Collects selected category IDs plus all of their descendant subcategory IDs
const expandCategoryIds = (selectedIds, categories) => {
  const expanded = new Set(selectedIds.map(Number));
  let added = true;
  while (added) {
    added = false;
    categories.forEach((cat) => {
      if (
        cat.parent_category_id &&
        expanded.has(Number(cat.parent_category_id)) &&
        !expanded.has(Number(cat.category_id))
      ) {
        expanded.add(Number(cat.category_id));
        added = true;
      }
    });
  }
  return expanded;
};

const ProductPageN = () => {
  const location = useLocation();
  const { catid } = useParams();
  const state = location.state;

  const [currentPage, setCurrentPage] = useState(1);
  const [allProducts, setAllProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    categories: state?.cat_id ? [Number(state.cat_id)] : [],
    priceRange: [],
    brands: []
  });

  useEffect(() => {
    let cancelled = false;
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [productsRes, categoriesRes] = await Promise.all([
          API.get('/products'),
          API.get('/categories').catch(() => API.get('/categories/primary'))
        ]);

        if (cancelled) return;

        const productList = Array.isArray(productsRes.data)
          ? productsRes.data
          : (productsRes.data?.products || []);
        const categoryList = Array.isArray(categoriesRes.data)
          ? categoriesRes.data
          : (categoriesRes.data?.categories || []);

        setAllProducts(productList);
        setAllCategories(categoryList);

        // Pre-select category if navigated via /category/:catid/products or location.state
        if (state?.cat_id) {
          setFilters((prev) => ({ ...prev, categories: [Number(state.cat_id)] }));
        } else if (catid) {
          const matched = categoryList.find(
            (c) => String(c.slug) === String(catid) || String(c.category_id) === String(catid)
          );
          if (matched) {
            setFilters((prev) => ({ ...prev, categories: [Number(matched.category_id)] }));
          }
        } else {
          setFilters((prev) => ({ ...prev, categories: [] }));
        }

        setLoading(false);
      } catch (error) {
        if (!cancelled) {
          setLoading(false);
          toast.error('Error Loading Products');
        }
      }
    };
    fetchInitialData();
    return () => {
      cancelled = true;
    };
  }, [state?.cat_id, catid]);

  useEffect(() => {
    let result = [...allProducts];

    // Apply category filters (including descendant subcategories)
    if (filters.categories && filters.categories.length > 0) {
      const allowedIds = expandCategoryIds(filters.categories, allCategories);
      result = result.filter((product) => allowedIds.has(Number(product.category_id)));
    }

    // Apply price filters
    if (filters.priceRange && filters.priceRange.length > 0) {
      result = result.filter((product) =>
        filters.priceRange.some((range) => {
          const price = Number(product.price);
          if (range.max === null) return price >= range.min;
          return price >= range.min && price <= range.max;
        })
      );
    }

    // Apply brand filters
    if (filters.brands && filters.brands.length > 0) {
      result = result.filter((product) => filters.brands.includes(product.brand));
    }

    setFilteredProducts(result);
    setCurrentPage(1);
  }, [filters, allProducts, allCategories]);

  const headingTitle = useMemo(() => {
    if (filters.categories && filters.categories.length === 1) {
      const found = allCategories.find(
        (c) => Number(c.category_id) === Number(filters.categories[0])
      );
      if (found) return `Category: ${found.name}`;
      if (state?.name) return `Category: ${state.name}`;
    }
    if (filters.categories && filters.categories.length > 1) {
      return `Selected Categories (${filters.categories.length})`;
    }
    return 'All Products';
  }, [filters.categories, allCategories, state?.name]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  if (loading) {
    return <LoadingPage />;
  }

  return (
    <>
      <Helmet>
        <title>Our Products | New Liyanage Hardware</title>
        <meta
          name="description"
          content="Browse our wide range of hardware products and tools available at New Liyanage Hardware."
        />
        <link rel="canonical" href="https://newliyanagehardware.lk/products" />
        <meta property="og:title" content="Products" />
        <meta property="og:description" content="Find tools, building materials, and accessories." />
        <meta property="og:url" content="https://newliyanagehardware.lk/products" />
      </Helmet>
      <div className={styles.pageContainer}>
        <ProductFilter
          onFilterChange={setFilters}
          initialFilters={filters}
          categoriesList={allCategories}
        />

        <main className={styles.productList}>
          <div className={styles.banner}>
            <img src="/images/category/bathware/161.jpg" alt="Promo Banner" />
          </div>

          {filteredProducts.length === 0 && !loading && (
            <div className={styles.noProductsMessage}>
              <h3>No products match your filters</h3>
              <p>Try adjusting your filter criteria.</p>
            </div>
          )}

          {filteredProducts.length > 0 && (
            <>
              <h1>{headingTitle}</h1>

              <div className={styles.products}>
                {currentProducts.map((product, index) => (
                  <ProductCard key={product.product_id || index} product={product} />
                ))}
              </div>

              <div className={styles.pagination}>
                {Array.from({ length: totalPages }, (_, index) => (
                  <button
                    key={index}
                    className={`${styles.pageBtn} ${currentPage === index + 1 ? styles.active : ''}`}
                    onClick={() => setCurrentPage(index + 1)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
};

export default ProductPageN;
