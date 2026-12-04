import { useEffect, useState } from 'react';
import { FiSave } from 'react-icons/fi';
import { api } from '../services/api';
import { useStorefront } from '../context/StorefrontContext';

export default function AdminSettingsPage() {
  const { refreshStorefront } = useStorefront();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .adminContent()
      .then((res) => setSettings(res.settings))
      .catch((err) => setFeedback({ type: 'error', text: err.message }));
  }, []);

  if (!settings) return <div className="spinner-center">Loading business settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });

    const rawWa = String(settings.whatsapp_number || '').trim();
    let normalizedWa = '';
    if (rawWa) {
      normalizedWa = rawWa.replace(/\D/g, '');
      if (!/^[1-9]\d{10,14}$/.test(normalizedWa)) {
        setFeedback({
          type: 'error',
          text: 'Please enter a valid WhatsApp business number with country code (11 to 15 digits, e.g. 919876543210 or +91 98765 43210).',
        });
        return;
      }
    }

    setSaving(true);
    try {
      const res = await api.adminUpdateSettings({
        ...settings,
        whatsapp_number: normalizedWa,
      });
      setSettings(res.settings);
      await refreshStorefront();
      setFeedback({ type: 'success', text: 'Business settings saved & published!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Business Settings</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Configure delivery charges, minimum order amount, store open/paused status, WhatsApp ordering number, and contact info.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <form className="card" style={{ padding: '1.75rem' }} onSubmit={handleSave}>
        <h2>Order & Delivery Configuration</h2>
        <div className="grid-3">
          <div className="form-group">
            <label className="form-label">Delivery Charge (₹)</label>
            <input
              type="number"
              className="form-control"
              min="0"
              value={settings.delivery_charge ?? 60}
              onChange={(e) => setSettings({ ...settings, delivery_charge: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Free Delivery Above (₹)</label>
            <input
              type="number"
              className="form-control"
              min="0"
              value={settings.free_delivery_threshold ?? 999}
              onChange={(e) => setSettings({ ...settings, free_delivery_threshold: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Minimum Order Amount (₹)</label>
            <input
              type="number"
              className="form-control"
              min="0"
              value={settings.min_order_amount ?? 250}
              onChange={(e) => setSettings({ ...settings, min_order_amount: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Serviceable Delivery PIN Codes (comma-separated, leave blank for all PIN codes)
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. 520001, 520002, 500001"
            value={settings.allowed_pin_codes || ''}
            onChange={(e) => setSettings({ ...settings, allowed_pin_codes: e.target.value })}
          />
        </div>

        <div className="grid-2" style={{ marginTop: '0.5rem' }}>
          <div className="form-group">
            <label className="form-label">Store Availability</label>
            <select
              className="form-control"
              value={settings.store_is_open ? '1' : '0'}
              onChange={(e) =>
                setSettings({ ...settings, store_is_open: e.target.value === '1' ? 1 : 0 })
              }
            >
              <option value="1">Open — Accepting Orders</option>
              <option value="0">Paused — Temporarily Closed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Paused Notice Message</label>
            <input
              type="text"
              className="form-control"
              value={settings.store_closed_message || ''}
              onChange={(e) => setSettings({ ...settings, store_closed_message: e.target.value })}
            />
          </div>
        </div>

        <h2 style={{ marginTop: '1.5rem' }}>Contact & WhatsApp Integration</h2>
        <div className="grid-3">
          <div className="form-group">
            <label className="form-label">Contact Phone Number</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. +91 98XXXXXXXX"
              value={settings.contact_phone || ''}
              onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp Number (with country code)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 919876543210"
              value={settings.whatsapp_number || ''}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
            />
            <small className="muted-text" style={{ display: 'block', marginTop: '0.3rem' }}>
              {String(settings.whatsapp_number || '').replace(/\D/g, '').length >= 11
                ? `Active Click-to-Chat: https://wa.me/${String(settings.whatsapp_number).replace(/\D/g, '')}`
                : 'Include country code without leading 0 (e.g. 91 followed by 10-digit mobile number).'}
            </small>
          </div>
          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input
              type="email"
              className="form-control"
              value={settings.contact_email || ''}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Business Address</label>
            <input
              type="text"
              className="form-control"
              value={settings.business_address || ''}
              onChange={(e) => setSettings({ ...settings, business_address: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Business Hours</label>
            <input
              type="text"
              className="form-control"
              value={settings.business_hours || ''}
              onChange={(e) => setSettings({ ...settings, business_hours: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-3">
          <div className="form-group">
            <label className="form-label">Instagram URL</label>
            <input
              type="url"
              className="form-control"
              value={settings.instagram_url || ''}
              onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Facebook URL</label>
            <input
              type="url"
              className="form-control"
              value={settings.facebook_url || ''}
              onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">YouTube URL</label>
            <input
              type="url"
              className="form-control"
              value={settings.youtube_url || ''}
              onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
          <FiSave /> {saving ? 'Saving Settings...' : 'Save Business Settings'}
        </button>
      </form>
    </div>
  );
}
