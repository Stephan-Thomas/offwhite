import { FALLBACK_SVG } from '../data/catalog.js';

/**
 * Full-width editorial hero banner with floating CTA buttons.
 */
export function FullHero({ id, variantClass = '', img, alt, href, ctas, ctaPosition = 'mid' }) {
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
          <a key={cta.label} href={cta.href} className="ow-cta">
            {cta.label}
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
