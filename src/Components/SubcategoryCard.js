// SubcategoryCard.js
import React from "react";
import { useCategoryViewTracker } from "../hooks/useCategoryViewTracker";
import { imageUrl } from "../utils/imageUrl";

const SubcategoryCard = ({ subcategory, onClick }) => {
  const viewRef = useCategoryViewTracker(subcategory.category_id);

  return (
    <div
      ref={viewRef}
      className="subcategory-card"
      onClick={onClick}
    >
      <img
        src={imageUrl(subcategory.thumbnail)}
        alt={subcategory.name}
        className="subcategory-image"
      />
      <div className="subcategory-tag">{subcategory.name}</div>
    </div>
  );
};

export default SubcategoryCard;
