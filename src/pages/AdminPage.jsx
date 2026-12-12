import { useEffect, useMemo, useState } from 'react';
import { FALLBACK_SVG } from '../data/catalog.js';

function money(n) { return `?${Number(n || 0)}`; }
const emptyProduct = {
  id: '',
  title: '',
  colorway: '',
  price: '',
  oldPrice: '',
  discount: '',
  badge: '',
  season: '',
  category: 'men',
  soldOut: false,
  sizes: 'XS, S, M, L, XL',
  img: '',
  altImg: '',
};

export default function AdminPage({
  bag,
  wishlist,
  orders,
  products,
  settings,
  onUpsertProduct,
  onDeleteProduct,
  onToggleSoldOut,
  onResetProducts,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateSettings,
  onExportData,
  onImportData,
}) {
  const [tab, setTab] = useState('dashboard');
  const [query, setQuery] = useState('');
  const [orderQuery, setOrderQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [message, setMessage] = useState('');
  const [settingsDraft, setSettingsDraft] = useState(settings);

  useEffect(() => { setSettingsDraft(settings); }, [settings]);

  const stats = useMemo(() => {
    const revenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const itemsSold = orders.reduce((s, o) => s + (o.items || []).reduce((x, i) => x + Number(i.qty || 0), 0), 0);
    const active = products.filter((p) => !p.soldOut).length;
    return {
      products: products.length,
      active,
      orders: orders.length,
      revenue,
      itemsSold,
      wishlist: wishlist.length,
      bagItems: bag.reduce((s, i) => s + Number(i.qty || 0), 0),
    };
  }, [orders, wishlist, bag, products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => [p.id, p.title, p.colorway, p.badge, p.category, p.season].filter(Boolean).join(' ').toLowerCase().includes(q));
  }, [query, products]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => [o.id, o.status, o.customer?.email, o.customer?.firstName, o.customer?.lastName].filter(Boolean).join(' ').toLowerCase().includes(q));
  }, [orders, orderQuery]);

  const notify = (msg) => { setMessage(msg); window.clearTimeout(notify._t); notify._t = window.setTimeout(() => setMessage(''), 2200); };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      ...emptyProduct,
      ...p,
      price: p.price ?? '',
      oldPrice: p.oldPrice ?? '',
      sizes: Array.isArray(p.sizes) ? p.sizes.join(', ') : (p.sizes || ''),
      altImg: p.altImg || p.img || '',
    });
    setTab('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => { setEditingId(null); setForm(emptyProduct); };

  const submitProduct = (e) => {
    e.preventDefault();
    const id = form.id.trim() || `FDEE-${Date.now().toString().slice(-6)}`;
    if (!form.title.trim()) return notify('Product title is required.');
    if (!String(form.price).trim() || Number.isNaN(Number(form.price))) return notify('Valid price is required.');
    const product = {
      ...form,
      id,
      title: form.title.trim(),
      colorway: form.colorway.trim(),
      price: Number(form.price),
      oldPrice: form.oldPrice === '' ? undefined : Number(form.oldPrice),
      discount: form.discount.trim() || undefined,
      badge: form.badge.trim(),
      season: form.season.trim(),
      category: form.category,
      soldOut: !!form.soldOut,
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      img: form.img.trim() || FALLBACK_SVG,
      altImg: form.altImg.trim() || form.img.trim() || FALLBACK_SVG,
    };
    // clean undefined oldPrice
    if (product.oldPrice === undefined) delete product.oldPrice;
    if (!product.discount) delete product.discount;
    onUpsertProduct(product);
    notify(editingId ? 'Product updated.' : 'Product added.');
    resetForm();
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setSettingsDraft((s) => ({ ...s, logoDataUrl: dataUrl }));
      onUpdateSettings({ logoDataUrl: dataUrl });
      notify('Logo updated.');
    };
    reader.readAsDataURL(file);
  };

  const saveSettings = (e) => {
    e.preventDefault();
    onUpdateSettings({
      ...settingsDraft,
      promoDiscountPercent: Number(settingsDraft.promoDiscountPercent || 0),
      freeShippingThreshold: Number(settingsDraft.freeShippingThreshold || 0),
      standardShipping: Number(settingsDraft.standardShipping || 0),
      expressShipping: Number(settingsDraft.expressShipping || 0),
    });
    notify('Settings saved.');
  };

  const clearLocalData = () => {
    if (!window.confirm('Clear local admin/store data (products, orders, wishlist, bag, settings)?')) return;
    ['fdee_products','fdee_orders','fdee_wishlist','fdee_bag','fdee_settings'].forEach((k) => localStorage.removeItem(k));
    window.location.reload();
  };

  return (
    <div className="admin-page">
      <div className="catalogue-page__hero admin-page__hero">
        <p className="catalogue-page__eyebrow">{settings?.brandName || 'FDEE'} / ADMIN</p>
        <h1 className="catalogue-page__title">ADMIN</h1>
        <p className="catalogue-page__count">STORE MANAGEMENT (LOCAL DEMO / NO BACKEND)</p>
      </div>

      {message && <div className="admin-message">{message}</div>}

      <div className="admin-tabs">
        {['dashboard','orders','products','settings'].map((t) => (
          <button key={t} type="button" className={`admin-tab ${tab===t ? 'is-active' : ''}`} onClick={() => setTab(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && (
        <div className="admin-dashboard">
          <div className="admin-stats">
            <div className="admin-stat"><span className="admin-stat__label">PRODUCTS</span><span className="admin-stat__value">{stats.products}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">ACTIVE PRODUCTS</span><span className="admin-stat__value">{stats.active}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">ORDERS</span><span className="admin-stat__value">{stats.orders}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">REVENUE (DEMO)</span><span className="admin-stat__value">{money(stats.revenue)}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">ITEMS SOLD</span><span className="admin-stat__value">{stats.itemsSold}</span></div>
            <div className="admin-stat"><span className="admin-stat__label">WISHLIST / BAG</span><span className="admin-stat__value">{stats.wishlist} / {stats.bagItems}</span></div>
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
                          <td>{(o.items||[]).reduce((s,i)=>s+Number(i.qty||0),0)}</td>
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
                <button type="button" className="ow-cta" onClick={() => { setTab('products'); resetForm(); }}>ADD PRODUCT</button>
                <button type="button" className="ow-cta" onClick={() => setTab('orders')}>MANAGE ORDERS</button>
                <button type="button" className="ow-cta" onClick={() => setTab('settings')}>STORE SETTINGS</button>
                <a className="ow-cta" href="#/catalogue">OPEN CATALOGUE</a>
                <a className="ow-cta" href="#/checkout">OPEN CHECKOUT</a>
                <a className="ow-cta" href="#/">VIEW STOREFRONT</a>
              </div>
              <div className="admin-actions">
                <button type="button" className="admin-link-btn" onClick={onExportData}>Export data (JSON)</button>
                <label className="admin-link-btn admin-link-btn--label">
                  Import data (JSON)
                  <input type="file" accept="application/json" style={{display:'none'}} onChange={(e)=>{ const f=e.target.files?.[0]; if(f) onImportData(f).then(()=>notify('Data imported.')).catch(()=>notify('Import failed.')); e.target.value=''; }} />
                </label>
                <button type="button" className="admin-link-btn" onClick={onResetProducts}>Reset products to default</button>
                <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={clearLocalData}>Clear local data</button>
              </div>
              <p className="admin-note">This admin is fully interactive on the frontend (localStorage). For real multi-user/admin auth, connect a backend later.</p>
            </section>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <section className="admin-panel admin-panel--full">
          <div className="admin-products-head">
            <h2 className="checkout-section__title" style={{margin:0}}>ORDERS ({filteredOrders.length})</h2>
            <input className="catalogue-toolbar__search admin-products-search" placeholder="SEARCH ORDERS / CUSTOMER / STATUS" value={orderQuery} onChange={(e)=>setOrderQuery(e.target.value)} />
          </div>
          {filteredOrders.length === 0 ? <p className="admin-empty">No orders found.</p> : (
            <div className="admin-orders">
              {filteredOrders.map((o) => (
                <article key={o.id} className="admin-order">
                  <div className="admin-order__head">
                    <div>
                      <div className="admin-order__id">{o.id}</div>
                      <div className="admin-order__meta">{new Date(o.createdAt).toLocaleString()} ? {o.customer?.email}</div>
                    </div>
                    <div className="admin-order__right">
                      <select className="admin-status-select" value={o.status} onChange={(e)=>onUpdateOrderStatus(o.id, e.target.value)}>
                        {['Processing','Paid','Shipped','Delivered','Cancelled','Refunded'].map((s)=><option key={s} value={s}>{s}</option>)}
                      </select>
                      <strong>{money(o.total)}</strong>
                      <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => { if(window.confirm(`Delete order ${o.id}?`)) onDeleteOrder(o.id); }}>Delete</button>
                    </div>
                  </div>
                  <div className="admin-order__body">
                    <div className="admin-order__items">
                      {(o.items||[]).map((it, idx) => (
                        <div key={`${o.id}-${it.id}-${idx}`} className="admin-order-item">
                          <img src={it.image || FALLBACK_SVG} alt={it.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                          <div>
                            <div className="admin-order-item__title">{it.title}</div>
                            <div className="admin-order-item__meta">Size {it.size} ? Qty {it.qty} ? {money(it.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="admin-order__ship">
                      <div className="admin-order__meta"><strong>Ship to:</strong> {o.customer?.firstName} {o.customer?.lastName}, {o.shippingAddress?.address}, {o.shippingAddress?.city} {o.shippingAddress?.postcode}, {o.shippingAddress?.country}</div>
                      <div className="admin-order__meta"><strong>Shipping:</strong> {o.shippingMethod} / <strong>Payment:</strong> {o.paymentMethod} {o.promoApplied ? `/ Promo: ${settings?.promoCode || 'FDEE20'}` : ''}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'products' && (
        <div className="admin-products-layout">
          <section className="admin-panel">
            <h2 className="checkout-section__title">{editingId ? `EDIT PRODUCT (${editingId})` : 'ADD NEW PRODUCT'}</h2>
            <form className="admin-form" onSubmit={submitProduct}>
              <div className="admin-form__grid">
                <label className="checkout-field"><span>ID (optional)</span><input value={form.id} onChange={(e)=>setForm({...form,id:e.target.value})} placeholder="Auto if empty" /></label>
                <label className="checkout-field"><span>Category</span>
                  <select className="admin-select" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>
                    {['men','women','kids','trainers','accessories','lab','sale','new-in'].map((c)=><option key={c} value={c}>{c.toUpperCase()}</option>)}
                  </select>
                </label>
                <label className="checkout-field checkout-field--full"><span>Title *</span><input value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></label>
                <label className="checkout-field"><span>Colorway</span><input value={form.colorway} onChange={(e)=>setForm({...form,colorway:e.target.value})} /></label>
                <label className="checkout-field"><span>Badge</span><input value={form.badge} onChange={(e)=>setForm({...form,badge:e.target.value})} placeholder="NEW IN / SALE / 10X10" /></label>
                <label className="checkout-field"><span>Price *</span><input type="number" min="0" step="1" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} required /></label>
                <label className="checkout-field"><span>Old price</span><input type="number" min="0" step="1" value={form.oldPrice} onChange={(e)=>setForm({...form,oldPrice:e.target.value})} /></label>
                <label className="checkout-field"><span>Discount label</span><input value={form.discount} onChange={(e)=>setForm({...form,discount:e.target.value})} placeholder="-20%" /></label>
                <label className="checkout-field"><span>Season</span><input value={form.season} onChange={(e)=>setForm({...form,season:e.target.value})} placeholder="SS26" /></label>
                <label className="checkout-field checkout-field--full"><span>Sizes (comma separated)</span><input value={form.sizes} onChange={(e)=>setForm({...form,sizes:e.target.value})} placeholder="XS, S, M, L, XL" /></label>
                <label className="checkout-field checkout-field--full"><span>Image URL</span><input value={form.img} onChange={(e)=>setForm({...form,img:e.target.value})} placeholder="https://..." /></label>
                <label className="checkout-field checkout-field--full"><span>Alt image URL (hover)</span><input value={form.altImg} onChange={(e)=>setForm({...form,altImg:e.target.value})} placeholder="https://..." /></label>
                <label className="admin-checkbox"><input type="checkbox" checked={!!form.soldOut} onChange={(e)=>setForm({...form,soldOut:e.target.checked})} /> <span>Sold out</span></label>
              </div>
              <div className="admin-actions">
                <button type="submit" className="ow-cta">{editingId ? 'UPDATE PRODUCT' : 'ADD PRODUCT'}</button>
                {editingId && <button type="button" className="ow-cta" onClick={resetForm}>CANCEL EDIT</button>}
              </div>
            </form>
          </section>

          <section className="admin-panel">
            <div className="admin-products-head">
              <h2 className="checkout-section__title" style={{margin:0}}>PRODUCTS ({filteredProducts.length})</h2>
              <input className="catalogue-toolbar__search admin-products-search" placeholder="SEARCH PRODUCTS" value={query} onChange={(e)=>setQuery(e.target.value)} />
            </div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>PRODUCT</th><th>PRICE</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="admin-product-cell">
                          <img src={p.img || FALLBACK_SVG} alt={p.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                          <div>
                            <div style={{fontSize:12, lineHeight:1.4}}>{p.title}</div>
                            <div className="admin-order-item__meta">{p.id} ? {p.category || '?'}</div>
                          </div>
                        </div>
                      </td>
                      <td>{money(p.price)}{p.oldPrice ? <span className="admin-old"> {money(p.oldPrice)}</span> : ''}</td>
                      <td>{p.soldOut ? <span className="admin-status admin-status--muted">Sold out</span> : <span className="admin-status">Active</span>}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button type="button" className="admin-link-btn" onClick={() => startEdit(p)}>Edit</button>
                          <button type="button" className="admin-link-btn" onClick={() => { const copy = { ...p, id: `${p.id}-COPY-${Date.now().toString().slice(-4)}`, title: `${p.title} (Copy)` }; onUpsertProduct(copy); notify('Product duplicated.'); }}>Duplicate</button>
                          <button type="button" className="admin-link-btn" onClick={() => onToggleSoldOut(p.id)}>{p.soldOut ? 'Mark active' : 'Mark sold out'}</button>
                          <button type="button" className="admin-link-btn admin-link-btn--danger" onClick={() => { if(window.confirm(`Delete "${p.title}"?`)) { onDeleteProduct(p.id); if (editingId === p.id) resetForm(); notify('Product deleted.'); } }}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {tab === 'settings' && (
        <div className="admin-panels">
          <section className="admin-panel">
            <h2 className="checkout-section__title">STORE SETTINGS</h2>
            <form className="admin-form" onSubmit={saveSettings}>
              <div className="admin-form__grid">
                <label className="checkout-field checkout-field--full"><span>Brand name</span><input value={settingsDraft.brandName || ''} onChange={(e)=>setSettingsDraft({...settingsDraft,brandName:e.target.value})} /></label>
                <label className="checkout-field checkout-field--full"><span>Announcement bar text</span><input value={settingsDraft.announcement || ''} onChange={(e)=>setSettingsDraft({...settingsDraft,announcement:e.target.value})} /></label>
                <label className="checkout-field checkout-field--full"><span>Hero CTA text</span><input value={settingsDraft.heroCta || ''} onChange={(e)=>setSettingsDraft({...settingsDraft,heroCta:e.target.value})} /></label>
                <label className="checkout-field"><span>Promo code</span><input value={settingsDraft.promoCode || ''} onChange={(e)=>setSettingsDraft({...settingsDraft,promoCode:e.target.value.toUpperCase()})} /></label>
                <label className="checkout-field"><span>Promo discount %</span><input type="number" min="0" max="100" value={settingsDraft.promoDiscountPercent ?? 0} onChange={(e)=>setSettingsDraft({...settingsDraft,promoDiscountPercent:e.target.value})} /></label>
                <label className="checkout-field"><span>Free shipping threshold (?)</span><input type="number" min="0" value={settingsDraft.freeShippingThreshold ?? 0} onChange={(e)=>setSettingsDraft({...settingsDraft,freeShippingThreshold:e.target.value})} /></label>
                <label className="checkout-field"><span>Standard shipping (?)</span><input type="number" min="0" value={settingsDraft.standardShipping ?? 0} onChange={(e)=>setSettingsDraft({...settingsDraft,standardShipping:e.target.value})} /></label>
                <label className="checkout-field"><span>Express shipping (?)</span><input type="number" min="0" value={settingsDraft.expressShipping ?? 0} onChange={(e)=>setSettingsDraft({...settingsDraft,expressShipping:e.target.value})} /></label>
              </div>
              <div className="admin-actions">
                <button type="submit" className="ow-cta">SAVE SETTINGS</button>
              </div>
            </form>
          </section>

          <section className="admin-panel">
            <h2 className="checkout-section__title">LOGO</h2>
            <p className="admin-note" style={{marginBottom:12}}>Upload a logo to replace the FDEE wordmark in the header/footer. PNG/SVG/JPG works (stored locally in your browser).</p>
            <div className="admin-logo-preview">
              {settingsDraft.logoDataUrl ? (
                <img src={settingsDraft.logoDataUrl} alt="Logo preview" />
              ) : (
                <div className="admin-logo-placeholder">{settingsDraft.brandName || 'FDEE'}</div>
              )}
            </div>
            <div className="admin-actions">
              <label className="ow-cta" style={{display:'inline-flex', alignItems:'center', justifyContent:'center'}}>
                UPLOAD LOGO
                <input type="file" accept="image/*" style={{display:'none'}} onChange={(e)=>{ const f=e.target.files?.[0]; if (f) handleLogoUpload(f); e.target.value=''; }} />
              </label>
              {settingsDraft.logoDataUrl && (
                <button type="button" className="ow-cta" onClick={() => { setSettingsDraft((s)=>({...s, logoDataUrl:''})); onUpdateSettings({ logoDataUrl: '' }); notify('Logo removed.'); }}>REMOVE LOGO</button>
              )}
            </div>
            <p className="admin-note" style={{marginTop:14}}>
              To send me your logo so I can bake it into the project files, place the logo file in this folder and tell me the filename (or attach it in chat). Example: <code>C:\Users\Stephan\Documents\fdee\public\logo.png</code>
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
