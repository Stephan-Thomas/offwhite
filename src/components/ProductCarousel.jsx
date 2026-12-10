import { useEffect, useRef, useState } from 'react';
import { ChevronIcon } from './Icons.jsx';
import ProductCard from './ProductCard.jsx';

/**
 * Horizontal 4-column product carousel with previous/next controls and progress indicator.
 */
export default function ProductCarousel({
  id,
  ariaLabel,
  products,
  wishlist,
  onToggleWishlist,
  onQuickView,
}) {
  const trackRef = useRef(null);
  const [barStyle, setBarStyle] = useState({ width: '65%', transform: 'translateX(0%)' });

  const updateProgress = () => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = track.scrollLeft / maxScroll;
    const barRatio = Math.min(1, track.clientWidth / Math.max(1, track.scrollWidth));
    const widthPct = Math.max(30, barRatio * 100);
    const travel = 100 / Math.max(0.3, barRatio) - 100;
    setBarStyle({
      width: `${widthPct}%`,
      transform: `translateX(${ratio * travel}%)`,
    });
  };

  useEffect(() => {
    updateProgress();
    window.addEventListener('resize', updateProgress);
    return () => window.removeEventListener('resize', updateProgress);
  }, [products]);

  const scrollTrack = (dir) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(280, track.clientWidth * 0.55);
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section className="product-carousel-section reveal-on-scroll" id={id} aria-label={ariaLabel} data-reveal>
      <div className="carousel-wrapper">
        <button
          type="button"
          className="carousel-nav carousel-nav--prev"
          aria-label="Previous products"
          onClick={() => scrollTrack(-1)}
        >
          <ChevronIcon direction="left" />
        </button>

        <div className="carousel-track" ref={trackRef} onScroll={updateProgress}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onQuickView={onQuickView}
            />
          ))}
        </div>

        <button
          type="button"
          className="carousel-nav carousel-nav--next"
          aria-label="Next products"
          onClick={() => scrollTrack(1)}
        >
          <ChevronIcon direction="right" />
        </button>
      </div>

      <div className="carousel-progress-wrap">
        <div className="carousel-progress-track">
          <div className="carousel-progress-bar" style={barStyle} />
        </div>
      </div>
    </section>
  );
}
