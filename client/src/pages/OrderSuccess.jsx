import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import * as api from '../api.js';
import { useSettings } from '../context/contexts.js';
import { shortId } from '../utils.js';

export default function OrderSuccess() {
  const { id } = useParams();
  const { money } = useSettings();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api
      .fetchOrder(id)
      .then((res) => setOrder(res.data))
      .catch(() => {});
  }, [id]);

  return (
    <div className="container narrow center">
      <FiCheckCircle className="success-icon" />
      <h1>Thank you, your order is placed</h1>
      <p className="muted">
        Order {shortId(id)}
        {order && ` · ${money(order.total)} · cash on delivery`}
      </p>
      {order && (
        <p>
          We will deliver to {order.shippingAddress.street}, {order.shippingAddress.city}.
        </p>
      )}
      <div className="hero-actions center">
        <Link to="/orders" className="btn btn-primary">
          View my orders
        </Link>
        <Link to="/shop" className="btn btn-ghost">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
