// Fills the database with an admin account, categories, demo products and coupons.
//   npm run seed         -> adds demo data only if there are no products yet
//   npm run seed:fresh   -> deletes products, categories, coupons, reviews and orders first
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';
import Coupon from './models/Coupon.js';
import Review from './models/Review.js';
import Order from './models/Order.js';
import Setting from './models/Setting.js';
import { slugify } from './utils/helpers.js';

dotenv.config();

// Free stock photos from Unsplash. Replace them from the admin panel any time.
const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const categories = [
  { name: 'T-Shirts', image: img('1521572163474-6864f9cf17ab') },
  { name: 'Shirts', image: img('1596755094514-f87e34085b2c') },
  { name: 'Jeans', image: img('1542272604-787c3835535d') },
  { name: 'Pants', image: img('1473966968600-fa801b869a1a') },
  { name: 'Hoodies', image: img('1556821840-3a63f95609a7') },
  { name: 'Jackets', image: img('1551028719-00167b16eac5') },
  { name: 'Dresses', image: img('1572804013309-59a88b7e92f1') },
  { name: 'Kids', image: img('1503944583220-79d8926ad5e2') },
];

const ADULT = ['S', 'M', 'L', 'XL'];
const WAIST = ['30', '32', '34', '36'];
const KIDS = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

// [name, category, department, price, comparePrice, stock, sizes, colors, featured, photo id, description]
const products = [
  ['Essential Cotton Tee', 'T-Shirts', 'Men', 1490, 1990, 40, ADULT, ['White'], true, '1521572163474-6864f9cf17ab', 'Soft 100% cotton crew-neck tee with a regular fit. An everyday basic that goes with everything.'],
  ['Midnight Black Tee', 'T-Shirts', 'Men', 1590, 0, 35, ADULT, ['Black'], false, '1583743814966-8936f5b7be1a', 'Heavyweight black tee with a slightly boxy cut and ribbed collar.'],
  ['Relaxed Graphic Tee', 'T-Shirts', 'Unisex', 1890, 2490, 22, ADULT, ['Grey'], false, '1576566588028-4147f3842f27', 'Relaxed-fit tee with a minimal chest print. Pre-washed so it will not shrink.'],
  ['Everyday V-Neck Tee', 'T-Shirts', 'Women', 1390, 0, 30, ADULT, ['Beige'], false, '1503342217505-b0a15ec3261c', 'Lightweight v-neck tee in a soft cotton blend with a flattering drape.'],
  ['Oxford Button-Down Shirt', 'Shirts', 'Men', 3290, 3990, 18, ADULT, ['Blue'], true, '1596755094514-f87e34085b2c', 'Classic oxford shirt with a button-down collar. Smart enough for work, easy enough for weekends.'],
  ['Linen Summer Shirt', 'Shirts', 'Men', 3490, 0, 15, ADULT, ['White'], false, '1602810318383-e386cc2a3ccf', 'Breathable linen-blend shirt made for hot days. Relaxed fit with a curved hem.'],
  ['Checked Flannel Shirt', 'Shirts', 'Unisex', 2990, 3590, 20, ADULT, ['Red'], false, '1620799140408-edc6dcb6d633', 'Brushed flannel shirt in a classic check. Warm, soft and great as a light layer.'],
  ['Slim Fit Indigo Jeans', 'Jeans', 'Men', 4490, 5490, 25, WAIST, ['Indigo'], true, '1542272604-787c3835535d', 'Slim-fit stretch denim in a deep indigo wash. Five pockets and a mid rise.'],
  ['Straight Leg Blue Jeans', 'Jeans', 'Men', 3990, 0, 28, WAIST, ['Blue'], false, '1541099649105-f69ad21f3246', 'Straight-leg jeans in a faded blue wash. Sturdy denim that softens with every wear.'],
  ['High-Rise Mom Jeans', 'Jeans', 'Women', 4290, 4990, 16, ADULT, ['Light Blue'], false, '1475178626620-a4d074967452', 'High-rise jeans with a relaxed leg and a tapered ankle in a light vintage wash.'],
  ['Classic Chino Pants', 'Pants', 'Men', 3490, 0, 24, WAIST, ['Khaki'], false, '1473966968600-fa801b869a1a', 'Cotton-twill chinos with a tapered leg. Dress them up or down.'],
  ['Relaxed Cargo Pants', 'Pants', 'Unisex', 3990, 4590, 14, ADULT, ['Olive'], false, '1624378439575-d8705ad7ae80', 'Loose cargo pants with roomy side pockets and an adjustable waist.'],
  ['Heavyweight Pullover Hoodie', 'Hoodies', 'Unisex', 4990, 5990, 30, ADULT, ['Grey'], true, '1556821840-3a63f95609a7', 'Thick brushed-fleece hoodie with a kangaroo pocket and a lined hood.'],
  ['Zip-Up Fleece Hoodie', 'Hoodies', 'Men', 5290, 0, 12, ADULT, ['Black'], false, '1578587018452-892bacefd3f2', 'Full-zip hoodie in soft fleece with ribbed cuffs and hem.'],
  ['Oversized Cream Hoodie', 'Hoodies', 'Women', 4790, 5490, 4, ADULT, ['Cream'], false, '1620799139834-6b8f844fbe61', 'Oversized hoodie with dropped shoulders in a warm cream shade.'],
  ['Leather Biker Jacket', 'Jackets', 'Men', 12990, 15990, 6, ADULT, ['Black'], true, '1551028719-00167b16eac5', 'Biker jacket in soft faux leather with an asymmetric zip and quilted shoulders.'],
  ['Denim Trucker Jacket', 'Jackets', 'Unisex', 6490, 0, 10, ADULT, ['Blue'], false, '1591047139829-d91aecb6caea', 'Classic trucker jacket in mid-wash denim with chest pockets and metal buttons.'],
  ['Quilted Puffer Jacket', 'Jackets', 'Women', 8990, 10990, 8, ADULT, ['Mustard'], false, '1551488831-00ddcb6c6bd3', 'Lightweight puffer with a high collar. Warm without the bulk.'],
  ['Wool Blend Long Coat', 'Jackets', 'Women', 11490, 0, 5, ADULT, ['Camel'], false, '1539533018447-63fcce2678e3', 'Long tailored coat in a soft wool blend with notch lapels.'],
  ['Floral Summer Dress', 'Dresses', 'Women', 4990, 5990, 14, ADULT, ['Floral'], true, '1572804013309-59a88b7e92f1', 'Flowy midi dress in a floral print with a tie waist and short sleeves.'],
  ['Red Wrap Dress', 'Dresses', 'Women', 5490, 0, 9, ADULT, ['Red'], false, '1595777457583-95e059d581b8', 'Wrap dress with a v-neck and a soft drape that moves with you.'],
  ['Casual Shirt Dress', 'Dresses', 'Women', 4490, 4990, 11, ADULT, ['White'], false, '1515886657613-9f3515b0c78f', 'Easy shirt dress with a relaxed fit and a removable belt.'],
  ['Kids Striped Tee', 'Kids', 'Kids', 990, 1290, 30, KIDS, ['Navy'], false, '1503944583220-79d8926ad5e2', 'Soft striped tee for little ones. Easy on, easy off.'],
  ['Kids Cozy Hoodie', 'Kids', 'Kids', 2290, 0, 18, KIDS, ['Yellow'], true, '1622290291468-a28f7a7dc6a8', 'Warm fleece hoodie for kids with a front pocket.'],
];

