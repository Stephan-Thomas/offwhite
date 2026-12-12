import { useEffect, useMemo, useState } from 'react';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import { DoubleHero, FullHero } from './components/HeroSection.jsx';
import {
  BagDrawer,
  CommunityModal,
  MobileMenuDrawer,
  ProductQuickViewModal,
  PromoModal,
  SearchOverlay,
  WishlistDrawer,
} from './components/Overlays.jsx';
import ProductCarousel from './components/ProductCarousel.jsx';
import AdminPage from './pages/AdminPage.jsx';
import CataloguePage from './pages/CataloguePage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import { ALL_PRODUCTS, PRODUCTS_C1, PRODUCTS_C2, DEFAULT_SETTINGS } from './data/catalog.js';

function getRoute() {
  const h = window.location.hash || '#/';
  const [pathPart, queryPart] = h.slice(1).split('?');
  const path = pathPart || '/';
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
}

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function loadStoredArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Root FDEE™ React storefront application.
 */
export default function App() {
  const [route, setRoute] = useState(getRoute());
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [wishlist, setWishlist] = useState(() => loadStoredArray('fdee_wishlist'));
  const [bag, setBag] = useState(() => loadStoredArray('fdee_bag'));
  const [promoApplied, setPromoApplied] = useState(false);
  const [orders, setOrders] = useState(() => loadStoredArray('fdee_orders'));
  const [products, setProducts] = useState(() => {
    const stored = loadStored('fdee_products', null);
    if (Array.isArray(stored) && stored.length > 0) {
      const looksOld = stored.some((p) => /offwhite|scott mescudi|jitney|arrow logo t-shirt/i.test(JSON.stringify(p).toLowerCase()));
      if (!looksOld) return stored;
    }
    return ALL_PRODUCTS;
  });
  const [settings, setSettings] = useState(() => {
    const stored = loadStored('fdee_settings', {});
    const merged = { ...DEFAULT_SETTINGS, ...(stored && typeof stored === 'object' ? stored : {}) };
    // If no custom logo was saved, use the bundled default logo
    if (!merged.logoDataUrl) merged.logoDataUrl = DEFAULT_SETTINGS.logoDataUrl;
    // migrate old defaults
    if (!merged.brandName || /off\s*-?\s*white/i.test(merged.brandName)) merged.brandName = 'FDEE';
    if (/scott|kid cudi|mescudi/i.test(String(merged.heroCta || '')) || /off/i.test(String(merged.brandName || ''))) merged.heroCta = DEFAULT_SETTINGS.heroCta;
    if (/owextra20/i.test(String(merged.announcement || '')) || /off-white/i.test(String(merged.announcement || ''))) merged.announcement = DEFAULT_SETTINGS.announcement;
    if (/owextra20/i.test(String(merged.promoCode || ''))) merged.promoCode = DEFAULT_SETTINGS.promoCode;
    return merged;
  });

  const [activeDrawer, setActiveDrawer] = useState(null); // 'bag' | 'wishlist' | 'mobile' | null
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    localStorage.setItem('fdee_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('fdee_bag', JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    localStorage.setItem('fdee_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('fdee_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('fdee_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveDrawer(null);
        setSearchOpen(false);
        setPromoModalOpen(false);
        setAccountModalOpen(false);
        setQuickViewProduct(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Lock body scroll when any overlay/drawer/modal is open
  useEffect(() => {
    const locked = !!activeDrawer || searchOpen || promoModalOpen || accountModalOpen || !!quickViewProduct;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [activeDrawer, searchOpen, promoModalOpen, accountModalOpen, quickViewProduct]);

  // Scroll-reveal animations
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const showIfVisible = (el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95) el.classList.add('is-visible');
    };
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    els.forEach((el) => { showIfVisible(el); io.observe(el); });
    return () => io.disconnect();
  }, [route.path]);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    // safety: ensure body scroll is not stuck after route changes
    document.body.style.overflow = '';
  }, [route.path]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
    // Toggle wishlist sidebar so the heart action always gives visible feedback
    setActiveDrawer((d) => (d === 'wishlist' ? null : 'wishlist'));
  };

  const addToBag = (productId, size) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.soldOut) return;
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.id === productId && item.size === size);
      if (idx === -1) return [...prev, { id: productId, size, qty: 1 }];
      return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
    });
    setQuickViewProduct(null);
    setActiveDrawer('bag');
  };

  // ---- Admin actions (local demo, no backend) ----
  const upsertProduct = (product) => {
    setProducts((prev) => {
      const idx = prev.findIndex((p) => p.id === product.id);
      if (idx === -1) return [product, ...prev];
      return prev.map((p) => (p.id === product.id ? { ...p, ...product } : p));
    });
  };
  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setWishlist((prev) => prev.filter((id) => id !== productId));
    setBag((prev) => prev.filter((item) => item.id !== productId));
  };
  const toggleSoldOut = (productId) => {
    setProducts((prev) => prev.map((p) => p.id === productId ? { ...p, soldOut: !p.soldOut } : p));
  };
  const resetProducts = () => {
    setProducts(ALL_PRODUCTS);
  };
  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, status } : o));
  };
  const deleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };
  const exportAdminData = () => {
    const payload = { exportedAt: new Date().toISOString(), settings, products, orders, wishlist, bag };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fdee-admin-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };
  const importAdminData = async (file) => {
    const text = await file.text();
    const data = JSON.parse(text);
    if (Array.isArray(data.products)) setProducts(data.products);
    if (Array.isArray(data.orders)) setOrders(data.orders);
    if (Array.isArray(data.wishlist)) setWishlist(data.wishlist);
    if (Array.isArray(data.bag)) setBag(data.bag);
    if (data.settings && typeof data.settings === 'object') setSettings((s) => ({ ...s, ...data.settings }));
  };

  const updateBagQty = (idx, delta) => {
    setBag((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeBagItem = (idx) => {
    setBag((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearBag = () => setBag([]);

  const placeOrder = (order) => {
    setOrders((prev) => [order, ...prev]);
    setBag([]);
    setPromoApplied(false);
  };

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const page = useMemo(() => route.path.replace(/^\/+/, '') || '/', [route]);
  const isHome = page === '/' || page === '' || page === '/home';


  useEffect(() => {
    document.body.style.overflow = '';
  }, [route.path]);
  return (
    <>
      <Header
        promoDismissed={promoDismissed}
        onDismissPromo={() => setPromoDismissed(true)}
        onOpenPromoModal={() => setPromoModalOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setActiveDrawer((d) => (d === 'wishlist' ? null : 'wishlist'))}
        onOpenAccount={() => setAccountModalOpen(true)}
        onOpenBag={() => setActiveDrawer((d) => (d === 'bag' ? null : 'bag'))}
        onOpenMobileMenu={() => setActiveDrawer((d) => (d === 'mobile' ? null : 'mobile'))}
        wishlistCount={wishlist.length}
        bagCount={bagCount}
        settings={settings}
      />

      <main id={`top`} className={`page-main ${promoDismissed ? 'page-main--promo-dismissed' : ''}`}>
        {isHome ? (
        <>
        {/* Section 1: Hero */}
        <FullHero
          id="hero-main"
          img="/photos/photo_14_2026-12-12_08-12-50.jpg"
          alt="FDEE Elevated Everyday Look streetwear"
          href="#/catalogue?category=new-in"
          ctaPosition="mid"
          ctas={[{ label: settings.heroCta || 'SHOP THE NEW FDEE COLLECTION', href: '#/catalogue?category=new-in', animated: true }]}
        />

        {/* Section 2: New In Carousel */}
        <ProductCarousel
          id="carousel-new-in"
          ariaLabel="New In Collection"
          products={products.slice(0, 8)}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickViewProduct}
        />

        {/* Section 3: Campaign Banner */}
        <FullHero
          id="campaign"
          variantClass="hero-full--gifting"
          img="/photos/photo_10_2026-12-12_08-12-50.jpg"
          alt="FDEE Essential Tee Look campaign"
          href="#/catalogue?category=men"
          ctaPosition="bottom"
          ctas={[
            { label: 'SHOP MEN', href: '#/catalogue?category=men' },
            { label: 'SHOP WOMEN', href: '#/catalogue?category=women' },
          ]}
        />

        {/* Section 4: Double Hero */}
        <DoubleHero
          id="featured-collections"
          panels={[
            {
              img: '/photos/photo_3_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Statement Hoodie in black and carmine',
              href: '#/catalogue?category=men',
              ctaLabel: 'STATEMENT HOODIES',
            },
            {
              img: '/photos/photo_4_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Street Luxe Co-ord in neutral and black',
              href: '#/catalogue?category=women',
              ctaLabel: 'STREET LUXE SETS',
            },
          ]}
        />

        {/* Section 5: Essentials Carousel */}
        <ProductCarousel
          id="carousel-essentials"
          ariaLabel="FDEE Essentials"
          products={products.slice(8, 16)}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickViewProduct}
        />

        {/* Section 6: Double Hero */}
        <DoubleHero
          id="street-edit"
          tall
          panels={[
            {
              img: '/photos/photo_11_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Urban Layered Fit in grey and black',
              href: '#/catalogue?category=men',
              ctaLabel: 'URBAN LAYERED FITS',
            },
            {
              img: '/photos/photo_15_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Clean Luxe Outfit in off-white and black',
              href: '#/catalogue?category=women',
              ctaLabel: 'CLEAN LUXE LOOKS',
            },
          ]}
        />

        {/* Section 7: Double Hero */}
        <DoubleHero
          id="signature-edit"
          tall
          panels={[
            {
              img: '/photos/photo_6_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Dark Mode Hoodie in black and red',
              href: '#/catalogue?category=outerwear',
              ctaLabel: 'DARK MODE OUTERWEAR',
            },
            {
              img: '/photos/photo_17_2026-12-12_08-12-50.jpg',
              alt: 'FDEE Minimal Statement Look in grey and carmine',
              href: '#/catalogue?category=essentials',
              ctaLabel: 'MINIMAL STATEMENTS',
            },
          ]}
        />

</>
        ) : page === 'catalogue' ? (
          <CataloguePage
            route={route}
            products={products}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToBag={addToBag}
            settings={settings}
          />
        ) : page === 'checkout' ? (
          <CheckoutPage
            bag={bag}
            products={products}
            promoApplied={promoApplied}
            onApplyPromo={setPromoApplied}
            onUpdateQty={updateBagQty}
            onRemoveItem={removeBagItem}
            onPlaceOrder={placeOrder}
            onClearBag={clearBag}
            settings={settings}
          />
        ) : page === 'admin' ? (
          <AdminPage
            bag={bag}
            wishlist={wishlist}
            orders={orders}
            products={products}
            settings={settings}
            promoApplied={promoApplied}
            onUpsertProduct={upsertProduct}
            onDeleteProduct={deleteProduct}
            onToggleSoldOut={toggleSoldOut}
            onResetProducts={resetProducts}
            onUpdateOrderStatus={updateOrderStatus}
            onDeleteOrder={deleteOrder}
            onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
            onExportData={exportAdminData}
            onImportData={importAdminData}
          />
        ) : (
          <CataloguePage
            route={{ path: '/catalogue', params: new URLSearchParams() }}
            products={products}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToBag={addToBag}
            settings={settings}
          />
        )}
      </main>

      <Footer settings={settings} />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
        onQuickView={setQuickViewProduct}
      />

      {activeDrawer && (
        <div className="drawer-backdrop" onClick={() => setActiveDrawer(null)} />
      )}

      <BagDrawer
        isOpen={activeDrawer === 'bag'}
        onClose={() => setActiveDrawer(null)}
        bag={bag}
        products={products}
        onUpdateQty={updateBagQty}
        onRemoveItem={removeBagItem}
        promoApplied={promoApplied}
        onApplyPromo={setPromoApplied}
        settings={settings}
      />

      <WishlistDrawer
        isOpen={activeDrawer === 'wishlist'}
        onClose={() => setActiveDrawer(null)}
        wishlist={wishlist}
        products={products}
        onToggleWishlist={toggleWishlist}
        onAddToBag={addToBag}
      />

      <MobileMenuDrawer isOpen={activeDrawer === 'mobile'} onClose={() => setActiveDrawer(null)} />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={addToBag}
      />

      <PromoModal isOpen={promoModalOpen} onClose={() => setPromoModalOpen(false)} />

      <CommunityModal isOpen={accountModalOpen} onClose={() => setAccountModalOpen(false)} />
    </>
  );
}
