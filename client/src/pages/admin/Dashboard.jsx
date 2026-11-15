import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiDollarSign, FiShoppingCart, FiUsers, FiBox } from 'react-icons/fi';
import * as api from '../../api.js';
import { PageHeader } from '../../components/AdminUI.jsx';
import { useSettings } from '../../context/contexts.js';
import { formatDate, shortId } from '../../utils.js';

const shortDay = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export default function Dashboard() {
  const { money } = useSettings();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .fetchStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(api.errorMessage(err)));
  }, []);

  if (error) return <p className="alert alert-error">{error}</p>;
  if (!stats) return <p className="muted">Loading dashboard…</p>;

  const cards = [
    { label: 'Revenue', value: money(stats.totals.revenue), icon: FiDollarSign, note: 'Excludes cancelled orders' },
    { label: 'Orders', value: stats.totals.orders, icon: FiShoppingCart, note: 'All time' },
    { label: 'Customers', value: stats.totals.customers, icon: FiUsers, note: 'Registered accounts' },
    { label: 'Products', value: stats.totals.products, icon: FiBox, note: 'In the catalogue' },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="How the store is doing." />

      <div className="stat-grid">
        {cards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="stat-icon">
              <card.icon />
            </div>
            <div>
              <p className="muted">{card.label}</p>
              <strong>{card.value}</strong>
              <span className="muted small">{card.note}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <section className="panel">
          <h3>Revenue, last 14 days</h3>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.salesByDay} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c4572b" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#c4572b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6dfd3" vertical={false} />
                <XAxis dataKey="date" tickFormatter={shortDay} tick={{ fontSize: 12 }} stroke="#8a8073" />
                <YAxis tick={{ fontSize: 12 }} stroke="#8a8073" width={60} />
                <Tooltip formatter={(value) => [money(value), 'Revenue']} labelFormatter={shortDay} />
                <Area type="monotone" dataKey="revenue" stroke="#c4572b" strokeWidth={2} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h3>Orders by status</h3>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.ordersByStatus} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6dfd3" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 11 }} stroke="#8a8073" interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#8a8073" width={30} />
                <Tooltip formatter={(value) => [value, 'Orders']} />
                <Bar dataKey="count" fill="#1c1a17" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="chart-grid">
        <section className="panel">
          <div className="panel-head">
            <h3>Recent orders</h3>
            <Link to="/admin/orders">View all</Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <table className="table table-compact">
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <strong>{shortId(order._id)}</strong>
                      <span className="muted small"> {formatDate(order.createdAt)}</span>
                    </td>
                    <td>{order.user?.name || 'Deleted user'}</td>
                    <td>
                      <span className={`status status-${order.status}`}>{order.status}</span>
                    </td>
                    <td className="right">{money(order.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <h3>Top sellers</h3>
          {stats.topProducts.length === 0 ? (
            <p className="muted">No sales yet.</p>
          ) : (
            <table className="table table-compact">
              <tbody>
                {stats.topProducts.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td className="right">{p.sold} sold</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3 className="panel-subhead">Low stock</h3>
          {stats.lowStock.length === 0 ? (
            <p className="muted">Everything is well stocked.</p>
          ) : (
            <table className="table table-compact">
              <tbody>
                {stats.lowStock.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td className="right">
                      <span className={`status ${p.stock === 0 ? 'status-cancelled' : 'status-pending'}`}>
                        {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </>
  );
}
