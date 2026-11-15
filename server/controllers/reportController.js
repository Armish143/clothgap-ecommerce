import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

const DAYS = 14;

// GET /api/reports/stats (admin) - everything the dashboard needs in one call
export const getStats = async (req, res) => {
  // Days are counted in UTC so they line up with $dateToString below.
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (DAYS - 1));

  const notCancelled = { status: { $ne: 'cancelled' } };

  const [revenueAgg, orderCount, userCount, productCount, statusAgg, dailyAgg, topProducts, lowStock, recentOrders] =
    await Promise.all([
      Order.aggregate([{ $match: notCancelled }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Product.countDocuments(),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $match: { ...notCancelled, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
      ]),
      Order.aggregate([
        { $match: notCancelled },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            sold: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          },
        },
        { $sort: { sold: -1 } },
        { $limit: 5 },
      ]),
      Product.find({ stock: { $lte: 5 } }).select('name stock').sort({ stock: 1 }).limit(6),
      Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(6),
    ]);

  // Fill in days that had no orders so the chart has no gaps.
  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d]));
  const salesByDay = [];
  for (let i = 0; i < DAYS; i += 1) {
    const day = new Date(since);
    day.setUTCDate(since.getUTCDate() + i);
    const key = day.toISOString().slice(0, 10);
    const found = dailyMap.get(key);
    salesByDay.push({ date: key, revenue: found ? found.revenue : 0, orders: found ? found.orders : 0 });
  }

  const statusMap = new Map(statusAgg.map((s) => [s._id, s.count]));
  const ordersByStatus = ORDER_STATUSES.map((status) => ({ status, count: statusMap.get(status) || 0 }));

  res.json({
    totals: {
      revenue: revenueAgg[0]?.total || 0,
      orders: orderCount,
      customers: userCount,
      products: productCount,
    },
    salesByDay,
    ordersByStatus,
    topProducts,
    lowStock,
    recentOrders,
  });
};
