import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError } from '../middleware/error.js';

const signToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

// POST /api/auth/register
export const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (String(password).length < 8) throw httpError(400, 'Password must be at least 8 characters');

  const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (exists) throw httpError(400, 'An account with this email already exists');

  // New accounts are always customers. Admins are created by the seed script
  // or promoted by another admin.
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: 'user',
  });

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!ok) throw httpError(401, 'Invalid email or password');

  res.json({ token: signToken(user), user: publicUser(user) });
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};
