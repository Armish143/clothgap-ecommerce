import Setting from '../models/Setting.js';

// GET /api/settings (public: the store needs the name, currency and shipping rules)
export const getSettings = async (req, res) => {
  res.json(await Setting.getSingleton());
};

// PUT /api/settings (admin)
export const updateSettings = async (req, res) => {
  const settings = await Setting.getSingleton();
  for (const key of ['storeName', 'currency', 'shippingFee', 'freeShippingOver', 'supportEmail', 'announcement']) {
    if (req.body[key] !== undefined) settings[key] = req.body[key];
  }
  await settings.save();
  res.json(settings);
};
