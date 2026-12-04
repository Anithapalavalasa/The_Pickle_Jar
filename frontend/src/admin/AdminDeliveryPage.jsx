import { useEffect, useState } from 'react';
import { FiSave, FiTruck } from 'react-icons/fi';
import { api } from '../services/api';
import { useStorefront } from '../context/StorefrontContext';

export default function AdminDeliveryPage() {
  const { refreshStorefront } = useStorefront();
  const [settings, setSettings] = useState(null);
  const [orders, setOrders] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = async () => {
    try {
      const [contentRes, ordRes] = await Promise.all([
        api.adminContent(),
        api.adminOrders(),
      ]);
      setSettings(contentRes.settings);
      setOrders(
        (ordRes.orders || []).filter((o) =>
          ['Confirmed', 'Preparing', 'Dispatched'].includes(o.order_status)
        )
      );
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!settings) return <div className="spinner-center">Loading delivery settings...</div>;

  const handleSaveDelivery = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.adminUpdateSettings(settings);
      await refreshStorefront();
      setFeedback({ type: 'success', text: 'Delivery zones and fee settings updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Delivery Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Configure delivery charges, minimum order value, deliverable PIN codes, and monitor active dispatches.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <form className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }} onSubmit={handleSaveDelivery}>
        <h2>Delivery Rules & Serviceable PIN Codes</h2>
        <div className="grid-3">
          <div className="form-group">
            <label className="form-label">Delivery Charge (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={settings.delivery_charge ?? 60}
              onChange={(e) => setSettings({ ...settings, delivery_charge: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Free Delivery Above (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={settings.free_delivery_threshold ?? 999}
              onChange={(e) =>
                setSettings({ ...settings, free_delivery_threshold: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label className="form-label">Minimum Order Value (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={settings.min_order_amount ?? 250}
              onChange={(e) => setSettings({ ...settings, min_order_amount: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Serviceable Delivery PIN Codes (comma-separated; leave empty to allow all PIN codes)
          </label>
          <input
            type="text"
            className="form-control"
            placeholder="e.g. 520001, 520002, 500001, 500081"
            value={settings.allowed_pin_codes || ''}
            onChange={(e) => setSettings({ ...settings, allowed_pin_codes: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          <FiSave /> Save Delivery Settings
        </button>
      </form>

      <div className="card" style={{ padding: '1.5rem' }}>
        <h2><FiTruck /> Active Orders Ready for Preparation / Dispatch ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="muted-text">No active orders currently in kitchen or dispatch queue.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Recipient</th>
                  <th>Address & PIN</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.order_number}</strong></td>
                    <td>
                      {o.customer_name}
                      <div className="muted-text" style={{ fontSize: '0.8rem' }}>{o.customer_phone}</div>
                    </td>
                    <td>
                      {o.delivery_address}, {o.city} - <strong>{o.pin_code}</strong>
                    </td>
                    <td><span className="badge badge-gold">{o.order_status}</span></td>
                    <td>
                      <select
                        className="form-control"
                        value={o.order_status}
                        onChange={async (e) => {
                          await api.adminUpdateOrderStatus(o.id, { orderStatus: e.target.value });
                          loadData();
                        }}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Preparing">Preparing</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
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
