import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, Modal, PageHeader } from '../../components/AdminUI.jsx';
import { useSettings } from '../../context/contexts.js';
import useList from '../../hooks/useList.js';
import { onImageError, placeholderImage } from '../../utils.js';

const loadProducts = () => api.fetchProducts({ limit: 100, sort: 'newest' }).then((res) => ({ data: res.data.products }));

const DEPARTMENTS = ['Men', 'Women', 'Kids', 'Unisex'];
const EMPTY = {
  name: '', description: '', price: '', comparePrice: '', stock: '', category: '', department: 'Unisex',
  sizes: '', colors: '', images: '', featured: false,
};

// Lists are edited as comma-separated text and images as one URL per line.
const toForm = (p) => ({
  name: p.name,
  description: p.description || '',
  price: p.price,
  comparePrice: p.comparePrice || '',
  stock: p.stock,
  category: p.category?._id || '',
  department: p.department,
  sizes: (p.sizes || []).join(', '),
  colors: (p.colors || []).join(', '),
  images: (p.images || []).join('\n'),
  featured: Boolean(p.featured),
});

const splitList = (text, separator) => String(text).split(separator).map((s) => s.trim()).filter(Boolean);

const toPayload = (form) => ({
  ...form,
  price: Number(form.price),
  comparePrice: Number(form.comparePrice) || 0,
  stock: Number(form.stock),
  sizes: splitList(form.sizes, ','),
  colors: splitList(form.colors, ','),
  images: splitList(form.images, '\n'),
});

export default function Products() {
  const { money } = useSettings();
  const { rows, loading, error, setError, reload } = useList(loadProducts);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, 'new' = add, product = edit
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .fetchCategories()
      .then((res) => setCategories(res.data))
      .catch(() => {});
  }, []);

  const open = (product) => {
    setEditing(product || 'new');
    setForm(product ? toForm(product) : EMPTY);
    setFormError('');
  };

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing === 'new') await api.createProduct(toPayload(form));
      else await api.updateProduct(editing._id, toPayload(form));
      setEditing(null);
      await reload();
    } catch (err) {
      setFormError(api.errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.deleteProduct(product._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Products" subtitle={`${rows.length} product${rows.length === 1 ? '' : 's'}`}>
        <button className="btn btn-primary" onClick={() => open(null)}>
          <FiPlus /> Add product
        </button>
      </PageHeader>

      <DataTable
        loading={loading}
        error={error}
        empty={rows.length === 0}
        columns={['Product', 'Category', 'Price', 'Stock', 'Featured', '']}
      >
        {rows.map((p) => (
          <tr key={p._id}>
            <td>
              <div className="cell-product">
                <img src={p.images?.[0] || placeholderImage(p.name)} alt="" onError={onImageError(p.name)} />
                <div>
                  <strong>{p.name}</strong>
                  <span className="muted small">{p.department}</span>
                </div>
              </div>
            </td>
            <td>{p.category?.name || '—'}</td>
            <td>{money(p.price)}</td>
            <td>
              <span className={`status ${p.stock === 0 ? 'status-cancelled' : p.stock <= 5 ? 'status-pending' : 'status-delivered'}`}>
                {p.stock}
              </span>
            </td>
            <td>{p.featured ? 'Yes' : '—'}</td>
            <td className="right nowrap">
              <button className="icon-btn" onClick={() => open(p)} aria-label={`Edit ${p.name}`}>
                <FiEdit2 />
              </button>
              <button className="icon-btn danger" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>

      {editing && (
        <Modal title={editing === 'new' ? 'Add product' : 'Edit product'} onClose={() => setEditing(null)}>
          <form className="form-grid" onSubmit={save}>
            {formError && <p className="alert alert-error wide">{formError}</p>}
            <label className="wide">
              Name *
              <input name="name" value={form.name} onChange={onChange} required />
            </label>
            <label className="wide">
              Description
              <textarea name="description" rows="3" value={form.description} onChange={onChange} />
            </label>
            <label>
              Price *
              <input name="price" type="number" min="0" value={form.price} onChange={onChange} required />
            </label>
            <label>
              Old price (for sale badge)
              <input name="comparePrice" type="number" min="0" value={form.comparePrice} onChange={onChange} />
            </label>
            <label>
              Stock *
              <input name="stock" type="number" min="0" value={form.stock} onChange={onChange} required />
            </label>
            <label>
              Department
              <select name="department" value={form.department} onChange={onChange}>
                {DEPARTMENTS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select name="category" value={form.category} onChange={onChange}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sizes (comma separated)
              <input name="sizes" value={form.sizes} onChange={onChange} placeholder="S, M, L, XL" />
            </label>
            <label className="wide">
              Colours (comma separated)
              <input name="colors" value={form.colors} onChange={onChange} placeholder="Black, White" />
            </label>
            <label className="wide">
              Image URLs (one per line)
              <textarea name="images" rows="3" value={form.images} onChange={onChange} placeholder="https://…" />
            </label>
            <label className="check wide">
              <input name="featured" type="checkbox" checked={form.featured} onChange={onChange} />
              Show on the home page as featured
            </label>
            <div className="modal-actions wide">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save product'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
