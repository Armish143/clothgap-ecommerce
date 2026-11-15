import { useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, Modal, PageHeader } from '../../components/AdminUI.jsx';
import useList from '../../hooks/useList.js';
import { onImageError, placeholderImage } from '../../utils.js';

export default function Categories() {
  const { rows, loading, error, setError, reload } = useList(api.fetchCategories);
  const [editing, setEditing] = useState(null); // null = closed, 'new' = add, category = edit
  const [form, setForm] = useState({ name: '', image: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const open = (category) => {
    setEditing(category || 'new');
    setForm(category ? { name: category.name, image: category.image || '' } : { name: '', image: '' });
    setFormError('');
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing === 'new') await api.createCategory(form);
      else await api.updateCategory(editing._id, form);
      setEditing(null);
      await reload();
    } catch (err) {
      setFormError(api.errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await api.deleteCategory(category._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader title="Categories" subtitle="Groups shown on the home page and in the shop filters.">
        <button className="btn btn-primary" onClick={() => open(null)}>
          <FiPlus /> Add category
        </button>
      </PageHeader>

      <DataTable loading={loading} error={error} empty={rows.length === 0} columns={['Category', 'Link', '']}>
        {rows.map((c) => (
          <tr key={c._id}>
            <td>
              <div className="cell-product">
                <img src={c.image || placeholderImage(c.name)} alt="" onError={onImageError(c.name)} />
                <strong>{c.name}</strong>
              </div>
            </td>
            <td className="muted">/shop?category={c.slug}</td>
            <td className="right nowrap">
              <button className="icon-btn" onClick={() => open(c)} aria-label={`Edit ${c.name}`}>
                <FiEdit2 />
              </button>
              <button className="icon-btn danger" onClick={() => remove(c)} aria-label={`Delete ${c.name}`}>
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>

      {editing && (
        <Modal title={editing === 'new' ? 'Add category' : 'Edit category'} onClose={() => setEditing(null)}>
          <form className="form-grid" onSubmit={save}>
            {formError && <p className="alert alert-error wide">{formError}</p>}
            <label className="wide">
              Name *
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="wide">
              Image URL
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://…" />
            </label>
            <div className="modal-actions wide">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save category'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
