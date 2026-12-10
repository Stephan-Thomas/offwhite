import { FALLBACK_SVG } from '../data/catalog.js';
import { HeartIcon } from './Icons.jsx';

/**
 * Reusable product card used in carousels and search results.
 */
export default function ProductCard({ product, isSaved, onToggleWishlist, onQuickView }) {
  return (
    <article className="product-card">
      <div className="product-card__media" onClick={() => onQuickView(product)}>
        {product.season && <span className="product-card__season">{product.season}</span>}

        <button
          type="button"
          className={`product-card__wishlist ${isSaved ? 'is-saved' : ''}`}
          aria-label={`Toggle wishlist for ${product.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
        >
          <HeartIcon width={16} height={15} filled={isSaved} />
        </button>

        <img
          src={product.img}
          alt={product.title}
          className="product-card__img product-card__img--primary"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SVG;
          }}
        />
        <img
          src={product.altImg}
          alt={`${product.title} alternate view`}
          className="product-card__img product-card__img--alt"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SVG;
          }}
        />
      </div>

      <div className="product-card__body">
        <h3 className="product-card__title" onClick={() => onQuickView(product)}>
          {product.title}
        </h3>
        <div className="product-card__price-row">
          <span>£{product.price}</span>
          {product.oldPrice && <span className="product-card__old-price">£{product.oldPrice}</span>}
          {product.discount && <span>({product.discount})</span>}
        </div>
        {(product.badge || product.soldOut) && (
          <div className="product-card__badges">
            {product.badge && <span className="product-card__badge">{product.badge}</span>}
            {product.soldOut && (
              <span className="product-card__badge product-card__badge--soldout">Sold out</span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
