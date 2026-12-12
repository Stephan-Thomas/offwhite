import { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';

const CATEGORY_LABELS = {
  sale: 'SALE',
  'new-in': 'NEW IN',
  men: 'MEN',
  women: 'WOMEN',
  accessories: 'ACCESSORIES',
  outerwear: 'OUTERWEAR',
  essentials: 'ESSENTIALS',
  brand: 'BRAND',
  studio: 'STUDIO',
};

function matchesCategory(product, category) {
  const c = (category || '').toLowerCase();
  const hay = `${product.badge || ''} ${product.title || ''} ${product.category || ''} ${product.colorway || ''}`.toLowerCase();
  if (!c) return true;
  if (c === 'sale') return !!product.discount || /sale/.test((product.badge || '').toLowerCase());
  if (c === 'new-in') return /new|restocked|featured|trending/.test((product.badge || '').toLowerCase());
  if (c === 'essentials') return /essential|tee|cap|minimal|classic/.test(hay);
  if (c === 'outerwear') return /hoodie|jacket|outerwear|layered/.test(hay);
  if (c === 'accessories') return product.category === 'accessories' || /cap|bag|belt|sock|accessor/.test(hay);
  if (c === 'men') return product.category === 'men';
  if (c === 'women') return product.category === 'women';
  if (c === 'studio' || c === 'brand') return true;
  return true;
}

export default function CataloguePage({ route, products = [], wishlist, onToggleWishlist, onQuickView, onAddToBag, settings }) {
  const params = route.params;
  const category = params.get('category') || '';
  const qFromUrl = params.get('q') || '';
  const [query, setQuery] = useState(qFromUrl);
  const [sort, setSort] = useState('featured');
  const [sizeFilter, setSizeFilter] = useState('all');

  useEffect(() => { setQuery(qFromUrl); }, [qFromUrl, category]);

  const sizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return ['all', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    let items = products.filter((p) => matchesCategory(p, category));
    const q = query.trim().toLowerCase();
    if (q) {
      items = items.filter((p) => [p.title, p.colorway, p.badge, p.season, p.category, p.id].filter(Boolean).join(' ').toLowerCase().includes(q));
    }
    if (sizeFilter !== 'all') {
      items = items.filter((p) => (p.sizes || []).includes(sizeFilter));
    }
    if (sort === 'price-asc') items = [...items].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    if (sort === 'price-desc') items = [...items].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    if (sort === 'name') items = [...items].sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    return items;
  }, [products, category, collection, query, sort, sizeFilter]);

  const title = CATEGORY_LABELS[category] || 'CATALOGUE';

  return (
    <div className="catalogue-page">
      <div className="catalogue-page__hero">
        <p className="catalogue-page__eyebrow">{settings?.brandName || 'FDEE'} / {title}</p>
        <h1 className="catalogue-page__title">{title}</h1>
        <p className="catalogue-page__count">{filtered.length} PRODUCTS</p>
      </div>

      <div className="catalogue-toolbar">
        <input
          className="catalogue-toolbar__search"
          type="search"
          placeholder="SEARCH WITHIN COLLECTION"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search products"
        />
        <div className="catalogue-toolbar__group">
          <label className="catalogue-toolbar__label">
            SIZE
            <select className="catalogue-toolbar__select" value={sizeFilter} onChange={(e) => setSizeFilter(e.target.value)}>
              {sizes.map((s) => <option key={s} value={s}>{s === 'all' ? 'ALL SIZES' : s}</option>)}
            </select>
          </label>
          <label className="catalogue-toolbar__label">
            SORT
            <select className="catalogue-toolbar__select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">FEATURED</option>
              <option value="price-asc">PRICE: LOW TO HIGH</option>
              <option value="price-desc">PRICE: HIGH TO LOW</option>
              <option value="name">NAME</option>
            </select>
          </label>
        </div>
      </div>

      <div className="catalogue-grid">
        {filtered.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isSaved={wishlist.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
            onQuickView={onQuickView}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="catalogue-empty">
          <p>NO PRODUCTS MATCHED YOUR FILTERS.</p>
          <button type="button" className="ow-cta" onClick={() => { setQuery(''); setSizeFilter('all'); setSort('featured'); }}>CLEAR FILTERS</button>
        </div>
      )}
    </div>
  );
}
