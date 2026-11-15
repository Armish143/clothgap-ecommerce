import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import * as api from '../api.js';
import { ProductGrid } from '../components/ProductCard.jsx';

const DEPARTMENTS = ['Men', 'Women', 'Kids', 'Unisex'];
const SIZES = ['S', 'M', 'L', 'XL', '30', '32', '34', '36'];
const PRICE_RANGES = [
  { label: 'Under 2,000', min: '', max: '2000' },
  { label: '2,000 - 5,000', min: '2000', max: '5000' },
  { label: '5,000 - 10,000', min: '5000', max: '10000' },
  { label: 'Over 10,000', min: '10000', max: '' },
];
const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

// All filters live in the URL (?department=Men&size=M), so a filtered
// page can be bookmarked, shared and survives a refresh.
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query = params.toString();

  useEffect(() => {
    api
      .fetchCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const search = Object.fromEntries(new URLSearchParams(query));
    api
      .fetchProducts({ ...search, limit: 12 })
      .then((res) => {
        if (cancelled) return;
        setData(res.data);
        setError('');
      })
      .catch((err) => !cancelled && setError(api.errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query]);

  const get = (key) => params.get(key) || '';

  // Sets or clears filters and goes back to page 1.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!('page' in changes)) next.delete('page');
    if (next.toString() === params.toString()) return; // nothing changed
    setLoading(true);
    setParams(next);
  };

  const toggle = (key, value) => update({ [key]: get(key) === value ? '' : value });
  const activePrice = PRICE_RANGES.find((r) => r.min === get('min') && r.max === get('max'));
  const hasFilters = ['q', 'category', 'department', 'size', 'min', 'max'].some((k) => get(k));

  const title = get('q')
    ? `Results for "${get('q')}"`
    : categories.find((c) => c.slug === get('category'))?.name || get('department') || 'All products';

  return (
    <div className="container shop">
      <div className="shop-head">
        <div>
          <h1>{title}</h1>
          <p className="muted">{loading ? 'Loading…' : `${data.total} product${data.total === 1 ? '' : 's'}`}</p>
        </div>
        <div className="shop-head-actions">
          <button className="btn btn-ghost filters-toggle" onClick={() => setFiltersOpen((v) => !v)}>
            {filtersOpen ? 'Hide filters' : 'Filters'}
          </button>
          <label className="sort">
            <span className="muted">Sort</span>
            <select value={get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="shop-body">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          {hasFilters && (
            <button
              className="link-btn"
              onClick={() => {
                setLoading(true);
                setParams(get('sort') ? { sort: get('sort') } : {});
              }}
            >
              Clear all filters
            </button>
          )}

          <div className="filter-group">
            <h4>Department</h4>
            {DEPARTMENTS.map((d) => (
              <label key={d} className="check">
                <input type="checkbox" checked={get('department') === d} onChange={() => toggle('department', d)} />
                {d}
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Category</h4>
            {categories.map((c) => (
              <label key={c._id} className="check">
                <input type="checkbox" checked={get('category') === c.slug} onChange={() => toggle('category', c.slug)} />
                {c.name}
              </label>
            ))}
          </div>

          <div className="filter-group">
            <h4>Size</h4>
            <div className="chips">
              {SIZES.map((s) => (
                <button key={s} className={`chip ${get('size') === s ? 'active' : ''}`} onClick={() => toggle('size', s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Price</h4>
            {PRICE_RANGES.map((r) => (
              <label key={r.label} className="check">
                <input
                  type="checkbox"
                  checked={activePrice === r}
                  onChange={() => update(activePrice === r ? { min: '', max: '' } : { min: r.min, max: r.max })}
                />
                {r.label}
              </label>
            ))}
          </div>
        </aside>

        <div className="shop-results">
          {error && <p className="alert alert-error">{error}</p>}
          <ProductGrid products={data.products} loading={loading} emptyText="No products match these filters." />

          {data.pages > 1 && (
            <div className="pagination">
              {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={n === data.page ? 'active' : ''}
                  onClick={() => {
                    update({ page: n === 1 ? '' : String(n) });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
