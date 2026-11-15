import Coupon from '../models/Coupon.js';
import { httpError } from '../middleware/error.js';
import { computeTotals } from '../utils/helpers.js';

const pickCouponFields = (body) => {
  const data = {};
  for (const key of ['code', 'type', 'value', 'minOrder', 'expiresAt', 'active']) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (data.expiresAt === '') data.expiresAt = null;
  if (data.type === 'percent' && Number(data.value) > 100) throw httpError(400, 'Percent discount cannot be over 100');
  return data;
};

// POST /api/coupons/validate (logged-in customer)  Body: { code, subtotal }
// Returns the totals the customer would pay with this coupon.
export const validateCoupon = async (req, res) => {
  const subtotal = Number(req.body.subtotal) || 0;
  const totals = await computeTotals(subtotal, req.body.code);
  res.json({
    code: totals.coupon.code,
    discount: totals.discount,
    shipping: totals.shipping,
    total: totals.total,
  });
};

// GET /api/coupons (admin)
export const getCoupons = async (req, res) => {
  res.json(await Coupon.find().sort({ createdAt: -1 }));
};

// POST /api/coupons (admin)
export const createCoupon = async (req, res) => {
  res.status(201).json(await Coupon.create(pickCouponFields(req.body)));
};

// PUT /api/coupons/:id (admin)
export const updateCoupon = async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw httpError(404, 'Coupon not found');
  Object.assign(coupon, pickCouponFields(req.body));
  await coupon.save();
  res.json(coupon);
};

// DELETE /api/coupons/:id (admin)
export const deleteCoupon = async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw httpError(404, 'Coupon not found');
  res.json({ message: 'Coupon deleted' });
};
