import { useState } from 'react';
import { FiEye, FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, Modal, PageHeader } from '../../components/AdminUI.jsx';
import { useSettings } from '../../context/contexts.js';
import useList from '../../hooks/useList.js';
import { formatDate, ORDER_STATUSES, shortId } from '../../utils.js';

export default function Orders() {
  const { money } = useSettings();
  const { rows, setRows, loading, error, setError, reload } = useList(api.fetchOrders);
  const [filter, setFilter] = useState('all');
  const [viewing, setViewing] = useState(null);

  const visible = filter === 'all' ? rows : rows.filter((o) => o.status === filter);

  const changeStatus = async (order, status) => {
    try {
      const res = await api.updateOrderStatus(order._id, status);
      setRows((prev) => prev.map((o) => (o._id === order._id ? res.data : o)));
      setError('');
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const remove = async (order) => {
    if (!window.confirm(`Delete order ${shortId(order._id)}? This cannot be undone.`)) return;
    try {
      await api.deleteOrder(order._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Orders" subtitle={`${rows.length} order${rows.length === 1 ? '' : 's'} in total`}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </PageHeader>

      <DataTable
        loading={loading}
        error={error}
        empty={visible.length === 0}
        columns={['Order', 'Customer', 'Items', 'Total', 'Status', '']}
      >
        {visible.map((order) => (
          <tr key={order._id}>
            <td>
              <strong>{shortId(order._id)}</strong>
              <span className="muted small block">{formatDate(order.createdAt)}</span>
            </td>
            <td>
              {order.shippingAddress?.fullName || order.user?.name || 'Deleted user'}
              <span className="muted small block">{order.user?.email}</span>
            </td>
            <td>{order.items.reduce((sum, i) => sum + i.quantity, 0)}</td>
            <td>{money(order.total)}</td>
            <td>
              <select
                className={`status-select status-${order.status}`}
                value={order.status}
                disabled={order.status === 'cancelled'}
                onChange={(e) => changeStatus(order, e.target.value)}
                aria-label={`Status of order ${shortId(order._id)}`}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </td>
            <td className="right nowrap">
              <button className="icon-btn" onClick={() => setViewing(order)} aria-label="View order">
                <FiEye />
              </button>
              <button className="icon-btn danger" onClick={() => remove(order)} aria-label="Delete order">
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>

      {viewing && (
        <Modal title={`Order ${shortId(viewing._id)}`} onClose={() => setViewing(null)}>
          <div className="order-detail">
            <div>
              <h4>Deliver to</h4>
              <p>
                {viewing.shippingAddress.fullName}
                <br />
                {viewing.shippingAddress.street}
                <br />
                {[viewing.shippingAddress.city, viewing.shippingAddress.state, viewing.shippingAddress.zip].filter(Boolean).join(', ')}
                <br />
                {viewing.shippingAddress.country}
                <br />
                Phone: {viewing.shippingAddress.phone}
              </p>
            </div>
            <div>
              <h4>Payment</h4>
              <p>
                Cash on delivery · {viewing.paymentStatus}
                <br />
                Placed {formatDate(viewing.createdAt)}
                {viewing.couponCode && (
                  <>
                    <br />
                    Coupon: {viewing.couponCode}
                  </>
                )}
              </p>
            </div>
          </div>
          <table className="table table-compact">
            <tbody>
              {viewing.items.map((item) => (
                <tr key={`${item.product}-${item.size}`}>
                  <td>
                    {item.name}
                    {item.size && <span className="muted"> · {item.size}</span>}
                  </td>
                  <td>× {item.quantity}</td>
                  <td className="right">{money(item.price * item.quantity)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan="2">Subtotal</td>
                <td className="right">{money(viewing.subtotal)}</td>
              </tr>
              {viewing.discount > 0 && (
                <tr>
                  <td colSpan="2">Discount</td>
                  <td className="right">− {money(viewing.discount)}</td>
                </tr>
              )}
              <tr>
                <td colSpan="2">Delivery</td>
                <td className="right">{viewing.shipping === 0 ? 'Free' : money(viewing.shipping)}</td>
              </tr>
              <tr>
                <td colSpan="2">
                  <strong>Total</strong>
                </td>
                <td className="right">
                  <strong>{money(viewing.total)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </Modal>
      )}
    </>
  );
}
