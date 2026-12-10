import { useMemo, useState } from 'react';
import { FALLBACK_SVG } from '../data/catalog.js';

function money(n) { return `?${Number(n || 0)}`; }

export default function CheckoutPage({ bag, products = [], promoApplied, onApplyPromo, onUpdateQty, onRemoveItem, onPlaceOrder, onClearBag, settings }) {
  const [promoInput, setPromoInput] = useState(promoApplied ? (settings?.promoCode || 'OWEXTRA20') : '');
  const [step, setStep] = useState('form'); // form | confirmed
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({
    email: '', firstName: '', lastName: '', phone: '',
    address: '', city: '', postcode: '', country: 'United Kingdom',
    shipping: 'standard', payment: 'card',
    cardName: '', cardNumber: '', cardExpiry: '', cardCvc: '',
    note: '',
  });
  const [error, setError] = useState('');

  const lines = useMemo(() => bag.map((item) => {
    const product = products.find((p) => p.id === item.id);
    return product ? { ...item, product, lineTotal: Number(product.price || 0) * item.qty } : null;
  }).filter(Boolean), [bag, products]);

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shippingCost = form.shipping === 'express'
    ? Number(settings?.expressShipping ?? 25)
    : (subtotal >= Number(settings?.freeShippingThreshold ?? 300) || subtotal === 0 ? 0 : Number(settings?.standardShipping ?? 15));
  const discount = promoApplied ? Math.round(subtotal * (Number(settings?.promoDiscountPercent ?? 20) / 100)) : 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (lines.length === 0) { setError('YOUR BAG IS EMPTY.'); return; }
    const required = ['email','firstName','lastName','address','city','postcode','country'];
    for (const k of required) { if (!String(form[k]).trim()) { setError('PLEASE COMPLETE ALL REQUIRED SHIPPING FIELDS.'); return; } }
    if (form.payment === 'card') {
      if (!form.cardName.trim() || form.cardNumber.replace(/\s/g,'').length < 12 || !form.cardExpiry.trim() || form.cardCvc.trim().length < 3) {
        setError('PLEASE ENTER VALID PAYMENT DETAILS (DEMO).');
        return;
      }
    }
    const newOrder = {
      id: `OW-${Date.now().toString().slice(-8)}`,
      createdAt: new Date().toISOString(),
      customer: { email: form.email, firstName: form.firstName, lastName: form.lastName, phone: form.phone },
      shippingAddress: { address: form.address, city: form.city, postcode: form.postcode, country: form.country },
      shippingMethod: form.shipping,
      paymentMethod: form.payment,
      promoApplied,
      subtotal, discount, shippingCost, total,
      items: lines.map((l) => ({ id: l.id, title: l.product.title, size: l.size, qty: l.qty, price: l.product.price, image: l.product.img })),
      status: 'Processing',
    };
    onPlaceOrder(newOrder);
    setOrder(newOrder);
    setStep('confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (step === 'confirmed' && order) {
    return (
      <div className="checkout-page">
        <div className="checkout-confirmation">
          <p className="catalogue-page__eyebrow">FDEE / ORDER CONFIRMED</p>
          <h1 className="catalogue-page__title">THANK YOU</h1>
          <p className="checkout-confirmation__order">ORDER {order.id}</p>
          <p className="checkout-confirmation__copy">
            A confirmation email will be sent to <strong>{order.customer.email}</strong> (demo).
          </p>
          <div className="checkout-confirmation__summary">
            {order.items.map((it) => (
              <div key={`${it.id}-${it.size}`} className="checkout-line">
                <img src={it.image} alt={it.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                <div className="checkout-line__info">
                  <div className="checkout-line__title">{it.title}</div>
                  <div className="checkout-line__meta">SIZE: {it.size} / QTY: {it.qty}</div>
                </div>
                <div className="checkout-line__price">{money(it.price * it.qty)}</div>
              </div>
            ))}
          </div>
          <div className="checkout-totals checkout-totals--confirm">
            <div className="checkout-totals__row"><span>SUBTOTAL</span><span>{money(order.subtotal)}</span></div>
            <div className="checkout-totals__row"><span>SHIPPING</span><span>{order.shippingCost === 0 ? 'FREE' : money(order.shippingCost)}</span></div>
            {order.discount > 0 && <div className="checkout-totals__row"><span>DISCOUNT (OWEXTRA20)</span><span>-{money(order.discount)}</span></div>}
            <div className="checkout-totals__row checkout-totals__row--total"><span>TOTAL</span><span>{money(order.total)}</span></div>
          </div>
          <div className="checkout-confirmation__actions">
            <a href="#/catalogue" className="ow-cta">CONTINUE SHOPPING</a>
            <a href="#/admin" className="ow-cta">VIEW IN ADMIN</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="catalogue-page__hero">
        <p className="catalogue-page__eyebrow">FDEE / CHECKOUT</p>
        <h1 className="catalogue-page__title">CHECKOUT</h1>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <section className="checkout-section">
            <h2 className="checkout-section__title">CONTACT</h2>
            <div className="checkout-grid">
              <label className="checkout-field checkout-field--full"><span>Email *</span><input name="email" type="email" value={form.email} onChange={onChange} required /></label>
              <label className="checkout-field"><span>First name *</span><input name="firstName" value={form.firstName} onChange={onChange} required /></label>
              <label className="checkout-field"><span>Last name *</span><input name="lastName" value={form.lastName} onChange={onChange} required /></label>
              <label className="checkout-field checkout-field--full"><span>Phone</span><input name="phone" value={form.phone} onChange={onChange} /></label>
            </div>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section__title">SHIPPING ADDRESS</h2>
            <div className="checkout-grid">
              <label className="checkout-field checkout-field--full"><span>Address *</span><input name="address" value={form.address} onChange={onChange} required /></label>
              <label className="checkout-field"><span>City *</span><input name="city" value={form.city} onChange={onChange} required /></label>
              <label className="checkout-field"><span>Postcode *</span><input name="postcode" value={form.postcode} onChange={onChange} required /></label>
              <label className="checkout-field checkout-field--full"><span>Country *</span><input name="country" value={form.country} onChange={onChange} required /></label>
            </div>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section__title">SHIPPING METHOD</h2>
            <div className="checkout-options">
              <label className={`checkout-option ${form.shipping === 'standard' ? 'is-selected' : ''}`}>
                <input type="radio" name="shipping" value="standard" checked={form.shipping==='standard'} onChange={onChange} />
                <span>Standard Delivery (3-7 business days)</span>
                <span className="checkout-option__price">{subtotal >= Number(settings?.freeShippingThreshold ?? 300) ? 'FREE' : money(Number(settings?.standardShipping ?? 15))}</span>
              </label>
              <label className={`checkout-option ${form.shipping === 'express' ? 'is-selected' : ''}`}>
                <input type="radio" name="shipping" value="express" checked={form.shipping==='express'} onChange={onChange} />
                <span>Express Delivery (1-3 business days)</span>
                <span className="checkout-option__price">{money(Number(settings?.expressShipping ?? 25))}</span>
              </label>
            </div>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section__title">PAYMENT (DEMO)</h2>
            <div className="checkout-options checkout-options--stack">
              <label className={`checkout-option ${form.payment === 'card' ? 'is-selected' : ''}`}>
                <input type="radio" name="payment" value="card" checked={form.payment==='card'} onChange={onChange} />
                <span>Credit / Debit Card</span>
              </label>
              <label className={`checkout-option ${form.payment === 'paypal' ? 'is-selected' : ''}`}>
                <input type="radio" name="payment" value="paypal" checked={form.payment==='paypal'} onChange={onChange} />
                <span>PayPal (Demo)</span>
              </label>
            </div>
            {form.payment === 'card' && (
              <div className="checkout-grid" style={{ marginTop: 14 }}>
                <label className="checkout-field checkout-field--full"><span>Name on card *</span><input name="cardName" value={form.cardName} onChange={onChange} placeholder="FULL NAME" /></label>
                <label className="checkout-field checkout-field--full"><span>Card number *</span><input name="cardNumber" value={form.cardNumber} onChange={onChange} placeholder="0000 0000 0000 0000" /></label>
                <label className="checkout-field"><span>Expiry *</span><input name="cardExpiry" value={form.cardExpiry} onChange={onChange} placeholder="MM/YY" /></label>
                <label className="checkout-field"><span>CVC *</span><input name="cardCvc" value={form.cardCvc} onChange={onChange} placeholder="123" /></label>
              </div>
            )}
          </section>

          {error && <p className="checkout-error">{error}</p>}

          <button type="submit" className="ow-cta checkout-submit">PLACE ORDER</button>
          <p className="checkout-note">Demo checkout: no real payment is processed.</p>
        </form>

        <aside className="checkout-summary">
          <h2 className="checkout-section__title">ORDER SUMMARY</h2>
          {lines.length === 0 ? (
            <p className="checkout-empty">YOUR BAG IS EMPTY. <a href="#/catalogue">SHOP NOW</a></p>
          ) : (
            <div className="checkout-lines">
              {lines.map((l, idx) => (
                <div key={`${l.id}-${l.size}-${idx}`} className="checkout-line">
                  <img src={l.product.img} alt={l.product.title} onError={(e)=>{e.currentTarget.src=FALLBACK_SVG;}} />
                  <div className="checkout-line__info">
                    <div className="checkout-line__title">{l.product.title}</div>
                    <div className="checkout-line__meta">SIZE: {l.size}</div>
                    <div className="checkout-line__qty">
                      <button type="button" className="qty-btn" onClick={() => onUpdateQty(bag.findIndex((b,i)=>i===idx), -1)}>-</button>
                      <span>{l.qty}</span>
                      <button type="button" className="qty-btn" onClick={() => onUpdateQty(bag.findIndex((b,i)=>i===idx), 1)}>+</button>
                      <button type="button" className="remove-btn" onClick={() => onRemoveItem(bag.findIndex((b,i)=>i===idx))}>Remove</button>
                    </div>
                  </div>
                  <div className="checkout-line__price">{money(l.lineTotal)}</div>
                </div>
              ))}
            </div>
          )}

          <div className="bag-promo-form checkout-promo">
            <input className="bag-promo-input" value={promoInput} onChange={(e)=>setPromoInput(e.target.value)} placeholder={`PROMO CODE (${settings?.promoCode || 'OWEXTRA20'})`} />
            <button type="button" className="ow-cta bag-promo-btn" onClick={() => onApplyPromo(promoInput.trim().toUpperCase() === String(settings?.promoCode || 'OWEXTRA20').toUpperCase())}>APPLY</button>
          </div>
          {promoApplied && <p className="checkout-promo-applied">{settings?.promoCode || 'OWEXTRA20'} APPLIED (-{Number(settings?.promoDiscountPercent ?? 20)}%)</p>}

          <div className="checkout-totals">
            <div className="checkout-totals__row"><span>SUBTOTAL</span><span>{money(subtotal)}</span></div>
            <div className="checkout-totals__row"><span>SHIPPING</span><span>{shippingCost === 0 ? 'FREE' : money(shippingCost)}</span></div>
            {discount > 0 && <div className="checkout-totals__row"><span>DISCOUNT</span><span>-{money(discount)}</span></div>}
            <div className="checkout-totals__row checkout-totals__row--total"><span>TOTAL</span><span>{money(total)}</span></div>
          </div>
          {lines.length > 0 && <button type="button" className="checkout-clear" onClick={onClearBag}>Clear bag</button>}
        </aside>
      </div>
    </div>
  );
}
