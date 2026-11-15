import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Product from '../models/Product.js';
import { httpError } from '../middleware/error.js';

// Recalculates a product's average rating from its approved reviews.
const refreshRating = async (productId) => {
  const [stats] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)), status: 'approved' } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.updateOne(
    { _id: productId },
    { rating: stats ? Math.round(stats.avg * 10) / 10 : 0, numReviews: stats ? stats.count : 0 }
  );
};

// GET /api/reviews/product/:productId (public, approved only)
export const getProductReviews = async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, status: 'approved' })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

// POST /api/reviews/product/:productId (logged-in customer)
export const createReview = async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw httpError(404, 'Product not found');

  const already = await Review.findOne({ product: product._id, user: req.user._id });
  if (already) throw httpError(400, 'You have already reviewed this product');

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    rating: Number(req.body.rating),
    comment: req.body.comment || '',
  });
  await refreshRating(product._id);
  res.status(201).json(await review.populate('user', 'name'));
};

// GET /api/reviews (admin)
export const getAllReviews = async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

// PUT /api/reviews/:id/status (admin)
export const updateReviewStatus = async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) throw httpError(400, 'Invalid status');
  const review = await Review.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' })
    .populate('user', 'name email')
    .populate('product', 'name');
  if (!review) throw httpError(404, 'Review not found');
  await refreshRating(review.product?._id || review.product);
  res.json(review);
};

// DELETE /api/reviews/:id (admin)
export const deleteReview = async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw httpError(404, 'Review not found');
  await refreshRating(review.product);
  res.json({ message: 'Review deleted' });
};