const coupons = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0 },
  { code: 'SAVE500', type: 'fixed', value: 500, minOrder: 5000 },
];

const run = async () => {
  if (!process.env.MONGO_URL) throw new Error('MONGO_URL is missing in .env');
  await mongoose.connect(process.env.MONGO_URL);
  console.log('MongoDB connected');

  // 1. Admin account
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    const email = ADMIN_EMAIL.toLowerCase().trim();
    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = 'admin';
      await existing.save();
      console.log(`Admin already exists: ${email}`);
    } else {
      await User.create({
        name: ADMIN_NAME || 'Admin',
        email,
        password: await bcrypt.hash(ADMIN_PASSWORD, 10),
        role: 'admin',
      });
      console.log(`Admin created: ${email}`);
    }
  } else {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set in .env - no admin created');
  }

  // 2. Store settings
  await Setting.getSingleton();

  // 3. Demo catalogue
  if (process.argv.includes('--fresh')) {
    await Promise.all([Product.deleteMany(), Category.deleteMany(), Coupon.deleteMany(), Review.deleteMany(), Order.deleteMany()]);
    console.log('Old products, categories, coupons, reviews and orders deleted');
  }

  if ((await Product.countDocuments()) > 0) {
    console.log('Products already exist - demo data not added (use "npm run seed:fresh" to reset)');
  } else {
    const categoryIds = {};
    for (const cat of categories) {
      const doc = await Category.findOneAndUpdate(
        { slug: slugify(cat.name) },
        { ...cat, slug: slugify(cat.name) },
        { upsert: true, returnDocument: 'after' }
      );
      categoryIds[cat.name] = doc._id;
    }

    await Product.insertMany(
      products.map(([name, category, department, price, comparePrice, stock, sizes, colors, featured, photo, description]) => ({
        name,
        slug: slugify(name),
        description,
        price,
        comparePrice,
        category: categoryIds[category],
        department,
        sizes,
        colors,
        stock,
        images: [img(photo)],
        featured,
      }))
    );

    for (const coupon of coupons) {
      await Coupon.updateOne({ code: coupon.code }, coupon, { upsert: true });
    }
    console.log(`Added ${categories.length} categories, ${products.length} products and ${coupons.length} coupons`);
  }

  await mongoose.disconnect();
  console.log('Done');
};

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
