import { Link } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { useSettings } from '../context/contexts.js';
import { onImageError, placeholderImage } from '../utils.js';

export function Stars({ value = 0, size = 14 }) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <FaStar key={n} size={size} className={n <= Math.round(value) ? 'on' : ''} />
      ))}
    </span>
  );
}

export default function ProductCard({ product }) {
  const { money } = useSettings();
  const onSale = product.comparePrice > product.price;
  const percentOff = onSale ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;

  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-card-image">
        <img
          src={product.images?.[0] || placeholderImage(product.name)}
          alt={product.name}
          loading="lazy"
          onError={onImageError(product.name)}
        />
        {onSale && <span className="badge badge-sale">-{percentOff}%</span>}
        {product.stock === 0 && <span className="badge badge-out">Sold out</span>}
      </div>
      <div className="product-card-body">
        <p className="product-card-category">{product.category?.name || product.department}</p>
        <h3>{product.name}</h3>
        <div className="price-row">
          <span className="price">{money(product.price)}</span>
          {onSale && <span className="price-old">{money(product.comparePrice)}</span>}
        </div>
        {product.numReviews > 0 && (
          <div className="rating-row">
            <Stars value={product.rating} />
            <span className="muted">({product.numReviews})</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export function ProductGrid({ products, loading, emptyText = 'No products found.' }) {
  if (loading) {
    return (
      <div className="product-grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="product-card skeleton" />
        ))}
      </div>
    );
  }
  if (!products.length) return <p className="empty">{emptyText}</p>;
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}
