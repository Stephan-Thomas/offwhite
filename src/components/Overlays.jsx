import { useEffect, useRef, useState } from 'react';
import { ALL_PRODUCTS, FALLBACK_SVG, MEGA_MENUS } from '../data/catalog.js';
import { CloseIcon, SearchIcon } from './Icons.jsx';
import ProductCard from './ProductCard.jsx';

/**
 * Full-screen product search overlay.
 */
export function SearchOverlay({ isOpen, onClose, products = ALL_PRODUCTS, wishlist, onToggleWishlist, onQuickView }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.colorway || '').toLowerCase().includes(q) ||
          (p.badge || '').toLowerCase().includes(q)
      )
    : products;

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search products">
      <div className="search-overlay__bar">
        <div className="search-overlay__input-wrap">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            className="search-overlay__input"
            placeholder="SEARCH"
            aria-label="Search FDEE products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}>
          <CloseIcon size={16} />
        </button>
      </div>
      <div className="search-overlay__results">
        {matches.length === 0 ? (
          <p>NO PRODUCTS FOUND.</p>
        ) : (
          matches.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onQuickView={(p) => {
                onClose();
                onQuickView(p);
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

/**
 * Slide-over shopping bag drawer with quantity controls and OWEXTRA20 promo code support.
 */
export function BagDrawer({
  isOpen,
  onClose,
  bag,
  products = ALL_PRODUCTS,
  onUpdateQty,
  onRemoveItem,
  promoApplied,
  onApplyPromo,
  settings,
}) {
  const [promoInput, setPromoInput] = useState(promoApplied ? (settings?.promoCode || 'OWEXTRA20') : '');
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const totalCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = bag.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? sum + Number(product.price || 0) * item.qty : sum;
  }, 0);
  const discount = promoApplied ? Math.round(subtotal * ((Number(settings?.promoDiscountPercent ?? 20)) / 100)) : 0;
  const total = subtotal - discount;

  return (
    <aside
      className={`drawer ${isOpen ? 'is-open' : ''}`}
      aria-hidden={!isOpen}
      aria-label="Shopping Bag"
    >
      <div className="drawer__header">
        <h3>SHOPPING BAG ({totalCount})</h3>
        <button type="button" className="icon-btn" aria-label="Close bag" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="drawer__body">
        {bag.length === 0 ? (
          <p>YOUR SHOPPING BAG IS EMPTY.</p>
        ) : (
          bag.map((item, idx) => {
            const product = products.find((p) => p.id === item.id);
            if (!product) return null;
            return (
              <div key={`${item.id}-${item.size}`} className="bag-item">
                <img
                  src={product.img}
                  alt={product.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_SVG;
                  }}
                />
                <div>
                  <div className="bag-item__title">{product.title}</div>
                  <div className="bag-item__meta">
                    SIZE: {item.size} · £{product.price}
                  </div>
                  <div className="bag-item__controls">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Decrease quantity"
                      onClick={() => onUpdateQty(idx, -1)}
                    >
                      -
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Increase quantity"
                      onClick={() => onUpdateQty(idx, 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => onRemoveItem(idx)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {bag.length > 0 && (
        <div className="drawer__footer">
          <form
            className="bag-promo-form"
            onSubmit={(e) => {
              e.preventDefault();
              onApplyPromo(promoInput.trim().toUpperCase() === String(settings?.promoCode || 'OWEXTRA20').toUpperCase());
            }}
          >
            <input
              type="text"
              className="bag-promo-input"
              placeholder={`PROMO CODE (${settings?.promoCode || 'OWEXTRA20'})`}
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
            />
            <button type="submit" className="ow-cta bag-promo-btn">
              APPLY
            </button>
          </form>
          {promoApplied && (
            <div style={{ fontSize: '12px' }}>OWEXTRA20 APPLIED: -£{discount}</div>
          )}
          <div className="bag-subtotal-row">
            <span>SUBTOTAL</span>
            <span>£{total}</span>
          </div>
          <button
            type="button"
            className="ow-cta"
            style={{ width: '100%', textAlign: 'center' }}
            onClick={() => setCheckoutNotice(true)}
          >
            PROCEED TO CHECKOUT
          </button>
          {checkoutNotice && (
            <p style={{ fontSize: '12px' }}>DEMO CHECKOUT READY — ORDER SUMMARY PREPARED.</p>
          )}
        </div>
      )}
    </aside>
  );
}

/**
 * Slide-over wishlist drawer.
 */
export function WishlistDrawer({ isOpen, onClose, wishlist, products = ALL_PRODUCTS, onToggleWishlist, onAddToBag }) {
  return (
    <aside
      className={`drawer ${isOpen ? 'is-open' : ''}`}
      aria-hidden={!isOpen}
      aria-label="Wishlist"
    >
      <div className="drawer__header">
        <h3>WISHLIST ({wishlist.length})</h3>
        <button type="button" className="icon-btn" aria-label="Close wishlist" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="drawer__body">
        {wishlist.length === 0 ? (
          <p>NO ITEMS SAVED TO YOUR WISHLIST YET.</p>
        ) : (
          wishlist.map((id) => {
            const product = products.find((p) => p.id === id);
            if (!product) return null;
            return (
              <div key={id} className="bag-item">
                <img
                  src={product.img}
                  alt={product.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_SVG;
                  }}
                />
                <div>
                  <div className="bag-item__title">{product.title}</div>
                  <div className="bag-item__meta">£{product.price}</div>
                  <div className="bag-item__controls">
                    {product.soldOut ? (
                      <span style={{ fontSize: '12px' }}>SOLD OUT</span>
                    ) : (
                      <button
                        type="button"
                        className="ow-cta"
                        style={{ padding: '6px 10px', fontSize: '11px' }}
                        onClick={() => onAddToBag(product.id, product.sizes[0])}
                      >
                        ADD TO BAG
                      </button>
                    )}
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => onToggleWishlist(product.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}

/**
 * Slide-over mobile navigation drawer.
 */
export function MobileMenuDrawer({ isOpen, onClose }) {
  const sections = ['men', 'women', 'trainers', 'accessories', 'kids', 'brand', 'lab'];
  return (
    <aside
      className={`drawer drawer--left ${isOpen ? 'is-open' : ''}`}
      aria-hidden={!isOpen}
      aria-label="Mobile Navigation"
    >
      <div className="drawer__header">
        <h3>MENU</h3>
        <button type="button" className="icon-btn" aria-label="Close menu" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>
      <div className="drawer__body">
        {sections.map((key) => {
          const links = MEGA_MENUS[key].columns.flatMap((c) => c.links.slice(0, 4));
          return (
            <div key={key} className="mobile-nav-group">
              <div className="mobile-nav-group__title">{key.toUpperCase()}</div>
              <div className="mobile-nav-group__links">
                {links.map((link) => (
                  <a key={link} href={`#/catalogue?category=${encodeURIComponent(key)}&q=${encodeURIComponent(link)}`} onClick={onClose}>
                    {link}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

/**
 * Product quick-view modal with size selection and Add to Bag action.
 */
export function ProductQuickViewModal({ product, onClose, onAddToBag }) {
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || '');

  useEffect(() => {
    setSelectedSize(product?.sizes?.[0] || '');
  }, [product]);

  if (!product) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card modal-card--product" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          aria-label="Close product modal"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
        <div className="product-modal__content">
          <img
            src={product.img}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_SVG;
            }}
          />
          <div className="product-modal__info">
            <div style={{ fontSize: '12px' }}>
              {product.badge || product.season || 'FDEE™'}
            </div>
            <h2 className="product-modal__title">{product.title}</h2>
            <div style={{ fontSize: '12px' }}>COLORWAY: {product.colorway}</div>
            <div className="product-card__price-row" style={{ fontSize: '16px' }}>
              <span>£{product.price}</span>
              {product.oldPrice && (
                <span className="product-card__old-price">£{product.oldPrice}</span>
              )}
              {product.discount && <span>({product.discount})</span>}
            </div>
            <div>
              <div style={{ fontSize: '12px', marginBottom: '8px' }}>SELECT SIZE</div>
              <div className="product-modal__sizes">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-pill ${selectedSize === sz ? 'is-selected' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            {product.soldOut ? (
              <button
                type="button"
                className="ow-cta"
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              >
                SOLD OUT
              </button>
            ) : (
              <button
                type="button"
                className="ow-cta"
                onClick={() => onAddToBag(product.id, selectedSize)}
              >
                ADD TO BAG
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Sale promo modal ("EXTRA 20% OFF").
 */
export function PromoModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card modal-card--promo" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          aria-label="Close promo modal"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
        <h2 className="promo-modal__title">EXTRA 20% OFF</h2>
        <p className="promo-modal__copy">Sale is live.</p>
        <p className="promo-modal__copy">
          Enjoy <strong>Up to 35% Off + Extra 20%</strong> with code <strong>OWEXTRA20</strong>
        </p>
        <div className="promo-modal__actions">
          <a href="#carousel-10x10" className="ow-cta promo-modal__btn" onClick={onClose}>
            Shop Men
          </a>
          <a href="#carousel-eyewear" className="ow-cta promo-modal__btn" onClick={onClose}>
            Shop Women
          </a>
        </div>
        <p className="promo-modal__footnote">*Exclusions apply.</p>
      </div>
    </div>
  );
}

/**
 * FDEE™ Community / Account signup modal.
 */
export function CommunityModal({ isOpen, onClose }) {
  const [email, setEmail] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedMsg('WELCOME TO THE FDEE™ COMMUNITY. USE CODE OW10 AT CHECKOUT.');
    setEmail('');
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card modal-card--community" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          aria-label="Close community modal"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
        <div className="community-modal__grid">
          <div className="community-modal__media">
            <img
              src="https://assets.contentsvc.com/offwhite/sha256/78533ca521878290737bf39095afd28a8bd2ab5bb0d39e122bb138d838a2eece/Nuovo_progetto_20260824T155928300.jpg?w=767&h=767&fm=avif"
              alt="FDEE Community Editorial"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_SVG;
              }}
            />
          </div>
          <div className="community-modal__form-pane">
            <h3>JOIN THE FDEE™ COMMUNITY</h3>
            <p>
              Join our mailing list and enjoy 10% off your first order. Stay up to date with new
              arrivals, promotions and events from FDEE™.
            </p>
            <div className="community-modal__wordmark">
              FDEE<sup>™</sup>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="community-modal__checks">
                <label>
                  <input type="checkbox" defaultChecked /> FDEE
                </label>
                <label>
                  <input type="checkbox" /> L/AB c/o FDEE
                </label>
              </div>
              <div className="community-modal__radios">
                <label>
                  <input type="radio" name="pref" value="men" /> Men
                </label>
                <label>
                  <input type="radio" name="pref" value="women" /> Women
                </label>
                <label>
                  <input type="radio" name="pref" value="kids" /> Kids
                </label>
              </div>
              <input
                type="email"
                className="community-modal__input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label className="community-modal__consent">
                <input type="checkbox" required />
                <span>
                  *By signing up you agree to receive FDEE marketing communications.
                </span>
              </label>
              <button type="submit" className="ow-cta community-modal__submit">
                JOIN THE COMMUNITY
              </button>
            </form>
            {submittedMsg && <p>{submittedMsg}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
