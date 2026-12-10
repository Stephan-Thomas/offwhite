import { FALLBACK_SVG } from '../data/catalog.js';

/**
 * Homepage app-download promo block (mirrors the Off-White app CTA section).
 */
export default function AppPromoSection() {
  return (
    <section className="app-promo reveal-on-scroll" aria-label="Off-White App" data-reveal>
      <div className="app-promo__inner">
        <div className="app-promo__qr">
          <img
            src="https://assets.contentsvc.com/offwhite/sha256/24493945e3b413890abff98ea99050d3eace6567a5732b2a6ffc9c7056649968/Nuovo_progetto_20260928T171508881.jpg?w=576&h=552&fm=avif"
            alt="Off-White app QR code"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_SVG;
            }}
          />
        </div>

        <div className="app-promo__copy">
          <p className="app-promo__eyebrow">The Off-White™ world in your hands.</p>
          <p className="app-promo__text">
            Be the first to access our latest collections, stories, and promotions, all in one place.
          </p>
          <p className="app-promo__text">
            Download the iOS app and enjoy 15% off your next order with code <strong>OWAPP15</strong>
          </p>
          <p className="app-promo__text">Available on iOS now.</p>
          <a
            href="https://apps.apple.com/us/app/off-white/id6741060724?utm_source=HP&utm_medium=CTA&utm_campaign=APP+PUSH&utm_id=APP"
            target="_blank"
            rel="noopener noreferrer"
            className="ow-cta app-promo__cta"
          >
            DOWNLOAD THE APP
          </a>
        </div>

        <div className="app-promo__art">
          <img
            src="https://assets.contentsvc.com/offwhite/sha256/d11e73a4013adfbb36c26bc3965bccee2cd109412da6f7b07ad17153254bc99e/Nuovo_progetto_20260928T173450019.jpg?w=576&h=275&fm=avif"
            alt="Off-White app artwork"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_SVG;
            }}
          />
        </div>
      </div>
    </section>
  );
}
