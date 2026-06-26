import React from 'react';

/**
 * @param {Object}   props
 * @param {Object}   props.dish      X
 * @param {boolean}  props.loading  
 * @param {Function} props.onToggle
 */
export default function DishCard({ dish, loading, onToggle }) {
  const { dishId, dishName, imageUrl, isPublished } = dish;

  return (
    <article className={`dish-card ${isPublished ? 'published' : 'unpublished'}`} data-dish-id={dishId}>
      <div className="dish-image-wrapper">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={dishName}
            className="dish-image"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="dish-image dish-image--placeholder" aria-label="No image" />
        )}

        <span className={`status-badge ${isPublished ? 'status-badge--published' : 'status-badge--unpublished'}`}>
          {isPublished ? '● Published' : '○ Unpublished'}
        </span>
      </div>

      <div className="dish-info">
        <h2 className="dish-name">{dishName}</h2>

        <button
          className={`toggle-btn ${isPublished ? 'toggle-btn--unpublish' : 'toggle-btn--publish'}`}
          onClick={() => onToggle(dishId)}
          disabled={loading}
          aria-label={isPublished ? `Unpublish ${dishName}` : `Publish ${dishName}`}
        >
          {loading ? 'Saving…' : isPublished ? 'Unpublish' : 'Publish'}
        </button>
      </div>
    </article>
  );
}
