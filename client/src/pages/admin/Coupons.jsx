import { useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import * as api from '../../api.js';
import { DataTable, Modal, PageHeader } from '../../components/AdminUI.jsx';
import { useSettings } from '../../context/contexts.js';
import useList from '../../hooks/useList.js';
import { formatDate } from '../../utils.js';

const EMPTY = { code: '', type: 'percent', value: '', minOrder: '', expiresAt: '', active: true };

const toForm = (c) => ({
  code: c.code,
  type: c.type,
  value: c.value,
  minOrder: c.minOrder || '',
  expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '',
  active: c.active,
});

export default function Coupons() {
  const { money } = useSettings();
  const { rows, loading, error, setError, reload } = useList(api.fetchCoupons);
  const [editing, setEditing] = useState(null); // null = closed, 'new' = add, coupon = edit
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const open = (coupon) => {
    setEditing(coupon || 'new');
    setForm(coupon ? toForm(coupon) : EMPTY);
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
    const payload = { ...form, value: Number(form.value), minOrder: Number(form.minOrder) || 0 };
    try {
      if (editing === 'new') await api.createCoupon(payload);
      else await api.updateCoupon(editing._id, payload);
      setEditing(null);
      await reload();
    } catch (err) {
      setFormError(api.errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (coupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;
    try {
      await api.deleteCoupon(coupon._id);
      await reload();
    } catch (err) {
      setError(api.errorMessage(err));
    }
  };

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();

  return (
    <>
      <PageHeader title="Coupons" subtitle="Discount codes customers can enter at checkout.">
        <button className="btn btn-primary" onClick={() => open(null)}>
          <FiPlus /> Add coupon
        </button>
      </PageHeader>

      <DataTable
        loading={loading}
        error={error}
        empty={rows.length === 0}
        columns={['Code', 'Discount', 'Min order', 'Expires', 'Used', 'Status', '']}
      >
        {rows.map((c) => (
          <tr key={c._id}>
            <td>
              <strong>{c.code}</strong>
            </td>
            <td>{c.type === 'percent' ? `${c.value}%` : money(c.value)}</td>
            <td>{c.minOrder ? money(c.minOrder) : '—'}</td>
            <td>{c.expiresAt ? formatDate(c.expiresAt) : 'Never'}</td>
            <td>{c.usedCount}</td>
            <td>
              <span className={`status ${c.active && !isExpired(c) ? 'status-delivered' : 'status-cancelled'}`}>
                {isExpired(c) ? 'Expired' : c.active ? 'Active' : 'Off'}
              </span>
            </td>
            <td className="right nowrap">
              <button className="icon-btn" onClick={() => open(c)} aria-label={`Edit ${c.code}`}>
                <FiEdit2 />
              </button>
              <button className="icon-btn danger" onClick={() => remove(c)} aria-label={`Delete ${c.code}`}>
                <FiTrash2 />
              </button>
            </td>
          </tr>
        ))}
      </DataTable>

      {editing && (
        <Modal title={editing === 'new' ? 'Add coupon' : 'Edit coupon'} onClose={() => setEditing(null)}>
          <form className="form-grid" onSubmit={save}>
            {formError && <p className="alert alert-error wide">{formError}</p>}
            <label className="wide">
              Code *
              <input
                name="code"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                required
                placeholder="SUMMER15"
              />
            </label>
            <label>
              Type
              <select name="type" value={form.type} onChange={onChange}>
                <option value="percent">Percent off</option>
                <option value="fixed">Fixed amount off</option>
              </select>
            </label>
            <label>
              Value *
              <input
                name="value"
                type="number"
                min="0"
                max={form.type === 'percent' ? 100 : undefined}
                value={form.value}
                onChange={onChange}
                required
              />
            </label>
            <label>
              Minimum order
              <input name="minOrder" type="number" min="0" value={form.minOrder} onChange={onChange} />
            </label>
            <label>
              Expiry date
              <input name="expiresAt" type="date" value={form.expiresAt} onChange={onChange} />
            </label>
            <label className="check wide">
              <input name="active" type="checkbox" checked={form.active} onChange={onChange} />
              Active
            </label>
            <div className="modal-actions wide">
              <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save coupon'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
