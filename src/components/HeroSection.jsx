import { FALLBACK_SVG } from '../data/catalog.js';

/**
 * Full-width editorial hero banner with floating CTA buttons.
 */
export function FullHero({ id, variantClass = '', img, alt, href, ctas, ctaPosition = 'mid' }) {
  const renderLabel = (cta) => {
    if (!cta.animated) return cta.label;
    // Split into words for staggered slide-up reveal animation
    const words = cta.label.split(' ');
    return (
      <span className="hero-cta-animated" aria-label={cta.label}>
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="hero-cta-animated__word" style={{ animationDelay: `${0.04 * i}s` }}>
            <span className="hero-cta-animated__inner">{word}&nbsp;</span>
          </span>
        ))}
      </span>
    );
  };

  return (
    <section className={`hero-full ${variantClass} reveal-on-scroll`} id={id} data-reveal>
      <a href={href} className="hero-full__media-link" aria-label={alt}>
        <img
          src={img}
          alt={alt}
          className="hero-full__img"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SVG;
          }}
        />
      </a>
      <div className={ctaPosition === 'bottom' ? 'hero-full__bottom-ctas' : 'hero-full__cta-wrap'}>
        {ctas.map((cta) => (
          <a key={cta.label} href={cta.href} className={`ow-cta ${cta.animated ? 'ow-cta--hero-animated' : ''}`}>
            {renderLabel(cta)}
          </a>
        ))}
      </div>
    </section>
  );
}

/**
 * 50/50 split double hero grid section.
 */
export function DoubleHero({ id, tall = false, panels }) {
  return (
    <section className={`double-hero ${tall ? 'double-hero--tall' : ''} reveal-on-scroll`} id={id} data-reveal>
      {panels.map((panel) => (
        <article key={panel.ctaLabel} className="double-hero__panel">
          <a href={panel.href} className="double-hero__img-link">
            <img
              src={panel.img}
              alt={panel.alt}
              className="double-hero__img"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_SVG;
              }}
            />
          </a>
          <div className="double-hero__cta">
            <a href={panel.href} className="ow-cta">
              {panel.ctaLabel}
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
