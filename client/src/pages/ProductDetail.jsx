import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as api from '../api.js';
import { Stars } from '../components/ProductCard.jsx';
import { useAuth, useCart, useSettings } from '../context/contexts.js';
import { formatDate, onImageError, placeholderImage } from '../utils.js';

function Reviews({ product, onChange }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .fetchProductReviews(product._id)
      .then((res) => setReviews(res.data))
      .catch(() => {});
  }, [product._id]);

  const alreadyReviewed = user && reviews.some((r) => r.user?._id === user.id);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await api.createReview(product._id, form);
      setReviews((prev) => [res.data, ...prev]);
      setForm({ rating: 5, comment: '' });
      onChange();
    } catch (err) {
      setError(api.errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="reviews">
      <h2>Reviews ({reviews.length})</h2>

      {reviews.length === 0 && <p className="muted">No reviews yet. Be the first to review this product.</p>}
      {reviews.map((r) => (
        <article key={r._id} className="review">
          <div className="review-head">
            <strong>{r.user?.name || 'Customer'}</strong>
            <Stars value={r.rating} />
            <span className="muted">{formatDate(r.createdAt)}</span>
          </div>
          {r.comment && <p>{r.comment}</p>}
        </article>
      ))}

      {!user && (
        <p className="muted">
          <Link to="/login" state={{ from: `/product/${product.slug}` }}>
            Log in
          </Link>{' '}
          to write a review.
        </p>
      )}

      {user && !alreadyReviewed && (
        <form className="review-form" onSubmit={submit}>
          <h3>Write a review</h3>
          {error && <p className="alert alert-error">{error}</p>}
          <label>
            Rating
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} star{n === 1 ? '' : 's'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea
              rows="3"
              maxLength="1000"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
              placeholder="How was the fit and quality?"
            />
          </label>
          <button className="btn btn-primary" disabled={saving}>
            {saving ? 'Sending…' : 'Submit review'}
          </button>
        </form>
      )}
    </section>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { money } = useSettings();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);

  const load = (target) =>
    api
      .fetchProduct(target)
      .then((res) => {
        setProduct(res.data);
        setError('');
      })
      .catch((err) => setError(api.errorMessage(err)));

  useEffect(() => {
    load(slug).then(() => {
      setSize('');
      setQuantity(1);
      setActiveImage(0);
      setAdded(false);
    });
  }, [slug]);

  if (error) {
    return (
      <div className="container narrow">
        <p className="alert alert-error">{error}</p>
        <Link to="/shop" className="btn btn-ghost">
          Back to shop
        </Link>
      </div>
    );
  }
  // Also true for a moment when moving from one product to another.
  if (!product || product.slug !== slug) return <div className="page-loading">Loading…</div>;

  const images = product.images?.length ? product.images : [placeholderImage(product.name)];
  const onSale = product.comparePrice > product.price;
  const needsSize = product.sizes?.length > 0;
  const soldOut = product.stock === 0;

  const addToCart = () => {
    addItem(product, size, quantity);
    setAdded(true);
  };

  return (
    <div className="container product-page">
      <nav className="breadcrumb muted">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link>
        {product.category && (
          <>
            {' '}
            / <Link to={`/shop?category=${product.category.slug}`}>{product.category.name}</Link>
          </>
        )}
      </nav>

      <div className="product-layout">
        <div className="gallery">
          <div className="gallery-main">
            <img src={images[activeImage] || images[0]} alt={product.name} onError={onImageError(product.name)} />
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((src, i) => (
                <button key={src} className={i === activeImage ? 'active' : ''} onClick={() => setActiveImage(i)}>
                  <img src={src} alt="" onError={onImageError(product.name)} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <p className="eyebrow">{product.department}</p>
          <h1>{product.name}</h1>

          {product.numReviews > 0 && (
            <div className="rating-row">
              <Stars value={product.rating} size={16} />
              <span className="muted">
                {product.rating} ({product.numReviews} review{product.numReviews === 1 ? '' : 's'})
              </span>
            </div>
          )}

          <div className="price-row price-row-large">
            <span className="price">{money(product.price)}</span>
            {onSale && <span className="price-old">{money(product.comparePrice)}</span>}
          </div>

          <p className="description">{product.description}</p>

          {product.colors?.length > 0 && (
            <p className="muted">
              Colour: <strong>{product.colors.join(', ')}</strong>
            </p>
          )}

          {needsSize && (
            <div className="option">
              <h4>Size</h4>
              <div className="chips">
                {product.sizes.map((s) => (
                  <button key={s} className={`chip ${size === s ? 'active' : ''}`} onClick={() => setSize(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="option">
            <h4>Quantity</h4>
            <div className="qty">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                −
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity">
                +
              </button>
            </div>
          </div>

          <p className={`stock ${soldOut ? 'out' : product.stock <= 5 ? 'low' : ''}`}>
            {soldOut ? 'Sold out' : product.stock <= 5 ? `Only ${product.stock} left` : 'In stock'}
          </p>

          <button className="btn btn-primary btn-wide" disabled={soldOut || (needsSize && !size)} onClick={addToCart}>
            {soldOut ? 'Sold out' : needsSize && !size ? 'Select a size' : 'Add to cart'}
          </button>

          {added && (
            <p className="alert alert-success">
              Added to cart. <Link to="/cart">View cart</Link>
            </p>
          )}
        </div>
      </div>

      <Reviews key={product._id} product={product} onChange={() => load(slug)} />
    </div>
  );
}
