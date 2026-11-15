import { useState } from 'react';
import * as api from '../../api.js';
import { PageHeader } from '../../components/AdminUI.jsx';
import { useSettings } from '../../context/contexts.js';

function SettingsForm({ initial, onSaved }) {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
  const [saving, setSaving] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await api.updateSettings({
        ...form,
        shippingFee: Number(form.shippingFee) || 0,
        freeShippingOver: Number(form.freeShippingOver) || 0,
      });
      onSaved(res.data);
      setMessage({ type: 'success', text: 'Settings saved.' });
    } catch (err) {
      setMessage({ type: 'error', text: api.errorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form-grid settings-form" onSubmit={save}>
      {message && <p className={`alert alert-${message.type} wide`}>{message.text}</p>}
      <label>
        Store name
        <input name="storeName" value={form.storeName} onChange={onChange} required />
      </label>
      <label>
        Currency symbol
        <input name="currency" value={form.currency} onChange={onChange} required maxLength="5" />
      </label>
      <label>
        Delivery fee
        <input name="shippingFee" type="number" min="0" value={form.shippingFee} onChange={onChange} />
      </label>
      <label>
        Free delivery over (0 = never free)
        <input name="freeShippingOver" type="number" min="0" value={form.freeShippingOver} onChange={onChange} />
      </label>
      <label className="wide">
        Support email
        <input name="supportEmail" type="email" value={form.supportEmail} onChange={onChange} />
      </label>
      <label className="wide">
        Announcement bar (leave empty to hide)
        <input name="announcement" value={form.announcement} onChange={onChange} />
      </label>
      <div className="modal-actions wide">
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}

export default function Settings() {
  const { settings, setSettings } = useSettings();
  const initial = {
    storeName: settings.storeName,
    currency: settings.currency,
    shippingFee: settings.shippingFee,
    freeShippingOver: settings.freeShippingOver,
    supportEmail: settings.supportEmail || '',
    announcement: settings.announcement || '',
  };

  return (
    <>
      <PageHeader title="Settings" subtitle="Store name, currency and delivery rules. Changes apply to the store straight away." />
      {/* The key reloads the form once the saved settings arrive from the server. */}
      <SettingsForm key={settings._id || 'default'} initial={initial} onSaved={(data) => setSettings((prev) => ({ ...prev, ...data }))} />
    </>
  );
}
