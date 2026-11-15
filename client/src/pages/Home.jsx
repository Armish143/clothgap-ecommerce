import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiRefreshCw, FiCreditCard } from 'react-icons/fi';
import * as api from '../api.js';
import { ProductGrid } from '../components/ProductCard.jsx';
import { useSettings } from '../context/contexts.js';
import { onImageError, placeholderImage } from '../utils.js';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80';

export default function Home() {
  const { settings, money } = useSettings();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.fetchCategories(),
      api.fetchProducts({ featured: true, limit: 8 }),
      api.fetchProducts({ sort: 'newest', limit: 8 }),
    ])
      .then(([cats, feat, newest]) => {
        setCategories(cats.data);
        setFeatured(feat.data.products);
        setLatest(newest.data.products);
      })
      .catch((err) => setError(api.errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <p className="eyebrow">New season</p>
            <h1>Clothes you will reach for every day.</h1>
            <p className="lead">
              Easy fits, honest fabrics and fair prices. Tees, denim, hoodies and more for the whole family.
            </p>
            <div className="hero-actions">
              <Link to="/shop" className="btn btn-primary">
                Shop the collection
              </Link>
              <Link to="/shop?sort=price-asc" className="btn btn-ghost">
                Best prices
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <img src={HERO_IMAGE} alt="Shopper carrying bags" onError={onImageError('ClothGap')} />
          </div>
        </div>
      </section>

      <section className="perks">
        <div className="container perks-grid">
          <div>
            <FiTruck />
            <div>
              <strong>Free delivery</strong>
              <span>On orders over {money(settings.freeShippingOver)}</span>
            </div>
          </div>
          <div>
            <FiCreditCard />
            <div>
              <strong>Cash on delivery</strong>
              <span>Pay when your order arrives</span>
            </div>
          </div>
          <div>
            <FiRefreshCw />
            <div>
              <strong>Easy exchange</strong>
              <span>Wrong size? Swap it within 7 days</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {error && <p className="alert alert-error">{error}</p>}

        {categories.length > 0 && (
          <section className="section">
            <div className="section-head">
              <h2>Shop by category</h2>
              <Link to="/shop">View all</Link>
            </div>
            <div className="category-grid">
              {categories.map((cat) => (
                <Link key={cat._id} to={`/shop?category=${cat.slug}`} className="category-tile">
                  <img
                    src={cat.image || placeholderImage(cat.name)}
                    alt={cat.name}
                    loading="lazy"
                    onError={onImageError(cat.name)}
                  />
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="section">
          <div className="section-head">
            <h2>Featured</h2>
            <Link to="/shop">View all</Link>
          </div>
          <ProductGrid products={featured} loading={loading} emptyText="No featured products yet." />
        </section>

        <section className="promo">
          <div>
            <p className="eyebrow">First order?</p>
            <h2>Take 10% off with code WELCOME10</h2>
            <p>Enter the code at checkout. One of the demo coupons from the admin panel.</p>
          </div>
          <Link to="/shop" className="btn btn-light">
            Start shopping
          </Link>
        </section>

        <section className="section">
          <div className="section-head">
            <h2>New arrivals</h2>
            <Link to="/shop?sort=newest">View all</Link>
          </div>
          <ProductGrid products={latest} loading={loading} />
        </section>
      </div>
    </>
  );
}
