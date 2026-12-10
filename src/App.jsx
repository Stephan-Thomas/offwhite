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
import AppPromoSection from './components/AppPromoSection.jsx';
import AdminPage from './pages/AdminPage.jsx';
import CataloguePage from './pages/CataloguePage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import { ALL_PRODUCTS, PRODUCTS_C1, PRODUCTS_C2 } from './data/catalog.js';

function getRoute() {
  const h = window.location.hash || '#/';
  const [pathPart, queryPart] = h.slice(1).split('?');
  const path = pathPart || '/';
  const params = new URLSearchParams(queryPart || '');
  return { path, params };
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
 * Root Off-White™ React storefront application.
 */
export default function App() {
  const [route, setRoute] = useState(getRoute());
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [wishlist, setWishlist] = useState(() => loadStoredArray('ow_wishlist'));
  const [bag, setBag] = useState(() => loadStoredArray('ow_bag'));
  const [promoApplied, setPromoApplied] = useState(false);
  const [orders, setOrders] = useState(() => loadStoredArray('ow_orders'));

  const [activeDrawer, setActiveDrawer] = useState(null); // 'bag' | 'wishlist' | 'mobile' | null
  const [searchOpen, setSearchOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    localStorage.setItem('ow_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('ow_bag', JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    localStorage.setItem('ow_orders', JSON.stringify(orders));
  }, [orders]);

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
    const product = ALL_PRODUCTS.find((p) => p.id === productId);
    if (!product || product.soldOut) return;
    setBag((prev) => {
      const idx = prev.findIndex((item) => item.id === productId && item.size === size);
      if (idx === -1) return [...prev, { id: productId, size, qty: 1 }];
      return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
    });
    setQuickViewProduct(null);
    setActiveDrawer('bag');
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
      />

      <main id="top" className={`page-main ${promoDismissed ? 'page-main--promo-dismissed' : ''}`}>
        {isHome ? (
        <>
        {/* Section 1: 10X10 Scott Mescudi Hero */}
        <FullHero
          id="scott-mescudi"
          img="https://assets.contentsvc.com/offwhite/sha256/a3cfd27a46d601626b78dc9713b8f581386d17eecf3e22a5725eafa6b7090ec2/Nuovo_progetto_20261201T155629382.jpg?w=1600&h=750&fm=avif"
          alt="Scott Kid Cudi Mescudi wearing Off-White 10x10 OOO Off Patch Sneakers"
          href="#/catalogue?collection=10x10"
          ctaPosition="mid"
          ctas={[{ label: '"SNEAKERS" C/O SCOTT "KID CUDI" MESCUDI', href: '#/catalogue?collection=10x10', animated: true }]}
        />

        {/* Section 2: 10X10 Product Carousel */}
        <ProductCarousel
          id="carousel-10x10"
          ariaLabel="10X10 Scott Mescudi Collection"
          products={PRODUCTS_C1}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickViewProduct}
        />

        {/* Section 3: Holiday Gifting Editorial Banner */}
        <FullHero
          id="gifting"
          variantClass="hero-full--gifting"
          img="https://videodelivery.net/6320850f087f29caf93033826703465a/thumbnails/thumbnail.jpg?width=1600"
          alt="Off-White Holiday Gifting Artwork"
          href="#carousel-eyewear"
          ctaPosition="bottom"
          ctas={[
            { label: 'GIFTS FOR HIM', href: '#carousel-eyewear' },
            { label: 'GIFTS FOR HER', href: '#carousel-eyewear' },
          ]}
        />

        {/* Section 4: Double Hero - Eyewear & Fine Jewellery */}
        <DoubleHero
          id="eyewear-jewellery"
          panels={[
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/2e7e7924f94f72ad3dc5ad2bda7acb833c43a6f8e6b59e64e88619fdfdeaabdf/HP_EYEWEAR.jpg?w=720&h=731&fm=avif',
              alt: 'New Frames for the Season Eyewear Campaign',
              href: '#carousel-eyewear',
              ctaLabel: 'NEW FRAMES FOR THE SEASON',
            },
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/96826ea52f2217cda0af421bc0a3ad41554c8b770979b627c4ee41b1ccb48eda/HP_jewellery.jpg?w=720&h=731&fm=avif',
              alt: 'Fine Jewellery Collection',
              href: '#carousel-eyewear',
              ctaLabel: 'FINE JEWELLERY',
            },
          ]}
        />

        {/* Section 5: Eyewear & Fine Jewellery Carousel */}
        <ProductCarousel
          id="carousel-eyewear"
          ariaLabel="Eyewear and Fine Jewellery"
          products={PRODUCTS_C2}
          wishlist={wishlist}
          onToggleWishlist={toggleWishlist}
          onQuickView={setQuickViewProduct}
        />

        {/* Section 6: Double Hero - L/AB c/o Off-White */}
        <DoubleHero
          id="lab-section"
          tall
          panels={[
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/8b6f26848daa96de0156627b74f66d1864f19075afce65e6df66565a49b99d90/Nuovo_progetto_20261022T112400497.jpg?w=864&h=1080&fm=avif',
              alt: 'Shop L/AB c/o Off-White Men',
              href: '#carousel-10x10',
              ctaLabel: 'SHOP L/AB C/O OFF-WHITE™ MEN',
            },
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/2fcb33d0aabab16047043b6a2e2e231f2e7ad876e670f43ea022de48b4f8841b/Nuovo_progetto_20261022T112429229.jpg?w=864&h=1080&fm=avif',
              alt: 'Shop L/AB c/o Off-White Women',
              href: '#carousel-eyewear',
              ctaLabel: 'SHOP L/AB C/O OFF-WHITE™ WOMEN',
            },
          ]}
        />

        {/* Section 7: Double Hero - Kids (Boy & Girl) */}
        <DoubleHero
          id="kids-section"
          tall
          panels={[
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/18e179a69f083dbc7399e30897efda8c0f4f42e69b150f1c558b0abf1b89ee6e/Nuovo_progetto_20261021T161011215.jpg?w=864&h=1080&fm=avif',
              alt: 'Shop Boy Collection',
              href: '#carousel-10x10',
              ctaLabel: 'SHOP BOY',
            },
            {
              img: 'https://assets.contentsvc.com/offwhite/sha256/591eb03b928edcf5db2093304c262b9d57648823f282914d88667e1e19d89cdc/Nuovo_progetto_20261021T160944860.jpg?w=864&h=1080&fm=avif',
              alt: 'Shop Girl Collection',
              href: '#carousel-10x10',
              ctaLabel: 'SHOP GIRL',
            },
          ]}
        />

        {/* Section 8: App Download Promo */}
        <AppPromoSection />
        </>
        ) : page === 'catalogue' ? (
          <CataloguePage
            route={route}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToBag={addToBag}
          />
        ) : page === 'checkout' ? (
          <CheckoutPage
            bag={bag}
            promoApplied={promoApplied}
            onApplyPromo={setPromoApplied}
            onUpdateQty={updateBagQty}
            onRemoveItem={removeBagItem}
            onPlaceOrder={placeOrder}
            onClearBag={clearBag}
          />
        ) : page === 'admin' ? (
          <AdminPage
            bag={bag}
            wishlist={wishlist}
            orders={orders}
            promoApplied={promoApplied}
          />
        ) : (
          <CataloguePage
            route={{ path: '/catalogue', params: new URLSearchParams() }}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            onQuickView={setQuickViewProduct}
            onAddToBag={addToBag}
          />
        )}
      </main>

      <Footer />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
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
        onUpdateQty={updateBagQty}
        onRemoveItem={removeBagItem}
        promoApplied={promoApplied}
        onApplyPromo={setPromoApplied}
      />

      <WishlistDrawer
        isOpen={activeDrawer === 'wishlist'}
        onClose={() => setActiveDrawer(null)}
        wishlist={wishlist}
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
