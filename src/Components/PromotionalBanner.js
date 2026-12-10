import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import API from '../api';
import { imageUrl } from '../utils/imageUrl';
import './PromotionalBanner.css';

const PromotionalBanner = ({ location, bannerData, fallbackImage }) => {
  const [banner, setBanner] = useState(bannerData || null);
  const [isLoading, setIsLoading] = useState(bannerData === undefined);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bannerData !== undefined) {
      setBanner(bannerData);
      setIsLoading(false);
      return;
    }

    const fetchBanner = async () => {
      try {
        setIsLoading(true);
        const response = await API.get(`/content/promotional-banners/location/${location}`);
        setBanner(response.data);
        setError(null);
      } catch (err) {
        setError('Banner not available');
        console.error('Error fetching promotional banner:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBanner();
  }, [location, bannerData]);

  if (isLoading) {
    return <div className="skeleton-loader"></div>;
  }

  const resolvedImg = banner?.current_image?.image_url
    ? imageUrl(banner.current_image.image_url)
    : (fallbackImage || null);

  if ((error && !fallbackImage) || !resolvedImg) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="banner-card"
    >
      <img
        src={resolvedImg}
        alt={banner?.current_image?.alt_text || banner?.name || 'Promotional Banner'}
        className="banner-image"
        onError={(e) => {
          if (fallbackImage && e.currentTarget.src !== window.location.origin + fallbackImage) {
            e.currentTarget.onerror = null;
            e.currentTarget.src = fallbackImage;
          }
        }}
      />
      {banner?.description && (
        <div className="banner-description-overlay">
          <p className="banner-description-text">{banner.description}</p>
        </div>
      )}
    </motion.div>
  );
};

export default PromotionalBanner;
