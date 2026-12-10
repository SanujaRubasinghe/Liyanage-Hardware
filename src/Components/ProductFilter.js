import React, { useState, useEffect, useMemo } from 'react';
import { debounce } from 'lodash';
import API from '../api';
import './ProductFilter.css';
import { FiFilter, FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi';

const buildOrderedCategoryTree = (categories) => {
  const byParent = new Map();
  categories.forEach((cat) => {
    const key = cat.parent_category_id || 'root';
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(cat);
  });

  const ordered = [];
  const walk = (parentId, depth) => {
    const children = byParent.get(parentId) || [];
    children
      .slice()
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .forEach((child) => {
        ordered.push({ ...child, depth });
        walk(child.category_id, depth + 1);
      });
  };

  walk('root', 0);
  // Append any orphan subcategories whose parent was inactive
  if (ordered.length < categories.length) {
    const seen = new Set(ordered.map((c) => c.category_id));
    categories.forEach((c) => {
      if (!seen.has(c.category_id)) ordered.push({ ...c, depth: 0 });
    });
  }
  return ordered;
};

const ProductFilter = ({ onFilterChange, initialFilters, categoriesList }) => {
  const [selectedFilters, setSelectedFilters] = useState({
    categories: [],
    priceRange: [],
    brands: [],
    ...initialFilters
  });
  const [fetchedCategories, setFetchedCategories] = useState([]);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [openSections, setOpenSections] = useState({
    category: true,
    price: true,
    brand: true
  });

  // Sync external initialFilters.categories when navigating from a category card/link
  const externalCategoriesKey = JSON.stringify(initialFilters?.categories || []);
  useEffect(() => {
    const parsed = JSON.parse(externalCategoriesKey);
    setSelectedFilters((prev) => {
      if (JSON.stringify(prev.categories || []) === externalCategoriesKey) {
        return prev;
      }
      return { ...prev, categories: parsed };
    });
  }, [externalCategoriesKey]);

  const debouncedFilterUpdate = useMemo(
    () => debounce(onFilterChange, 200),
    [onFilterChange]
  );

  useEffect(() => {
    debouncedFilterUpdate(selectedFilters);
    return () => debouncedFilterUpdate.cancel();
  }, [selectedFilters, debouncedFilterUpdate]);

  // Fetch categories (if not passed by parent) and brands
  useEffect(() => {
    if (!categoriesList) {
      const fetchCategories = async () => {
        try {
          const res = await API.get('/categories').catch(() => API.get('/categories/primary'));
          const list = Array.isArray(res.data) ? res.data : (res.data?.categories || []);
          setFetchedCategories(list);
        } catch (err) {
          console.error('Error fetching categories:', err);
        }
      };
      fetchCategories();
    }
  }, [categoriesList]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await API.get('/products/brands');
        const list = Array.isArray(response.data) ? response.data : (response.data?.brands || []);
        setAvailableBrands(list.filter(Boolean));
      } catch (error) {
        console.error('Error fetching brands:', error);
      }
    };
    fetchBrands();
  }, []);

  const orderedCategories = useMemo(
    () => buildOrderedCategoryTree(categoriesList || fetchedCategories),
    [categoriesList, fetchedCategories]
  );

  const handleCategoryChange = (categoryId, isChecked) => {
    const idNum = Number(categoryId);
    setSelectedFilters((prev) => {
      const current = (prev.categories || []).map(Number);
      const next = isChecked
        ? Array.from(new Set([...current, idNum]))
        : current.filter((id) => id !== idNum);
      return { ...prev, categories: next };
    });
  };

  const handlePriceChange = (range, isChecked) => {
    setSelectedFilters((prev) => {
      const newPriceRanges = isChecked
        ? [...prev.priceRange, range]
        : prev.priceRange.filter((r) => r.label !== range.label);
      return { ...prev, priceRange: newPriceRanges };
    });
  };

  const handleBrandChange = (brand, isChecked) => {
    setSelectedFilters((prev) => {
      const newBrands = isChecked
        ? [...prev.brands, brand]
        : prev.brands.filter((b) => b !== brand);
      return { ...prev, brands: newBrands };
    });
  };

  const clearFilters = () => {
    setSelectedFilters({ categories: [], priceRange: [], brands: [] });
  };

  const toggleAccordion = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const priceRanges = [
    { label: 'Under Rs.500', min: 0, max: 500 },
    { label: 'Rs.500 - Rs.1000', min: 500, max: 1000 },
    { label: 'Rs.1000 - Rs.20000', min: 1000, max: 20000 },
    { label: 'Over Rs.20000', min: 20000, max: null }
  ];

  return (
    <>
      {/* Mobile Filter Toggle Button */}
      <button
        className="mobile-filter-toggle"
        onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
      >
        <FiFilter />
        <span>{isMobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}</span>
        {isMobileFiltersOpen ? <FiX /> : <FiChevronDown />}
      </button>

      {/* Mobile Backdrop */}
      {isMobileFiltersOpen && (
        <div
          className="mobile-filter-backdrop"
          onClick={() => setIsMobileFiltersOpen(false)}
        />
      )}

      {/* Filter Panel */}
      <aside className={`product-filters__panel ${isMobileFiltersOpen ? 'mobile-open' : ''}`}>
        <div className="product-filters__header">
          <h3 className="product-filters__title">Filter Products</h3>
          <button
            className="product-filters__close-button"
            onClick={() => setIsMobileFiltersOpen(false)}
            aria-label="Close filters"
          >
            <FiX />
          </button>
        </div>

        {/* Categories Filter */}
        <div className="product-filters__group">
          <button
            type="button"
            className="product-filters__group-header"
            onClick={() => toggleAccordion('category')}
            aria-expanded={openSections.category}
          >
            <h4>Categories</h4>
            {openSections.category ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          <div className={`product-filters__group-content ${openSections.category ? 'open' : ''}`}>
            {orderedCategories.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#888', margin: '8px 0' }}>
                No categories available
              </p>
            ) : (
              orderedCategories.map((cat) => {
                const indentClass =
                  cat.depth === 1
                    ? 'product-filters__option--sub'
                    : cat.depth >= 2
                      ? 'product-filters__option--sub2'
                      : '';
                const isChecked = (selectedFilters.categories || [])
                  .map(Number)
                  .includes(Number(cat.category_id));
                return (
                  <label
                    key={cat.category_id}
                    className={`product-filters__option ${indentClass}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => handleCategoryChange(cat.category_id, e.target.checked)}
                    />
                    <span className="product-filters__option-label">{cat.name}</span>
                  </label>
                );
              })
            )}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="product-filters__group">
          <button
            type="button"
            className="product-filters__group-header"
            onClick={() => toggleAccordion('price')}
            aria-expanded={openSections.price}
          >
            <h4>Price Range</h4>
            {openSections.price ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          <div className={`product-filters__group-content ${openSections.price ? 'open' : ''}`}>
            {priceRanges.map((range, i) => (
              <label key={i} className="product-filters__option">
                <input
                  type="checkbox"
                  checked={selectedFilters.priceRange.some((r) => r.label === range.label)}
                  onChange={(e) => handlePriceChange(range, e.target.checked)}
                />
                <span className="product-filters__option-label">{range.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Brand Filter */}
        <div className="product-filters__group">
          <button
            type="button"
            className="product-filters__group-header"
            onClick={() => toggleAccordion('brand')}
            aria-expanded={openSections.brand}
          >
            <h4>Brand</h4>
            {openSections.brand ? <FiChevronUp /> : <FiChevronDown />}
          </button>
          <div className={`product-filters__group-content ${openSections.brand ? 'open' : ''}`}>
            {availableBrands.map((brand, i) => (
              <label key={i} className="product-filters__option">
                <input
                  type="checkbox"
                  checked={selectedFilters.brands.includes(brand)}
                  onChange={(e) => handleBrandChange(brand, e.target.checked)}
                />
                <span className="product-filters__option-label">{brand}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="button" className="product-filters__clear-button" onClick={clearFilters}>
          Clear Filters
        </button>
      </aside>
    </>
  );
};

export default ProductFilter;
