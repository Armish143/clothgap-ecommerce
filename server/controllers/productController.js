import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { httpError } from '../middleware/error.js';
import { uniqueSlug, escapeRegex } from '../utils/helpers.js';

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, numReviews: -1 },
};

// Only these fields can be set from the admin form.
const pickProductFields = (body) => {
  const fields = ['name', 'description', 'price', 'comparePrice', 'category', 'department', 'sizes', 'colors', 'stock', 'images', 'featured'];
  const data = {};
  for (const key of fields) if (body[key] !== undefined) data[key] = body[key];
  if (data.category === '') data.category = null;
  return data;
};

// GET /api/products?q=&category=&department=&size=&min=&max=&featured=&sort=&page=&limit=
export const getProducts = async (req, res) => {
  const { q, category, department, size, min, max, featured, sort = 'newest' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 12, 1), 100);

  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: 'i' };
  if (department) filter.department = department;
  if (size) filter.sizes = size;
  if (featured === 'true') filter.featured = true;
  if (min || max) {
    filter.price = {};
    if (min) filter.price.$gte = Number(min);
    if (max) filter.price.$lte = Number(max);
  }
  if (category) {
    const cat = await Category.findOne({ slug: category });
    // Unknown category: return an empty list instead of everything.
    filter.category = cat ? cat._id : new mongoose.Types.ObjectId();
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(SORTS[sort] || SORTS.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ products, total, page, pages: Math.max(Math.ceil(total / limit), 1) });
};

// GET /api/products/:idOrSlug
export const getProduct = async (req, res) => {
  const { idOrSlug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const product = await Product.findOne(query).populate('category', 'name slug');
  if (!product) throw httpError(404, 'Product not found');
  res.json(product);
};

// POST /api/products (admin)
export const createProduct = async (req, res) => {
  const data = pickProductFields(req.body);
  data.slug = await uniqueSlug(Product, data.name);
  const product = await Product.create(data);
  res.status(201).json(product);
};

// PUT /api/products/:id (admin)
export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw httpError(404, 'Product not found');

  const data = pickProductFields(req.body);
  if (data.name && data.name !== product.name) data.slug = await uniqueSlug(Product, data.name, product._id);
  Object.assign(product, data);
  await product.save();
  res.json(product);
};

// DELETE /api/products/:id (admin)
export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw httpError(404, 'Product not found');
  await Review.deleteMany({ product: product._id });
  res.json({ message: 'Product deleted' });
};
