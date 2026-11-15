import User from '../models/User.js';
import { httpError } from '../middleware/error.js';

// GET /api/users (admin)
export const getUsers = async (req, res) => {
  res.json(await User.find().select('-password').sort({ createdAt: -1 }));
};

// PUT /api/users/:id/role (admin)
export const updateUserRole = async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) throw httpError(400, 'Invalid role');
  if (String(req.params.id) === String(req.user._id)) throw httpError(400, 'You cannot change your own role');

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: 'after' }).select('-password');
  if (!user) throw httpError(404, 'User not found');
  res.json(user);
};

// DELETE /api/users/:id (admin)
export const deleteUser = async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw httpError(400, 'You cannot delete your own account');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw httpError(404, 'User not found');
  res.json({ message: 'User deleted' });
};
