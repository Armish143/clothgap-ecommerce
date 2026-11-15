// A plain placeholder shown when a product has no image or the image fails to load.
export const placeholderImage = (label = 'ClothGap') => {
  const text = String(label).slice(0, 22).replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><rect width="600" height="800" fill="#ece5d8"/><path d="M230 300l70-40 70 40 40 60-40 24v156H230V384l-40-24z" fill="#d9cfbd"/><text x="300" y="640" font-family="Georgia, serif" font-size="30" fill="#8a8073" text-anchor="middle">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Use as: <img src={...} onError={onImageError(name)} />
export const onImageError = (label) => (event) => {
  const fallback = placeholderImage(label);
  if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback;
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const shortId = (id) => `#${String(id).slice(-6).toUpperCase()}`;
