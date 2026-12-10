import { useState } from 'react';
import { COUNTRIES } from '../data/catalog.js';
import { ChevronIcon } from './Icons.jsx';

/**
 * Footer featuring newsletter signup, navigation columns, locale selector, socials, and legal strip.
 */
export default function Footer({ settings }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [countryIndex, setCountryIndex] = useState(0);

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
          <p className="footer-legal-note">
            {brand} and L/AB c/o {brand} are trademarks owned by {brand} LLC.
          </p>
          <p className="footer-legal-note">
            This website is independently operated by The Level S.r.l, and the seller of record for
            all products and services offered through this website is Progetto 17 S.r.l.
          </p>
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
              <span>Country:</span>
              <button
                type="button"
                className="footer-locale__btn"
                onClick={() => setCountryIndex((prev) => (prev + 1) % COUNTRIES.length)}
              >
                {COUNTRIES[countryIndex]}
              </button>
            </div>
            <div className="footer-locale__row">
              <span>Language:</span>
              <strong>ENGLISH</strong>
            </div>
          </div>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/off____white/"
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
              href="https://www.facebook.com/offwhitetrademarksymbol/"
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
              href="https://www.tiktok.com/@off____white"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M14.5 4V14.2C14.5 16.3 12.8 18 10.7 18C8.6 18 7 16.3 7 14.2C7 12.1 8.6 10.5 10.7 10.5C11.2 10.5 11.7 10.6 12.1 10.8V8.1C11.7 8 11.2 7.9 10.7 7.9C7.2 7.9 4.4 10.7 4.4 14.2C4.4 17.7 7.2 20.5 10.7 20.5C14.2 20.5 17 17.7 17 14.2V8.9C18.1 9.7 19.4 10.2 20.8 10.2V7.6C18.6 7.5 16.8 6 16.4 4H14.5Z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a
              href="https://x.com/OffWht"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 4L10.4 12.6L4 20H5.8L11.2 13.7L15.9 20H20L13.3 11L19.3 4H17.5L12.5 9.8L8.1 4H4Z"
                  fill="currentColor"
                />
              </svg>
            </a>
          </div>

          <a
            href="https://apps.apple.com/us/app/off-white/id6741060724"
            target="_blank"
            rel="noopener noreferrer"
            className="app-store-badge"
            aria-label="Download on the App Store"
          >
            <svg width="18" height="22" viewBox="0 0 18 22" fill="none" aria-hidden="true">
              <path
                d="M14.7 11.6C14.7 9.1 16.7 7.9 16.8 7.8C15.6 6.1 13.8 5.9 13.2 5.8C11.7 5.6 10.2 6.7 9.5 6.7C8.7 6.7 7.6 5.8 6.4 5.8C4.8 5.8 3.3 6.7 2.5 8.2C0.8 11.1 2.1 15.4 3.7 17.7C4.5 18.8 5.4 20.1 6.7 20C7.9 20 8.4 19.2 9.8 19.2C11.2 19.2 11.6 20 12.9 20C14.2 20 15 18.9 15.8 17.7C16.7 16.4 17.1 15.1 17.1 15C17 15 14.7 14.1 14.7 11.6ZM12.2 4.2C12.9 3.4 13.3 2.3 13.2 1.2C12.2 1.2 11 1.9 10.3 2.7C9.7 3.4 9.2 4.5 9.3 5.6C10.4 5.7 11.5 5 12.2 4.2Z"
                fill="currentColor"
              />
            </svg>
            <span className="app-store-badge__text">
              <small>Download on the</small>
              <strong>App Store</strong>
            </span>
          </a>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="footer-bottom">
        <span>? 2026 {brand}</span>
        <span>
          Licensee: Progetto 17 S.r.l. Registered Office: Piazza Arcole, 4 - 20143 Milano, Italy.
          Company Registration Number: 12228160961
        </span>
        <span>Site managed by The Level S.r.l</span>
      </div>
    </footer>
  );
}
