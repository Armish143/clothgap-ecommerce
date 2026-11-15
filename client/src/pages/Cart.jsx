import { Link } from 'react-router-dom';
import { FiTrash2 } from 'react-icons/fi';
import { useCart, useSettings } from '../context/contexts.js';
import { onImageError, placeholderImage } from '../utils.js';

export default function Cart() {
  const { items, subtotal, setQuantity, removeItem } = useCart();
  const { settings, money } = useSettings();

  if (items.length === 0) {
    return (
      <div className="container narrow center">
        <h1>Your cart is empty</h1>
        <p className="muted">Add something you like and it will show up here.</p>
        <Link to="/shop" className="btn btn-primary">
          Go to shop
        </Link>
      </div>
    );
  }

  const freeOver = settings.freeShippingOver;
  const shipping = freeOver > 0 && subtotal >= freeOver ? 0 : settings.shippingFee;

  return (
    <div className="container">
      <h1>Your cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((item) => (
            <div key={item.key} className="cart-item">
              <Link to={`/product/${item.slug}`}>
                <img src={item.image || placeholderImage(item.name)} alt={item.name} onError={onImageError(item.name)} />
              </Link>
              <div className="cart-item-info">
                <Link to={`/product/${item.slug}`}>
                  <strong>{item.name}</strong>
                </Link>
                {item.size && <span className="muted">Size: {item.size}</span>}
                <span className="muted">{money(item.price)} each</span>
              </div>
              <div className="qty">
                <button onClick={() => setQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity">
                  −
                </button>
                <span>{item.quantity}</span>
                <button onClick={() => setQuantity(item.key, item.quantity + 1)} aria-label="Increase quantity">
                  +
                </button>
              </div>
              <strong className="cart-item-total">{money(item.price * item.quantity)}</strong>
              <button className="icon-btn" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`}>
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>

        <aside className="summary">
          <h3>Order summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Delivery</span>
            <span>{shipping === 0 ? 'Free' : money(shipping)}</span>
          </div>
          {shipping > 0 && freeOver > 0 && (
            <p className="muted small">Add {money(freeOver - subtotal)} more for free delivery.</p>
          )}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{money(subtotal + shipping)}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-wide">
            Checkout
          </Link>
          <Link to="/shop" className="link-btn center-text">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
