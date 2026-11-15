import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import * as api from '../api.js';
import { useAuth, useCart, useSettings } from '../context/contexts.js';

const FIELDS = [
  { name: 'fullName', label: 'Full name', required: true, autoComplete: 'name' },
  { name: 'phone', label: 'Phone number', required: true, autoComplete: 'tel', type: 'tel' },
  { name: 'street', label: 'Address', required: true, autoComplete: 'street-address', wide: true },
  { name: 'city', label: 'City', required: true, autoComplete: 'address-level2' },
  { name: 'state', label: 'Province', autoComplete: 'address-level1' },
  { name: 'zip', label: 'Postal code', autoComplete: 'postal-code' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
];

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const { settings, money } = useSettings();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: 'Pakistan',
  });
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null); // { code, discount, shipping, total }
  const [couponError, setCouponError] = useState('');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  if (items.length === 0 && !placed) return <Navigate to="/cart" replace />;

  const freeOver = settings.freeShippingOver;
  const baseShipping = freeOver > 0 && subtotal >= freeOver ? 0 : settings.shippingFee;
  const discount = coupon?.discount || 0;
  const shipping = coupon ? coupon.shipping : baseShipping;
  const total = coupon ? coupon.total : subtotal + baseShipping;

  const applyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    try {
      const res = await api.validateCoupon(couponInput, subtotal);
      setCoupon(res.data);
    } catch (err) {
      setCoupon(null);
      setCouponError(api.errorMessage(err));
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setError('');
    try {
      const res = await api.createOrder({
        items: items.map((i) => ({ product: i.product, quantity: i.quantity, size: i.size })),
        shippingAddress: address,
        couponCode: coupon?.code || '',
      });
      setPlaced(true);
      clearCart();
      navigate(`/order-success/${res.data._id}`, { replace: true });
    } catch (err) {
      setError(api.errorMessage(err));
      setPlacing(false);
    }
  };

  return (
    <div className="container">
      <h1>Checkout</h1>
      <div className="cart-layout">
        <form id="checkout-form" className="card form-grid" onSubmit={placeOrder}>
          <h3 className="wide">Delivery details</h3>
          {FIELDS.map((f) => (
            <label key={f.name} className={f.wide ? 'wide' : ''}>
              {f.label}
              {f.required && ' *'}
              <input
                type={f.type || 'text'}
                required={f.required}
                autoComplete={f.autoComplete}
                value={address[f.name]}
                onChange={(e) => setAddress({ ...address, [f.name]: e.target.value })}
              />
            </label>
          ))}

          <h3 className="wide">Payment</h3>
          <label className="radio wide">
            <input type="radio" checked readOnly />
            <span>
              <strong>Cash on delivery</strong>
              <span className="muted">Pay in cash when your order arrives.</span>
            </span>
          </label>
        </form>

        <aside className="summary">
          <h3>Order summary</h3>
          {items.map((item) => (
            <div key={item.key} className="summary-row small">
              <span>
                {item.name}
                {item.size && ` (${item.size})`} × {item.quantity}
              </span>
              <span>{money(item.price * item.quantity)}</span>
            </div>
          ))}

          <form className="coupon" onSubmit={applyCoupon}>
            <input
              placeholder="Coupon code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              aria-label="Coupon code"
            />
            <button className="btn btn-ghost" disabled={!couponInput.trim()}>
              Apply
            </button>
          </form>
          {couponError && <p className="alert alert-error small">{couponError}</p>}
          {coupon && (
            <p className="alert alert-success small">
              {coupon.code} applied.{' '}
              <button type="button" className="link-btn" onClick={() => setCoupon(null)}>
                Remove
              </button>
            </p>
          )}

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="summary-row">
              <span>Discount</span>
              <span>− {money(discount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>Delivery</span>
            <span>{shipping === 0 ? 'Free' : money(shipping)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{money(total)}</span>
          </div>

          {error && <p className="alert alert-error">{error}</p>}
          <button form="checkout-form" className="btn btn-primary btn-wide" disabled={placing}>
            {placing ? 'Placing order…' : 'Place order'}
          </button>
          <Link to="/cart" className="link-btn center-text">
            Back to cart
          </Link>
        </aside>
      </div>
    </div>
  );
}
