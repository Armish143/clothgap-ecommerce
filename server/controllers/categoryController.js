import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { httpError } from '../middleware/error.js';
import { uniqueSlug } from '../utils/helpers.js';

// GET /api/categories
export const getCategories = async (req, res) => {
  res.json(await Category.find().sort({ name: 1 }));
};

// POST /api/categories (admin)
export const createCategory = async (req, res) => {
  const { name, image = '' } = req.body;
  if (!name) throw httpError(400, 'Category name is required');
  const category = await Category.create({ name, image, slug: await uniqueSlug(Category, name) });
  res.status(201).json(category);
};

// PUT /api/categories/:id (admin)
export const updateCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw httpError(404, 'Category not found');

  const { name, image } = req.body;
  if (name && name !== category.name) {
    category.name = name;
    category.slug = await uniqueSlug(Category, name, category._id);
  }
  if (image !== undefined) category.image = image;
  await category.save();
  res.json(category);
};

// DELETE /api/categories/:id (admin)
export const deleteCategory = async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) throw httpError(400, `Cannot delete: ${inUse} product(s) use this category`);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw httpError(404, 'Category not found');
  res.json({ message: 'Category deleted' });
};
