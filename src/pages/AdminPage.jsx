import { useMemo, useState } from 'react';
import { ALL_PRODUCTS, FALLBACK_SVG } from '../data/catalog.js';

function money(n) { return `?${n}`; }

export default function AdminPage({ bag, wishlist, orders, promoApplied }) {
  const [tab, setTab] = useState('dashboard');
  const [query, setQuery] = useState('');

  const stats = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
    const itemsSold = orders.reduce((s, o) => s + (o.items || []).reduce((x,i)=>x+i.qty,0), 0);
    return {
      products: ALL_PRODUCTS.length,
      orders: orders.length,
      revenue,
      itemsSold,
      wishlist: wishlist.length,
      bagItems: bag.reduce((s,i)=>s+i.qty,0),
    };
  }, [orders, wishlist, bag]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_PRODUCTS;
    return ALL_PRODUCTS.filter((p) => [p.id,p.title,p.colorway,p.badge,p.category].filter(Boolean).join(' ').toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="admin-page">
      <div className="catalogue-page__hero admin-page__hero">
        <p className="catalogue-page__eyebrow">OFF-WHITE? / ADMIN</p>
        <h1 className="catalogue-page__title">ADMIN</h1>
        <p className="catalogue-page__count">STORE MANAGEMENT (DEMO / NO BACKEND)</p>
      </div>

      <div className="admin-tabs">
        {['dashboard','orders','products','wishlist'].map((t) => (
          <button key={t} type="button" className={`admin-tab ${tab===t ? 'is-active' : ''}`} onClick={() => setTab(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div className="admin-dashboard">
          <div className="admin-stats">
            <div className="admin-stat"><span className="admin-stat__label">PRODUCTS</span><span className="admin-stat__value">{stats.products}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">ORDERS</span><span className="admin-stat__value">{stats.orders}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">REVENUE (DEMO)</span><span className="admin-stat__value">{money(stats.revenue)}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">ITEMS SOLD</span><span className="admin-stat__value">{stats.itemsSold}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">WISHLIST ITEMS</span><span className="admin-stat__value">{stats.wishlist}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">BAG ITEMS (LIVE)</span><span className="admin-stat__value">{stats.bagItems}</span></div>
          </div>

          <div className="admin-panels">
            <section className="admin-panel">
              <h2 className="checkout-section__title">RECENT ORDERS</h2>
              {orders.length === 0 ? <p className="admin-empty">No orders yet. Place an order from checkout to see it here.</p> : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>ORDER</th><th>DATE</th><th>CUSTOMER</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th></tr></thead>
                    <tbody>
                      {orders.slice(0,5).map((o) => (
                        <tr key={o.id}>
                          <td>{o.id}</td>
                          <td>{new Date(o.createdAt).toLocaleString()}</td>
                          <td>{o.customer?.firstName} {o.customer?.lastName}</td>
                          <td>{(o.items||[]).reduce((s,i)=>s+i.qty,0)}</td>
                          <td>{money(o.total)}</td>
                          <td><span className="admin-status">{o.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-panel">
              <h2 className="checkout-section__title">QUICK ACTIONS</h2>
              <div className="admin-actions">
                <a className="ow-cta" href="#/catalogue">OPEN CATALOGUE</a>
                <a className="ow-cta" href="#/checkout">OPEN CHECKOUT</a>
                <a className="ow-cta" href="#/">VIEW STOREFRONT</a>
              </div>
              <p className="admin-note">This admin area is a front-end demo (no backend). Orders are stored locally in your browser.</p>
            </section>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <section className="admin-panel admin-panel--full">
          <h2 className="checkout-section__title">ORDERS</h2>
          {orders.length === 0 ? <p className="admin-empty">No orders yet.</p> : (
            <div className="admin-orders">
              {orders.map((o) => (
                <article key={o.id} className="admin-order">
                  <div className="admin-order__head">
                    <div>
                      <div className="admin-order__id">{o.id}</div>
                      <div className="admin-order__meta">{new Date(o.createdAt).toLocaleString()} ? {o.customer?.email}</div>
                    </div>
                    <div className="admin-order__right">
                      <span className="admin-status">{o.status}</span>
                      <strong>{money(o.total)}</strong>
                    </div>
                  </div>
                  <div className="admin-order__body">
                    <div className="admin-order__items">
                      {(o.items||[]).map((it) => (
                        <div key={`${o.id}-${it.id}-${it.size}`} className="admin-order-item">
                          <img src={it.image} alt={it.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                          <div>
                            <div className="admin-order-item__title">{it.title}</div>
                            <div className="admin-order-item__meta">Size {it.size} ? Qty {it.qty} ? {money(it.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="admin-order__ship">
                      <div className="admin-order__meta"><strong>Ship to:</strong> {o.customer?.firstName} {o.customer?.lastName}, {o.shippingAddress?.address}, {o.shippingAddress?.city} {o.shippingAddress?.postcode}, {o.shippingAddress?.country}</div>
                      <div className="admin-order__meta"><strong>Shipping:</strong> {o.shippingMethod} / <strong>Payment:</strong> {o.paymentMethod} {o.promoApplied ? '/ Promo: OWEXTRA20' : ''}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'products' && (
        <section className="admin-panel admin-panel--full">
          <div className="admin-products-head">
            <h2 className="checkout-section__title" style={{margin:0}}>PRODUCTS ({filteredProducts.length})</h2>
            <input className="catalogue-toolbar__search admin-products-search" placeholder="SEARCH PRODUCTS" value={query} onChange={(e)=>setQuery(e.target.value)} />
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>PRODUCT</th><th>ID</th><th>PRICE</th><th>BADGE</th><th>SEASON</th><th>STATUS</th></tr></thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={p.img} alt={p.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                        <span>{p.title}</span>
                      </div>
                    </td>
                    <td>{p.id}</td>
                    <td>{money(p.price)}{p.oldPrice ? <span className="admin-old"> {money(p.oldPrice)}</span> : ''}</td>
                    <td>{p.badge || '?'}</td>
                    <td>{p.season || '?'}</td>
                    <td>{p.soldOut ? <span className="admin-status admin-status--muted">Sold out</span> : <span className="admin-status">Active</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'wishlist' && (
        <section className="admin-panel admin-panel--full">
          <h2 className="checkout-section__title">WISHLIST SNAPSHOT (LOCAL)</h2>
          {wishlist.length === 0 ? <p className="admin-empty">No wishlist items saved.</p> : (
            <div className="admin-wishlist-grid">
              {wishlist.map((id) => {
                const p = ALL_PRODUCTS.find((x)=>x.id===id);
                if (!p) return null;
                return (
                  <div key={id} className="admin-wishlist-item">
                    <img src={p.img} alt={p.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                    <div className="admin-wishlist-item__title">{p.title}</div>
                    <div className="admin-order-item__meta">{money(p.price)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
