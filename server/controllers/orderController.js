import Order, { ORDER_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { httpError } from '../middleware/error.js';
import { computeTotals } from '../utils/helpers.js';

// Puts stock back, used when an order fails half-way or is cancelled.
const restoreStock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

// POST /api/orders (logged-in customer)
// Body: { items: [{ product, quantity, size }], shippingAddress, couponCode }
// Prices are always read from the database, never trusted from the browser.
export const createOrder = async (req, res) => {
  const { items, shippingAddress, couponCode } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');

  const products = await Product.find({ _id: { $in: items.map((i) => i.product) } });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const orderItems = items.map((item) => {
    const product = byId.get(String(item.product));
    const quantity = Math.floor(Number(item.quantity));
    if (!product) throw httpError(400, 'A product in your cart is no longer available');
    if (!quantity || quantity < 1) throw httpError(400, `Invalid quantity for ${product.name}`);
    if (product.stock < quantity) throw httpError(400, `Only ${product.stock} left of ${product.name}`);
    return {
      product: product._id,
      name: product.name,
      image: product.images[0] || '',
      size: item.size || '',
      quantity,
      price: product.price,
    };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totals = await computeTotals(subtotal, couponCode);

  // Take the stock. The $gte condition stops two customers buying the last item.
  const taken = [];
  for (const item of orderItems) {
    const result = await Product.updateOne(
      { _id: item.product, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount === 0) {
      await restoreStock(taken);
      throw httpError(400, `${item.name} just went out of stock`);
    }
    taken.push(item);
  }

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      items: orderItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      couponCode: totals.coupon ? totals.coupon.code : '',
      shippingAddress,
    });
  } catch (err) {
    await restoreStock(taken);
    throw err;
  }

  if (totals.coupon) await Coupon.updateOne({ _id: totals.coupon._id }, { $inc: { usedCount: 1 } });

  res.status(201).json(order);
};

// GET /api/orders/mine (logged-in customer)
export const getMyOrders = async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
};

// GET /api/orders/:id (owner or admin)
export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw httpError(404, 'Order not found');
  const isOwner = String(order.user?._id) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw httpError(403, 'This is not your order');
  res.json(order);
};

// GET /api/orders (admin)
export const getOrders = async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }));
};

// PUT /api/orders/:id/status (admin)
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status)) throw httpError(400, 'Invalid status');

  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  if (order.status === 'cancelled') throw httpError(400, 'A cancelled order cannot be changed');

  if (status === 'cancelled') await restoreStock(order.items);
  order.status = status;
  // Cash on delivery is paid when the parcel is delivered.
  if (status === 'delivered') order.paymentStatus = 'paid';
  await order.save();

  res.json(await order.populate('user', 'name email'));
};

// DELETE /api/orders/:id (admin)
export const deleteOrder = async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  res.json({ message: 'Order deleted' });
};
