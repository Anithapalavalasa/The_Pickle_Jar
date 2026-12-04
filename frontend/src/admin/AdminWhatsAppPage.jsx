import { useEffect, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiRefreshCw, FiSave } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { api } from '../services/api';
import { useStorefront } from '../context/StorefrontContext';

export default function AdminWhatsAppPage() {
  const { refreshStorefront } = useStorefront();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({
    whatsapp_number: '',
    whatsapp_supplier_notify_enabled: true,
    whatsapp_customer_notify_enabled: true,
    whatsapp_supplier_template: 'royal_ruchulu_new_order_supplier',
    whatsapp_customer_template_prefix: 'royal_ruchulu_order_update',
  });
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadWhatsApp = async () => {
    setLoading(true);
    try {
      const res = await api.adminWhatsApp();
      setData(res);
      setForm({
        whatsapp_number: res.settings.whatsapp_number || '',
        whatsapp_supplier_notify_enabled: Boolean(res.settings.whatsapp_supplier_notify_enabled),
        whatsapp_customer_notify_enabled: Boolean(res.settings.whatsapp_customer_notify_enabled),
        whatsapp_supplier_template:
          res.settings.whatsapp_supplier_template || 'royal_ruchulu_new_order_supplier',
        whatsapp_customer_template_prefix:
          res.settings.whatsapp_customer_template_prefix || 'royal_ruchulu_order_update',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWhatsApp();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.adminUpdateWhatsAppSettings(form);
      await refreshStorefront();
      setFeedback({ type: 'success', text: res.message });
      loadWhatsApp();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRetry = async (logId) => {
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.adminRetryWhatsAppLog(logId);
      setFeedback({
        type: res.result?.sent ? 'success' : 'error',
        text: res.message,
      });
      loadWhatsApp();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  if (loading) return <div className="spinner-center">Loading WhatsApp integration status...</div>;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>WhatsApp Business Cloud API & Notifications</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Configure automatic supplier order alerts and consented customer WhatsApp status notifications.
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={loadWhatsApp}>
          <FiRefreshCw /> Refresh Logs
        </button>
      </div>

      {data && !data.apiConfigured ? (
        <div className="alert alert-warning">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <FiAlertCircle />
            <strong>WhatsApp Business Cloud API Credentials Not Configured</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem' }}>
            To enable automated backend WhatsApp delivery, set{' '}
            <code>WHATSAPP_PHONE_NUMBER_ID</code> and <code>WHATSAPP_ACCESS_TOKEN</code> in{' '}
            <code>backend/.env</code> (access tokens are never exposed to the browser). Until configured,
            failed/skipped logs below provide a one-click <strong>Manual WhatsApp Fallback</strong> button.
          </p>
        </div>
      ) : (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <FiCheckCircle />
          <span>
            WhatsApp Cloud API Connected ({data?.apiVersion}) • Phone Number ID:{' '}
            <strong>{data?.phoneNumberIdMasked}</strong> • Mode:{' '}
            <strong>{data?.useTemplates ? 'Approved Templates' : 'Session Text'}</strong>
          </span>
        </div>
      )}

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <form className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }} onSubmit={handleSave}>
        <h2>Notification Recipient & Template Settings</h2>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Supplier Business WhatsApp Number (with country code)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 9198XXXXXXXX"
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Supplier Approved Template Name</label>
            <input
              type="text"
              className="form-control"
              value={form.whatsapp_supplier_template}
              onChange={(e) => setForm({ ...form, whatsapp_supplier_template: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Customer Template Prefix</label>
            <input
              type="text"
              className="form-control"
              value={form.whatsapp_customer_template_prefix}
              onChange={(e) =>
                setForm({ ...form, whatsapp_customer_template_prefix: e.target.value })
              }
            />
          </div>
          <div className="form-group" style={{ justifyContent: 'center', gap: '0.6rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <input
                type="checkbox"
                checked={form.whatsapp_supplier_notify_enabled}
                onChange={(e) =>
                  setForm({ ...form, whatsapp_supplier_notify_enabled: e.target.checked })
                }
              />
              Auto-notify supplier when a new order is placed
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <input
                type="checkbox"
                checked={form.whatsapp_customer_notify_enabled}
                onChange={(e) =>
                  setForm({ ...form, whatsapp_customer_notify_enabled: e.target.checked })
                }
              />
              Auto-notify consented customers on order status updates
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          <FiSave /> Save WhatsApp Settings
        </button>
      </form>

      <div className="card" style={{ padding: '1.25rem' }}>
        <h2>WhatsApp Delivery & Error Logs ({data?.logs?.length || 0})</h2>
        {!data?.logs?.length ? (
          <p className="muted-text">No WhatsApp notifications logged yet. Place an order to test.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Recipient</th>
                  <th>Event</th>
                  <th>Delivery Status</th>
                  <th>API Details / Error</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <strong>{log.order_number}</strong>
                      <div className="muted-text" style={{ fontSize: '0.76rem' }}>
                        {new Date(log.created_at).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-maroon">{log.recipient_type}</span>
                      <div style={{ fontSize: '0.82rem', marginTop: '0.2rem' }}>
                        {log.recipient_phone || 'Not set'}
                      </div>
                    </td>
                    <td>{log.event_type}</td>
                    <td>
                      <span
                        className={`badge ${
                          log.status === 'SENT' || log.status === 'DELIVERED'
                            ? 'badge-success'
                            : log.status === 'FAILED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td style={{ maxWidth: 260, fontSize: '0.8rem' }}>
                      {log.provider_message_id ? (
                        <span>ID: {log.provider_message_id}</span>
                      ) : (
                        <span style={{ color: 'var(--rr-danger)' }}>
                          {log.error_message || 'Pending'}
                        </span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {!['SENT', 'DELIVERED'].includes(log.status) && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => handleRetry(log.id)}
                          >
                            <FiRefreshCw /> Retry
                          </button>
                        )}
                        {log.manualFallbackUrl && (
                          <a
                            href={log.manualFallbackUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-gold btn-sm"
                          >
                            <FaWhatsapp /> Manual Send
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
