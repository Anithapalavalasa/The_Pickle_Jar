import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiCheck, FiPackage } from 'react-icons/fi';
import { api } from '../services/api';
import './OrderPages.css';

const STEPS = ['Pending', 'Confirmed', 'Preparing', 'Dispatched', 'Delivered'];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLookup = async (num, ph) => {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.trackOrder(num.trim(), ph.trim());
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const prefill = searchParams.get('order');
    if (prefill) {
      setOrderNumber(prefill);
      performLookup(prefill, '');
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(orderNumber, phone);
  };

  const activeIdx = order ? STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="container order-page-wrap">
      <div className="section-header" style={{ marginBottom: '2rem' }}>
        <span className="section-eyebrow">Live Kitchen Updates</span>
        <h1 className="section-title">Track Your Order</h1>
        <p className="section-subtitle">
          Enter your The Pickle Jar Order ID and checkout mobile number to view current preparation and delivery status.
        </p>
      </div>

      <form className="card track-form-card" onSubmit={handleSubmit}>
        <div className="track-form-grid">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Order ID *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. RR-20261203-1042"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Mobile Number (or last 4 digits)</label>
            <input
              type="tel"
              className="form-control"
              placeholder="Checkout mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <FiSearch /> {loading ? 'Checking...' : 'Track Order'}
          </button>
        </div>
      </form>

      {error && (
        <div className="alert alert-warning" style={{ maxWidth: 820, margin: '1.25rem auto' }}>
          {error}
        </div>
      )}

      {order && (
        <div className="card track-result-card">
          <div className="track-result-head">
            <div>
              <h2>Order {order.order_number}</h2>
              <p className="muted-text">
                Placed on {new Date(order.created_at).toLocaleString('en-IN')} • {order.estimated_delivery}
              </p>
            </div>
            <span
              className={`badge ${
                order.order_status === 'Cancelled'
                  ? 'badge-danger'
                  : order.order_status === 'Delivered'
                  ? 'badge-success'
                  : 'badge-gold'
              }`}
            >
              {order.order_status}
            </span>
          </div>

          {order.order_status === 'Cancelled' ? (
            <div className="alert alert-error">This order has been cancelled.</div>
          ) : (
            <div className="timeline-steps">
              {STEPS.map((step, idx) => {
                const completed = idx <= activeIdx;
                return (
                  <div
                    key={step}
                    className={`timeline-step ${completed ? 'done' : ''}`}
                  >
                    <div className="timeline-dot">
                      {completed ? <FiCheck /> : idx + 1}
                    </div>
                    <span>{step}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid-2" style={{ marginTop: '1.5rem' }}>
            <div>
              <h4><FiPackage /> Items Ordered</h4>
              <div className="order-items-table">
                {(order.items || []).map((item) => (
                  <div key={item.id} className="order-item-line">
                    <span>
                      {item.product_name} ({item.variant_label}
                      {item.selected_spice_level ? ` • ${item.selected_spice_level}` : ''}) × {item.quantity}
                    </span>
                    <strong>₹{Number(item.line_total).toFixed(0)}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4>Delivery Address</h4>
              <p style={{ margin: '0.35rem 0', fontSize: '0.92rem' }}>
                <strong>{order.customer_name}</strong> ({order.customer_phone})
                <br />
                {order.delivery_address}, {order.city}, {order.state} - {order.pin_code}
              </p>
              <p style={{ margin: '0.5rem 0 0', fontWeight: 700, color: 'var(--rr-maroon)' }}>
                Total Payable: ₹{Number(order.total_amount).toFixed(2)} ({order.payment_method})
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
