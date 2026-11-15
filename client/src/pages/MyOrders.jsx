import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../api.js';
import { useSettings } from '../context/contexts.js';
import { formatDate, onImageError, placeholderImage, shortId } from '../utils.js';

export default function MyOrders() {
  const { money } = useSettings();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .fetchMyOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(api.errorMessage(err)));
  }, []);

  if (error) {
    return (
      <div className="container narrow">
        <p className="alert alert-error">{error}</p>
      </div>
    );
  }
  if (!orders) return <div className="page-loading">Loading…</div>;

  if (orders.length === 0) {
    return (
      <div className="container narrow center">
        <h1>No orders yet</h1>
        <p className="muted">When you place an order it will appear here.</p>
        <Link to="/shop" className="btn btn-primary">
          Go to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="container narrow">
      <h1>My orders</h1>
      {orders.map((order) => (
        <article key={order._id} className="card order-card">
          <header className="order-head">
            <div>
              <strong>Order {shortId(order._id)}</strong>
              <span className="muted"> · {formatDate(order.createdAt)}</span>
            </div>
            <span className={`status status-${order.status}`}>{order.status}</span>
          </header>

          {order.items.map((item) => (
            <div key={`${item.product}-${item.size}`} className="order-item">
              <img src={item.image || placeholderImage(item.name)} alt="" onError={onImageError(item.name)} />
              <div>
                <strong>{item.name}</strong>
                <span className="muted">
                  {item.size && `Size ${item.size} · `}Qty {item.quantity}
                </span>
              </div>
              <span>{money(item.price * item.quantity)}</span>
            </div>
          ))}

          <footer className="order-foot">
            <span className="muted">
              {order.discount > 0 && `Discount ${money(order.discount)} · `}
              Delivery {order.shipping === 0 ? 'free' : money(order.shipping)} · Cash on delivery
            </span>
            <strong>Total {money(order.total)}</strong>
          </footer>
        </article>
      ))}
    </div>
  );
}
