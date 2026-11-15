import Coupon from '../models/Coupon.js';
import Setting from '../models/Setting.js';
import { httpError } from '../middleware/error.js';

export const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Makes "blue-denim-jacket", then "blue-denim-jacket-2" and so on if it is taken.
export const uniqueSlug = async (Model, text, ignoreId = null) => {
  const base = slugify(text) || 'item';
  let slug = base;
  let n = 1;
  while (await Model.exists({ slug, _id: { $ne: ignoreId } })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
};

export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Checks a coupon against a subtotal. Throws a 400 with a clear reason if it cannot be used.
export const findValidCoupon = async (code, subtotal) => {
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase().trim() });
  if (!coupon || !coupon.active) throw httpError(400, 'Coupon code is not valid');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw httpError(400, 'Coupon has expired');
  if (subtotal < coupon.minOrder) {
    throw httpError(400, `Coupon needs a minimum order of ${coupon.minOrder}`);
  }
  return coupon;
};

// Single place where order totals are calculated, used by both
// "apply coupon" on the checkout page and by order creation.
export const computeTotals = async (subtotal, couponCode) => {
  const settings = await Setting.getSingleton();

  let discount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await findValidCoupon(couponCode, subtotal);
    discount = coupon.type === 'percent' ? (subtotal * coupon.value) / 100 : coupon.value;
    discount = Math.min(Math.round(discount), subtotal);
  }

  const afterDiscount = subtotal - discount;
  const freeOver = settings.freeShippingOver;
  const shipping = afterDiscount === 0 || (freeOver > 0 && afterDiscount >= freeOver) ? 0 : settings.shippingFee;

  return { subtotal, discount, shipping, total: afterDiscount + shipping, coupon };
};
