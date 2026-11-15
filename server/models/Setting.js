import mongoose from 'mongoose';

// The store keeps a single settings document.
const settingSchema = new mongoose.Schema(
  {
    storeName: { type: String, default: 'ClothGap' },
    currency: { type: String, default: 'Rs' },
    shippingFee: { type: Number, default: 250, min: 0 },
    freeShippingOver: { type: Number, default: 5000, min: 0 },
    supportEmail: { type: String, default: '' },
    announcement: { type: String, default: 'Free delivery on orders over Rs 5,000' },
  },
  { timestamps: true }
);

settingSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) doc = await this.create({});
  return doc;
};

export default mongoose.model('Setting', settingSchema);
