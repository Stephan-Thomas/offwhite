import { useEffect, useMemo, useState } from 'react';
import { ALL_PRODUCTS } from '../data/catalog.js';
import ProductCard from '../components/ProductCard.jsx';

const CATEGORY_LABELS = {
  sale: 'SALE',
  gifting: 'FOR GIFTING',
  'new-in': 'NEW IN',
  men: 'MEN',
  women: 'WOMEN',
  trainers: 'TRAINERS',
  accessories: 'ACCESSORIES',
  kids: 'KIDS',
  brand: 'BRAND',
  lab: 'L/AB',
  '10x10': '"10X10"',
};

function matchesCategory(product, category, collection) {
  const c = (category || '').toLowerCase();
  const col = (collection || '').toLowerCase();
  if (col === '10x10') return /10x10|scott mescudi/i.test(product.badge + ' ' + product.title);
  if (!c) return true;
  if (c === 'sale') return !!product.discount || /sale/i.test(product.badge || '');
  if (c === 'new-in') return /new/i.test(product.badge || '') || /ss26|fw26/i.test(product.season || '');
  if (c === 'gifting') return /jewellery|ring|bracelet|necklace|sunglasses|bag|sneakers/i.test(product.title);
  if (c === 'trainers') return product.category === 'trainers' || /sneakers/i.test(product.title);
  if (c === 'lab') return /lab|out of office|be right back/i.test(product.title + ' ' + (product.badge || ''));
  if (c === 'accessories') return product.category === 'accessories' || /sunglasses|necklace|ring|bracelet|bag|belt/i.test(product.title);
  if (c === 'kids') return product.category === 'kids' || /kids/i.test((product.badge || '') + ' ' + product.title);
  if (c === 'men') return product.category === 'men' || /t-shirt|sneakers|shirt|hoodie/i.test(product.title);
  if (c === 'women') return product.category === 'women' || /dress|bag|sunglasses|jewellery|ring|necklace|bracelet/i.test(product.title);
  return true;
}

export default function CataloguePage({ route, wishlist, onToggleWishlist, onQuickView, onAddToBag }) {
  const params = route.params;
  const category = params.get('category') || '';
  const collection = params.get('collection') || '';
  const qFromUrl = params.get('q') || '';
  const [query, setQuery] = useState(qFromUrl);
  const [sort, setSort] = useState('featured');
  const [sizeFilter, setSizeFilter] = useState('all');

  useEffect(() => { setQuery(qFromUrl); }, [qFromUrl, category, collection]);

  const sizes = useMemo(() => {
    const set = new Set();
    ALL_PRODUCTS.forEach((p) => (p.sizes || []).forEach((s) => set.add(s)));
    return ['all', ...Array.from(set)];
  }, []);

  const filtered = useMemo(() => {
    let items = ALL_PRODUCTS.filter((p) => matchesCategory(p, category, collection));
    const q = query.trim().toLowerCase();
    if (q) {
      items = items.filter((p) => [p.title, p.colorway, p.badge, p.season, p.category].filter(Boolean).join(' ').toLowerCase().includes(q));
    }
    if (sizeFilter !== 'all') {
      items = items.filter((p) => (p.sizes || []).includes(sizeFilter));
    }
    if (sort === 'price-asc') items = [...items].sort((a,b)=>a.price-b.price);
    if (sort === 'price-desc') items = [...items].sort((a,b)=>b.price-a.price);
    if (sort === 'name') items = [...items].sort((a,b)=>a.title.localeCompare(b.title));
    return items;
  }, [category, collection, query, sort, sizeFilter]);

  const title = collection === '10x10' ? '"10X10"' : (CATEGORY_LABELS[category] || 'CATALOGUE');

  return (
    <div className="catalogue-page">
      <div className="catalogue-page__hero">
        <p className="catalogue-page__eyebrow">OFF-WHITE? / {title}</p>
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
            <select className="catalogue-toolbar__select" value={sizeFilter} onChange={(e)=>setSizeFilter(e.target.value)}>
              {sizes.map((s) => <option key={s} value={s}>{s === 'all' ? 'ALL SIZES' : s}</option>)}
            </select>
          </label>
          <label className="catalogue-toolbar__label">
            SORT
            <select className="catalogue-toolbar__select" value={sort} onChange={(e)=>setSort(e.target.value)}>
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
