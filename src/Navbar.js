import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import debounce from "lodash/debounce";
import { AuthContext } from "./context/AuthContext";
import API from "./api";
import "./Navbar.css";
import { useCart } from "./Components/CartContext";
import { checkConsent } from "./services/checkConsent";
import { imageUrl } from "./utils/imageUrl";

function Navbar() {
  const [isShrunk, setIsShrunk] = useState(false);
  const { cartCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  const { user } = useContext(AuthContext);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    setHasConsent(() => checkConsent());
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trackSearchQuery = async (term, resultsCount) => {
    try {
      await API.post('/analytics/user/track-search', {
        query: term,
        results_count: resultsCount
      });
    } catch (error) {
      console.log("Failed to track search query: ", error);
    }
  };

  const debouncedSearch = useCallback(
    debounce(async (term, consent) => {
      if (!term.trim()) {
        setSearchResults([]);
        setIsSearchLoading(false);
        return;
      }
      try {
        setIsSearchLoading(true);
        const res = await API.get(`/products/search-products?q=${encodeURIComponent(term)}&limit=5`);
        const list = Array.isArray(res.data) ? res.data : (res.data?.products || []);
        setSearchResults(list);
        setIsSearchLoading(false);
        if (consent) trackSearchQuery(term, list.length);
      } catch (err) {
        console.error("Error fetching products:", err);
        setSearchResults([]);
        setIsSearchLoading(false);
        if (consent) trackSearchQuery(term, 0);
      }
    }, 300),
    []
  );

  useEffect(() => {
    debouncedSearch(searchQuery, hasConsent);
    return () => debouncedSearch.cancel();
  }, [searchQuery, hasConsent, debouncedSearch]);

  const handleResultClick = () => {
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const uniqueCategories = searchResults.reduce((acc, product) => {
    if (product.slug && !acc.some((cat) => cat.slug === product.slug)) {
      acc.push({
        slug: product.slug,
        name: product.category_name,
        category_id: product.category_id
      });
    }
    return acc;
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsShrunk(currentScrollY > lastScrollY.current);
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMobileMenu = () => setIsMobileMenuOpen((open) => !open);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className={`navbar ${isShrunk ? "shrunk" : ""}`}>
      <div className="logo">
        <Link to="/">
          <img src="/images/l1.png" alt="Hardware Logo" />
        </Link>
      </div>

      <div className="nav-search-container" ref={searchContainerRef}>
        <div className="nav-search-input-wrap">
          <input
            type="text"
            placeholder="Search for a product"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onFocus={() => setIsSearchOpen(true)}
            className="nav-search-input"
            aria-label="Search for a product"
          />
          <FaSearch className="nav-search-icon" />
        </div>

        {isSearchOpen && searchQuery.trim() && (
          <ul className="nav-search-results">
            {isSearchLoading ? (
              <li className="nav-search-status">Loading products...</li>
            ) : searchResults.length > 0 ? (
              <>
                {searchResults.map((product) => (
                  <li key={product.product_id} className="nav-search-item">
                    <Link
                      to={`/products/${product.product_id}`}
                      className="nav-search-link"
                      onClick={handleResultClick}
                    >
                      <img
                        src={product.image_url ? imageUrl(product.image_url) : "/placeholder.jpg"}
                        alt={product.name}
                        className="nav-search-thumb"
                      />
                      <div className="nav-search-info">
                        <span className="nav-search-name">{product.name}</span>
                        <span className="nav-search-meta">
                          {product.category_name ? `${product.category_name} · ` : ""}
                          Rs.{Number(product.price).toFixed(2)}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
                {uniqueCategories.map((category) => (
                  <li className="nav-search-more" key={category.slug}>
                    <button
                      type="button"
                      className="nav-search-more-btn"
                      onClick={() => {
                        navigate(`/category/${category.slug}/products`, {
                          state: {
                            name: category.name,
                            cat_id: category.category_id
                          }
                        });
                        handleResultClick();
                      }}
                    >
                      See More Results in {category.name}
                    </button>
                  </li>
                ))}
              </>
            ) : (
              <li className="nav-search-status">No products found</li>
            )}
          </ul>
        )}
      </div>

      <button
        className={`hamburger ${isMobileMenuOpen ? "active" : ""}`}
        onClick={toggleMobileMenu}
        aria-label="Toggle menu"
        aria-expanded={isMobileMenuOpen}
        aria-controls="storefront-navigation"
      >
        <span />
        <span />
        <span />
      </button>

      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={closeMobileMenu} />
      )}

      <div id="storefront-navigation" className={`left ${isMobileMenuOpen ? "mobile-open" : ""}`}>
        <button
          className="mobile-close"
          onClick={closeMobileMenu}
          aria-label="Close menu"
        >
          <i className="fas fa-times"></i>
        </button>

        <ul className="nav-links">
          <li>
            <Link
              to="/"
              onClick={closeMobileMenu}
              className={location.pathname === "/" ? "active" : ""}
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/products"
              onClick={closeMobileMenu}
              className={location.pathname === "/products" ? "active" : ""}
            >
              Products
            </Link>
          </li>
          <li>
            <Link
              to="/categories"
              onClick={closeMobileMenu}
              className={location.pathname === "/categories" ? "active" : ""}
            >
              Categories
            </Link>
          </li>
          <li>
            <Link
              to="/about-us"
              onClick={closeMobileMenu}
              className={location.pathname === "/about-us" ? "active" : ""}
            >
              About
            </Link>
          </li>
          <li>
            <Link
              to="/contact-us"
              onClick={closeMobileMenu}
              className={location.pathname === "/contact-us" ? "active" : ""}
            >
              Contact
            </Link>
          </li>
          <li>
            <Link
              to="/feedback"
              onClick={closeMobileMenu}
              className={location.pathname === "/feedback" ? "active" : ""}
            >
              Feedback
            </Link>
          </li>

          {user ? (
            <li>
              <Link to="/profile" className="login-button" onClick={closeMobileMenu}>
                Profile
              </Link>
            </li>
          ) : (
            <li>
              <Link to="/login" className="login-button" onClick={closeMobileMenu}>
                Sign in
              </Link>
            </li>
          )}
        </ul>

        <div className="auth-section">
          <Link to="/cart" className="cart-icon" onClick={closeMobileMenu}>
            <i className="fas fa-shopping-cart"></i>
            <span className="cart-count">{cartCount}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
