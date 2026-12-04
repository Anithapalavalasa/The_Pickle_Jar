import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiLock, FiTruck, FiAlertCircle } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStorefront } from '../context/StorefrontContext';
import { api } from '../services/api';
import {
  buildWhatsAppOrderMessage,
  getCheckoutDraft,
  normalizeWhatsAppNumber,
  openWhatsAppConversation,
  saveCheckoutDraft,
} from '../utils/whatsapp';
import './CheckoutPage.css';

export default function CheckoutPage() {
  const { items, subtotal, coupon, discountAmount, deliveryCharge, finalTotal, clearCart, showToast } =
    useCart();
  const { customer } = useAuth();
  const { settings } = useStorefront();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [paymentConfig, setPaymentConfig] = useState({ razorpayEnabled: false, keyId: null });

  const draft = getCheckoutDraft();
  const [form, setForm] = useState({
    customerName: customer?.full_name || draft.customerName || '',
    customerPhone: customer?.phone || draft.customerPhone || '',
    customerEmail: customer?.email || draft.customerEmail || '',
    deliveryAddress: draft.deliveryAddress || '',
    city: draft.city || '',
    state: draft.state || 'Andhra Pradesh',
    pinCode: draft.pinCode || '',
    deliveryInstructions: '',
    paymentMethod: draft.paymentMethod === 'ONLINE_RAZORPAY' ? 'ONLINE_RAZORPAY' : 'COD',
    whatsappConsent: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [waInfo, setWaInfo] = useState('');
  const submittingRef = useRef(false);
  const clientRequestIdRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    saveCheckoutDraft({
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerEmail: form.customerEmail,
      deliveryAddress: form.deliveryAddress,
      city: form.city,
      state: form.state,
      pinCode: form.pinCode,
      paymentMethod: form.paymentMethod,
    });
  }, [
    form.customerName,
    form.customerPhone,
    form.customerEmail,
    form.deliveryAddress,
    form.city,
    form.state,
    form.pinCode,
    form.paymentMethod,
  ]);

  useEffect(() => {
    api.getPaymentConfig().then(setPaymentConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (!customer) return;
    setForm((prev) => ({
      ...prev,
      customerName: prev.customerName || customer.full_name || '',
      customerPhone: prev.customerPhone || customer.phone || '',
      customerEmail: prev.customerEmail || customer.email || '',
    }));
    api
      .getCustomerProfile()
      .then((data) => {
        const list = data.addresses || [];
        setSavedAddresses(list);
        const def = list.find((a) => a.is_default) || list[0];
        if (def) {
          setForm((prev) => ({
            ...prev,
            customerName: def.full_name || prev.customerName,
            customerPhone: def.phone || prev.customerPhone,
            deliveryAddress: def.address_line || '',
            city: def.city || '',
            state: def.state || 'Andhra Pradesh',
            pinCode: def.pin_code || '',
          }));
        }
      })
      .catch(() => {});
  }, [customer]);

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <h2>Your cart is empty</h2>
        <p>Add some homemade Andhra pickles or curries before checking out.</p>
        <Link to="/shop" className="btn btn-primary">
          Browse Menu
        </Link>
      </div>
    );
  }

  const minOrder = Number(settings.min_order_amount || 250);
  const belowMinOrder = subtotal < minOrder;

  const handleSelectSavedAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      customerName: addr.full_name,
      customerPhone: addr.phone,
      deliveryAddress: addr.address_line,
      city: addr.city,
      state: addr.state,
      pinCode: addr.pin_code,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');
    setWaInfo('');

    if (belowMinOrder) {
      setError(`Minimum order amount is ₹${minOrder.toFixed(0)}.`);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        clientRequestId: clientRequestIdRef.current,
        couponCode: coupon?.code || '',
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          selectedSpiceLevel: i.selectedSpiceLevel || 'Spicy',
          quantity: i.quantity,
        })),
      };

      const res = await api.createOrder(payload);

      if (form.paymentMethod === 'COD') {
        clearCart();
        navigate(`/order-confirmation/${res.order.order_number}`, {
          state: { order: res.order },
        });
        return;
      }

      // Future-ready Razorpay Checkout integration:
      // Only confirms order if Razorpay SDK completes and backend verifies HMAC signature.
      if (!window.Razorpay || !res.razorpay) {
        setError(
          'Razorpay checkout script is not loaded. Payment was NOT charged. Please use Cash on Delivery.'
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: res.razorpay.keyId,
        amount: res.razorpay.amount,
        currency: res.razorpay.currency,
        name: settings.business_name || 'The Pickle Jar',
        description: `Order ${res.order.order_number}`,
        order_id: res.razorpay.razorpayOrderId,
        handler: async (paymentResponse) => {
          try {
            const verified = await api.verifyRazorpay({
              orderNumber: res.order.order_number,
              razorpayOrderId: paymentResponse.razorpay_order_id,
              razorpayPaymentId: paymentResponse.razorpay_payment_id,
              razorpaySignature: paymentResponse.razorpay_signature,
            });
            clearCart();
            navigate(`/order-confirmation/${verified.order.order_number}`, {
              state: { order: verified.order },
            });
          } catch (verifyErr) {
            setError(verifyErr.message || 'Payment verification failed.');
          }
        },
        prefill: {
          name: form.customerName,
          contact: form.customerPhone,
          email: form.customerEmail,
        },
        theme: { color: '#641E16' },
      });
      rzp.open();
    } catch (err) {
      setError(err.message || 'Unable to place order. Please check your details.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleWhatsAppOrder = () => {
    setError('');
    setWaInfo('');

    if (!items || items.length === 0) {
      setError('Your cart is empty. Please add items before ordering on WhatsApp.');
      return;
    }

    if (!normalizeWhatsAppNumber(settings.whatsapp_number)) {
      const warning =
        'WhatsApp business number is not configured yet. Please set it in Admin > Business Settings.';
      setError(warning);
      showToast(warning);
      return;
    }

    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.deliveryAddress.trim()) {
      setError('Please enter your Full Name, Mobile Number, and Delivery Address before ordering via WhatsApp.');
      return;
    }

    const msg = buildWhatsAppOrderMessage({
      customerDetails: form,
      items,
      subtotal,
      deliveryCharge,
      discountAmount,
      couponCode: coupon?.code || '',
      finalTotal,
      paymentMethod: form.paymentMethod,
    });

    const opened = openWhatsAppConversation({
      whatsappNumber: settings.whatsapp_number,
      message: msg,
      onMissingNumber: (warning) => {
        setError(warning);
        showToast(warning);
      },
    });

    if (opened) {
      setWaInfo(
        'WhatsApp opened with your complete order details. Please review and send the message in WhatsApp to place your order.'
      );
    }
  };

  return (
    <div className="container checkout-page">
      <h1>Checkout</h1>

      {!settings.store_is_open && (
        <div className="alert alert-warning">
          <FiAlertCircle /> {settings.store_closed_message || 'Store is currently paused.'}
        </div>
      )}

      {belowMinOrder && (
        <div className="alert alert-warning">
          Minimum order amount is ₹{minOrder.toFixed(0)}. Please add ₹{(minOrder - subtotal).toFixed(0)} more to proceed.
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}
      {waInfo && <div className="alert alert-success">{waInfo}</div>}

      <div className="checkout-grid">
        <form
          className="card checkout-form-card"
          onSubmit={(e) => {
            e.preventDefault();
            handleWhatsAppOrder();
          }}
        >
          <h2>Delivery Details</h2>

          {savedAddresses.length > 0 && (
            <div className="saved-address-picker">
              <span className="form-label">Use Saved Address:</span>
              <div className="saved-address-chips">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    className="variant-chip"
                    onClick={() => handleSelectSavedAddress(addr)}
                  >
                    {addr.label} — {addr.city}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Enter recipient full name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mobile Number *</label>
              <input
                type="tel"
                className="form-control"
                required
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="10-digit mobile number"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address (Optional, for updates)</label>
            <input
              type="email"
              className="form-control"
              value={form.customerEmail}
              onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Delivery Address *</label>
            <textarea
              className="form-control"
              rows="2"
              required
              value={form.deliveryAddress}
              onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
              placeholder="House/Flat No., Street, Landmark"
            />
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label className="form-label">City *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Vijayawada"
              />
            </div>

            <div className="form-group">
              <label className="form-label">State *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">PIN Code *</label>
              <input
                type="text"
                className="form-control"
                required
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                placeholder="6-digit PIN"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Delivery Instructions (Optional)</label>
            <input
              type="text"
              className="form-control"
              value={form.deliveryInstructions}
              onChange={(e) => setForm({ ...form, deliveryInstructions: e.target.value })}
              placeholder="e.g. Call on arrival, spice preference note"
            />
          </div>

          {settings.allowed_pin_codes && (
            <div className="alert alert-warning" style={{ fontSize: '0.84rem' }}>
              Currently delivering to PIN codes: <strong>{settings.allowed_pin_codes}</strong>
            </div>
          )}

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.55rem',
              background: 'var(--rr-cream)',
              border: '1px solid var(--rr-border-gold)',
              padding: '0.8rem 0.95rem',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '1rem',
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={form.whatsappConsent}
              onChange={(e) => setForm({ ...form, whatsappConsent: e.target.checked })}
              style={{ marginTop: '3px' }}
            />
            <span>
              <strong>Receive order status updates on WhatsApp</strong> (Order placed, confirmed, preparing, dispatched & delivered alerts).
            </span>
          </label>

          <h2 style={{ marginTop: '1.75rem' }}>Payment Option</h2>
          <div className="payment-options">
            <label
              className={`payment-option-card ${
                form.paymentMethod === 'COD' ? 'selected' : ''
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                checked={form.paymentMethod === 'COD'}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              />
              <div>
                <strong>Cash on Delivery (COD)</strong>
                <p>Pay via Cash or UPI directly upon delivery.</p>
              </div>
              <FiTruck className="pay-icon" />
            </label>

            <label
              className={`payment-option-card ${
                form.paymentMethod === 'ONLINE_RAZORPAY' ? 'selected' : ''
              } ${!paymentConfig.razorpayEnabled ? 'disabled-option' : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="ONLINE_RAZORPAY"
                disabled={!paymentConfig.razorpayEnabled}
                checked={form.paymentMethod === 'ONLINE_RAZORPAY'}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              />
              <div>
                <strong>
                  Online Payment (Razorpay)
                  {!paymentConfig.razorpayEnabled && ' — Coming Soon'}
                </strong>
                <p>
                  {paymentConfig.razorpayEnabled
                    ? 'Cards, UPI & Netbanking secured by Razorpay.'
                    : 'Razorpay merchant keys are not active on this server yet. Please use Cash on Delivery.'}
                </p>
              </div>
              <FiLock className="pay-icon" />
            </label>
          </div>

          <button
            type="button"
            className="btn btn-gold btn-lg"
            style={{ width: '100%', marginTop: '1.5rem' }}
            onClick={handleWhatsAppOrder}
          >
            <FaWhatsapp /> Order via WhatsApp
          </button>
        </form>

        <aside className="card checkout-summary-card">
          <h2>Order Items ({items.length})</h2>
          <div className="checkout-items-list">
            {items.map((item) => (
              <div
                key={item.cartKey || `${item.variantId}::${item.selectedSpiceLevel || 'Spicy'}`}
                className="checkout-item-row"
              >
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.variantLabel}
                    {item.selectedSpiceLevel ? ` • ${item.selectedSpiceLevel}` : ''} × {item.quantity}
                  </small>
                </div>
                <span>₹{(item.price * item.quantity).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <div className="summary-lines" style={{ marginTop: '1rem' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="summary-row discount">
                <span>Coupon ({coupon?.code})</span>
                <span>-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="summary-row">
              <span>Delivery Charges</span>
              <span>
                {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge.toFixed(2)}`}
              </span>
            </div>
            <div className="summary-row total">
              <span>Total Payable</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
