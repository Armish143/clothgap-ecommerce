import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError } from './error.js';

// Requires a valid "Authorization: Bearer <token>" header and loads the user.
export const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw httpError(401, 'Please log in first');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, 'Session expired, please log in again');
  }

  const user = await User.findById(payload.id).select('-password');
  if (!user) throw httpError(401, 'Account no longer exists');

  req.user = user;
  next();
};

// Use after protect. The role is read from the database, not from the token.
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') throw httpError(403, 'Admin access only');
  next();
};
