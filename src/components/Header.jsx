import { useEffect, useRef, useState } from 'react';
import { ANNOUNCEMENTS, FALLBACK_SVG, MEGA_MENUS, NAV_ITEMS } from '../data/catalog.js';
import { ChevronIcon, CloseIcon, HeartIcon, SearchIcon } from './Icons.jsx';

/**
 * Fixed FDEE™ site header with rotational announcement bar, primary nav, and mega-menu.
 */
export default function Header({
  promoDismissed,
  onDismissPromo,
  onOpenPromoModal,
  onOpenSearch,
  onOpenWishlist,
  onOpenAccount,
  onOpenBag,
  onOpenMobileMenu,
  wishlistCount,
  bagCount,
  settings,
}) {
  const [promoIndex, setPromoIndex] = useState(0);
  const [activeMenu, setActiveMenu] = useState(null);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const delta = y - lastScrollY.current;
      // hide when scrolling down past header, show when scrolling up
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 120);
        lastScrollY.current = y;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (promoDismissed) return undefined;
    const timer = setInterval(() => {
      setPromoIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [promoDismissed]);

  const menuData = activeMenu ? MEGA_MENUS[activeMenu] : null;

  return (
    <>
      <header
        className={`site-header ${promoDismissed ? 'promo-dismissed' : ''} ${hidden ? 'is-hidden' : ''}`}
        onMouseLeave={() => setActiveMenu(null)}
      >
        {/* Top Announcement Bar */}
        <div className="promo-bar">
          <button
            type="button"
            className="promo-bar__arrow"
            aria-label="Previous announcement"
            onClick={() =>
              setPromoIndex((prev) => (prev - 1 + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length)
            }
          >
            <ChevronIcon direction="left" size={12} />
          </button>

          <button type="button" className="promo-bar__text" onClick={onOpenPromoModal}>
            {settings?.announcement || ANNOUNCEMENTS[promoIndex]}
          </button>

          <button
            type="button"
            className="promo-bar__arrow"
            aria-label="Next announcement"
            onClick={() => setPromoIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length)}
          >
            <ChevronIcon direction="right" size={12} />
          </button>

          <button
            type="button"
            className="promo-bar__close"
            aria-label="Close announcement bar"
            onClick={onDismissPromo}
          >
            <CloseIcon size={12} />
          </button>
        </div>

        {/* Main Navigation Row */}
        <div className="header-main">
          <div className="header-left">
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label="Open menu"
              onClick={onOpenMobileMenu}
            >
              <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
                <line x1="0" y1="1" x2="20" y2="1" stroke="currentColor" strokeWidth="1.4" />
                <line x1="0" y1="7" x2="20" y2="7" stroke="currentColor" strokeWidth="1.4" />
                <line x1="0" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>

            <a href="#/" className="brand-logo" aria-label="FDEE Home">
              <span className="brand-logo__wordmark">
                FDEE<sup>™</sup>
              </span>
            </a>

            <a href="#/catalogue?category=lab" className="lab-logo" aria-label="L/AB c/o FDEE">
              <span className="lab-logo__main">L/AB</span>
              <span className="lab-logo__sub">c/o FDEE™</span>
            </a>
          </div>

          <nav className="main-nav" aria-label="Primary Navigation">
            <ul className="main-nav__list">
              {NAV_ITEMS.map((item) => (
                <li
                  key={item.key}
                  className={`main-nav__item ${activeMenu === item.key ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveMenu(MEGA_MENUS[item.key] ? item.key : null)}
                >
                  {item.href ? (
                    <a href={item.href} className="main-nav__link">
                      {item.label}
                    </a>
                  ) : (
                    <span className="main-nav__link main-nav__link--label">{item.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            <button type="button" className="icon-btn" aria-label="Search" onClick={onOpenSearch}>
              <SearchIcon />
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Wishlist"
              onClick={onOpenWishlist}
            >
              <HeartIcon width={19} height={18} />
              {wishlistCount > 0 && <span className="icon-badge">{wishlistCount}</span>}
            </button>

            <button type="button" className="icon-btn" aria-label="Login" onClick={onOpenAccount}>
              <svg width="18" height="19" viewBox="0 0 18 20" fill="none" aria-hidden="true">
                <circle cx="9" cy="6" r="3.8" stroke="currentColor" strokeWidth="1.3" />
                <path
                  d="M2 18.5C2 14.9 5.1 12.5 9 12.5C12.9 12.5 16 14.9 16 18.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
              </svg>
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Shopping Bag"
              onClick={onOpenBag}
            >
              <svg width="18" height="19" viewBox="0 0 18 20" fill="none" aria-hidden="true">
                <path
                  d="M2.5 6.5H15.5L16.5 18.5H1.5L2.5 6.5Z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M6 6.5V4.8C6 3.1 7.3 1.8 9 1.8C10.7 1.8 12 3.1 12 4.8V6.5"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
              </svg>
              {bagCount > 0 && <span className="icon-badge">{bagCount}</span>}
            </button>
          </div>
        </div>

        {/* Desktop Mega-Menu Dropdown */}
        {menuData && (
          <div className="mega-menu is-open" aria-hidden="false">
            <div className="mega-menu__inner">
              {menuData.columns.map((col) => (
                <div key={col.title}>
                  <div className="mega-menu__col-title">{col.title}</div>
                  <ul className="mega-menu__links">
                    {col.links.map((link) => (
                      <li key={link}>
                        <a
                          href={`#/catalogue?category=${encodeURIComponent(item.key)}&q=${encodeURIComponent(link)}`}
                          className="mega-menu__link"
                          onClick={() => setActiveMenu(null)}
                        >
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="mega-menu__editorial">
                <img
                  src={menuData.editorialImg}
                  alt={menuData.editorialCaption}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_SVG;
                  }}
                />
                <span className="mega-menu__editorial-caption">{menuData.editorialCaption}</span>
              </div>
            </div>
          </div>
        )}
      </header>

      {menuData && <div className="mega-backdrop is-open" onClick={() => setActiveMenu(null)} />}
    </>
  );
}
