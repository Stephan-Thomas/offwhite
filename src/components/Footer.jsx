import { useState } from 'react';
import { ChevronIcon } from './Icons.jsx';

/**
 * Footer featuring newsletter signup, navigation columns, socials, and legal strip.
 */
export default function Footer({ settings }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setStatus(`THANK YOU ? ${trimmed.toUpperCase()} HAS BEEN SUBSCRIBED.`);
    setEmail('');
  };

  const brand = settings?.brandName || 'FDEE';

  return (
    <footer className="site-footer reveal-on-scroll" data-reveal>
      {/* Newsletter Section */}
      <div className="footer-newsletter">
        <h2 className="footer-newsletter__title">JOIN THE {brand} COMMUNITY</h2>
        <p className="footer-newsletter__subtitle">
          Join our mailing list and enjoy 10% off your first order. Stay up to date with {brand}&apos;s
          new arrivals, promotions and events.
        </p>
        <form className="footer-newsletter__form" onSubmit={handleSubmit}>
          <input
            type="email"
            className="footer-newsletter__input"
            placeholder="EMAIL"
            aria-label="EMAIL"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" className="footer-newsletter__submit" aria-label="Submit email">
            <ChevronIcon direction="right" />
          </button>
        </form>
        <p className="footer-newsletter__status" aria-live="polite">
          {status}
        </p>
      </div>

      {/* Main Footer Links */}
      <div className="footer-columns">
        <div className="footer-col footer-col--brand">
          <div className="footer-brand-wordmark">
            {settings?.logoDataUrl ? <img src={settings.logoDataUrl} alt={brand} className="footer-brand-logo" /> : brand}
          </div>
          <p className="footer-brand-tagline">Black excellence.</p>
        </div>

        <nav className="footer-col" aria-label="Help">
          <h3 className="footer-col__heading">HELP</h3>
          <ul className="footer-col__list">
            <li>
              <a href="#/checkout">Shipping &amp; Delivery</a>
            </li>
            <li>
              <a href="#returns">Returns &amp; Refunds</a>
            </li>
            <li>
              <a href="#contact">Contact Us</a>
            </li>
            <li>
              <a href="#/admin">Order Tracking</a>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Services">
          <h3 className="footer-col__heading">SERVICES</h3>
          <ul className="footer-col__list">
            <li>
              <a href="#customer-care">Customer Care</a>
            </li>
            <li>
              <a href="#stores">Store Locator</a>
            </li>
            <li>
              <a href="#/admin">Admin</a>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Legal Area">
          <h3 className="footer-col__heading">LEGAL AREA</h3>
          <ul className="footer-col__list">
            <li>
              <a href="#terms">Terms and Conditions</a>
            </li>
            <li>
              <a href="#privacy">Privacy Policy</a>
            </li>
            <li>
              <a href="#cookies">Cookie Policy</a>
            </li>
            <li>
              <a href="#sitemap">Sitemap</a>
            </li>
          </ul>
        </nav>

        <div className="footer-col footer-col--meta">
          <div className="footer-locale">
            <div className="footer-locale__row">
              <span>WhatsApp:</span>
              <a className="footer-locale__btn" href="https://wa.me/2348145952818" target="_blank" rel="noopener noreferrer">
                +234 814 595 2818
              </a>
            </div>
            <div className="footer-locale__row">
              <span>Language:</span>
              <strong>ENGLISH</strong>
            </div>
          </div>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/fdee_originals?hvrq=MWl6NW9ld3BzMHkzeA%3D%3D"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://www.facebook.com/fdeeclothing"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M13.5 8.5H15V6H13C11.1 6 10 7.2 10 9V10.5H8.5V13H10V18.5H12.5V13H14.5L15 10.5H12.5V9.2C12.5 8.7 12.9 8.5 13.5 8.5Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="https://wa.me/2348145952818"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.1L3.5 20l3.8-0.9A8.8 8.8 0 1 0 12 3.2Z" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M9.2 8.7c.2-.4.4-.4.6-.4h.5c.2 0 .4 0 .6.5l.7 1.7c.1.2.1.4 0 .6l-.3.5c-.1.2-.3.4-.1.7.2.4.9 1.5 2.1 2.2 1 .6 1.4.5 1.7.3l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.4.2.5.4.5.6 0 .3-.1.9-.5 1.3-.4.4-1 .7-2 .6-1.1-.1-2.5-.6-4.2-2.2-1.6-1.5-2.6-3.4-2.9-4.4-.2-1 .1-1.6.4-2Z" fill="currentColor"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="footer-bottom footer-bottom--centered">
        <span className="footer-excellence">Black excellence.</span>
        <span className="footer-copy">? 2026 {brand}</span>
      </div>
    </footer>
  );
}
