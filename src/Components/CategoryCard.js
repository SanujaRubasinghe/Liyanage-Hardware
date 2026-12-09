// CategoryCard.js
import React from 'react';
import { useCategoryViewTracker } from '../hooks/useCategoryViewTracker';
import styles from './MainCategories.module.css';
import { imageUrl } from '../utils/imageUrl';

const CategoryCard = ({ cat, onClick }) => {
  const viewRef = useCategoryViewTracker(cat.category_id);
  
  return (
    <div
      ref={viewRef}
      className={styles.miniCategoryCard}
      onClick={onClick}
    >
      <img
        src={imageUrl(cat.thumbnail)}
        alt={cat.name}
        className={styles.miniCategoryImage}
      />
      <div className={styles.miniCategoryTag}>{cat.name}</div>
    </div>
  );
};

export default CategoryCard;
