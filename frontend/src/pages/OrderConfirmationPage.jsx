import { useEffect, useState } from 'react';
import { useLocation, useParams, Link } from 'react-router-dom';
import { FiCheckCircle, FiMapPin, FiPackage, FiTruck } from 'react-icons/fi';
import { api } from '../services/api';
import './OrderPages.css';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [phoneInput, setPhoneInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    api
      .trackOrder(orderNumber)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [orderNumber, order]);

  const handleVerifyPhone = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.trackOrder(orderNumber, phoneInput);
      setOrder(res.order);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="spinner-center">Loading order confirmation...</div>;
  }

  if (!order) {
    return (
      <div className="container order-page-wrap">
        <div className="card order-box" style={{ maxWidth: 480, margin: '0 auto' }}>
          <h2>View Order {orderNumber}</h2>
          {error && <div className="alert alert-warning">{error}</div>}
          <form onSubmit={handleVerifyPhone}>
            <div className="form-group">
              <label className="form-label">Enter Checkout Mobile Number</label>
              <input
                type="tel"
                className="form-control"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter your mobile number"
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              View Order Summary
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container order-page-wrap">
      <div className="card confirmation-hero">
        <FiCheckCircle className="confirm-check-icon" />
        <span className="badge badge-gold">Order Confirmed</span>
        <h1>Thank You, {order.customer_name}!</h1>
        <p>
          Your The Pickle Jar order <strong>{order.order_number}</strong> has been received.
        </p>
        <div className="confirm-eta">
          <FiTruck />
          <span>Estimated Delivery: {order.estimated_delivery}</span>
        </div>
        <div className="confirm-hero-actions">
          <Link to={`/track-order?order=${order.order_number}`} className="btn btn-primary">
            <FiMapPin /> Track Order Status
          </Link>
          <Link to="/shop" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: '1.75rem' }}>
        <div className="card order-box">
          <h3><FiPackage /> Order Summary</h3>
          <div className="order-items-table">
            {(order.items || []).map((item) => (
              <div key={item.id} className="order-item-line">
                <span>
                  {item.product_name}{' '}
                  <small>
                    ({item.variant_label}
                    {item.selected_spice_level ? ` • ${item.selected_spice_level}` : ''}) × {item.quantity}
                  </small>
                </span>
                <strong>₹{Number(item.line_total).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-lines" style={{ marginTop: '1rem' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{Number(order.subtotal).toFixed(2)}</span>
            </div>
            {Number(order.discount_amount) > 0 && (
              <div className="summary-row discount">
                <span>Discount ({order.coupon_code})</span>
                <span>-₹{Number(order.discount_amount).toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Delivery</span>
              <span>
                {Number(order.delivery_charge) === 0
                  ? 'FREE'
                  : `₹${Number(order.delivery_charge).toFixed(2)}`}
              </span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>₹{Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="card order-box">
          <h3><FiMapPin /> Customer & Delivery Details</h3>
          <dl className="order-details-dl">
            <dt>Order ID</dt>
            <dd><strong>{order.order_number}</strong></dd>
            <dt>Recipient</dt>
            <dd>{order.customer_name}</dd>
            <dt>Mobile</dt>
            <dd>{order.customer_phone}</dd>
            {order.customer_email && (
              <>
                <dt>Email</dt>
                <dd>{order.customer_email}</dd>
              </>
            )}
            <dt>Address</dt>
            <dd>
              {order.delivery_address}, {order.city}, {order.state} - {order.pin_code}
            </dd>
            <dt>Payment</dt>
            <dd>
              {order.payment_method === 'COD' ? 'Cash on Delivery' : 'Online Payment (Razorpay)'} (
              {order.payment_status})
            </dd>
            <dt>Status</dt>
            <dd>
              <span className="badge badge-gold">{order.order_status}</span>
            </dd>
          </dl>
        </div>
      </div>
    </div>
  );
}
