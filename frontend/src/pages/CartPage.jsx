import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2, FiArrowRight, FiShoppingBag, FiTag } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useStorefront } from '../context/StorefrontContext';
import {
  buildWhatsAppOrderMessage,
  getCheckoutDraft,
  normalizeWhatsAppNumber,
  openWhatsAppConversation,
  saveCheckoutDraft,
} from '../utils/whatsapp';
import './CartPage.css';

export default function CartPage() {
  const {
    items,
    subtotal,
    coupon,
    discountAmount,
    deliveryCharge,
    finalTotal,
    updateQuantity,
    removeFromCart,
    applyCouponCode,
    removeCoupon,
    showToast,
  } = useCart();
  const { settings } = useStorefront();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState({ type: '', text: '' });
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const initialDraft = getCheckoutDraft();
  const [showWaForm, setShowWaForm] = useState(false);
  const [waError, setWaError] = useState('');
  const [waStatus, setWaStatus] = useState('');
  const [waCustomer, setWaCustomer] = useState({
    customerName: initialDraft.customerName || '',
    customerPhone: initialDraft.customerPhone || '',
    deliveryAddress: initialDraft.deliveryAddress || '',
    paymentMethod: initialDraft.paymentMethod || 'COD',
  });

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    setCouponFeedback({ type: '', text: '' });
    try {
      const res = await applyCouponCode(couponInput);
      setCouponFeedback({ type: 'success', text: res.message });
      setCouponInput('');
    } catch (err) {
      setCouponFeedback({ type: 'error', text: err.message });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const updateWaField = (field, value) => {
    setWaCustomer((prev) => {
      const next = { ...prev, [field]: value };
      saveCheckoutDraft({ ...getCheckoutDraft(), ...next });
      return next;
    });
  };

  const handleWhatsAppCart = (e) => {
    if (e) e.preventDefault();
    setWaError('');
    setWaStatus('');

    if (!items || items.length === 0) {
      const emptyMsg = 'Your cart is empty. Please add items before ordering via WhatsApp.';
      setWaError(emptyMsg);
      showToast(emptyMsg);
      return;
    }

    if (!normalizeWhatsAppNumber(settings.whatsapp_number)) {
      const missingMsg =
        'WhatsApp business number is not configured yet. Please set it in Admin > Business Settings.';
      setWaError(missingMsg);
      showToast(missingMsg);
      return;
    }

    const name = waCustomer.customerName.trim();
    const phone = waCustomer.customerPhone.trim();
    const address = waCustomer.deliveryAddress.trim();

    if (!name || !phone || !address) {
      setShowWaForm(true);
      setWaError('Please enter your Name, Mobile Number, and Delivery Address for the WhatsApp order.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 8) {
      setShowWaForm(true);
      setWaError('Please enter a valid mobile number.');
      return;
    }

    const draft = getCheckoutDraft();
    const msg = buildWhatsAppOrderMessage({
      customerDetails: {
        customerName: name,
        customerPhone: phone,
        deliveryAddress: address,
        city: draft.city || '',
        state: draft.state || '',
        pinCode: draft.pinCode || '',
      },
      items,
      subtotal,
      deliveryCharge,
      discountAmount,
      couponCode: coupon?.code || '',
      finalTotal,
      paymentMethod: waCustomer.paymentMethod,
    });

    const opened = openWhatsAppConversation({
      whatsappNumber: settings.whatsapp_number,
      message: msg,
      onMissingNumber: (warning) => {
        setWaError(warning);
        showToast(warning);
      },
    });

    if (opened) {
      setWaStatus(
        'WhatsApp opened with your complete cart order. Please review and send the message in WhatsApp to place your order.'
      );
    }
  };

  if (items.length === 0) {
    return (
      <div className="container cart-empty-wrap">
        <div className="card cart-empty-card">
          <FiShoppingBag className="empty-bag-icon" />
          <h1>Your Royal Cart is Empty</h1>
          <p>
            Explore our homemade Andhra non-vegetarian pickles and freshly prepared homestyle curries.
          </p>
          <div className="cart-empty-actions">
            <Link to="/shop/pickles" className="btn btn-primary">
              Shop Non-Veg Pickles
            </Link>
            <Link to="/shop/curries" className="btn btn-outline">
              Shop Non-Veg Curries
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const freeThreshold = Number(settings.free_delivery_threshold || 999);
  const amountForFree = Math.max(0, freeThreshold - Math.max(0, subtotal - discountAmount));

  return (
    <div className="container cart-page">
      <div className="cart-header-row">
        <h1>Your Shopping Cart</h1>
        <Link to="/shop" className="continue-link">
          Continue Shopping <FiArrowRight />
        </Link>
      </div>

      {amountForFree > 0 && (
        <div className="free-delivery-banner">
          Add <strong>₹{amountForFree.toFixed(0)}</strong> more to unlock{' '}
          <strong>Free Delivery</strong>!
        </div>
      )}

      <div className="cart-layout">
        <div className="cart-items-col">
          {items.map((item) => {
            const itemKey = item.cartKey || `${item.variantId}::${item.selectedSpiceLevel || 'Spicy'}`;
            return (
              <div key={itemKey} className="cart-item-card card">
                <img
                  src={item.imageUrl || '/images/hero-andhra-chicken-pickle.jpg'}
                  alt={item.name}
                  className="cart-item-img"
                  onError={(e) => {
                    e.currentTarget.src = '/images/hero-andhra-chicken-pickle.jpg';
                  }}
                />

                <div className="cart-item-info">
                  <Link to={`/product/${item.slug}`} className="cart-item-title">
                    {item.name}
                  </Link>
                  <span className="cart-item-variant">
                    Pack / Portion: {item.variantLabel}
                    {item.selectedSpiceLevel && ` • Spice: ${item.selectedSpiceLevel}`}
                  </span>
                  <span className="cart-item-unit">
                    ₹{Number(item.price).toFixed(0)} each
                    {item.spiceExtraCharge > 0 ? ` (includes +₹${item.spiceExtraCharge} spice)` : ''}
                  </span>
                </div>

                <div className="cart-item-controls">
                  <div className="qty-stepper">
                    <button
                      type="button"
                      onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <FiMinus />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <FiPlus />
                    </button>
                  </div>

                  <strong className="cart-line-total">
                    ₹{(item.price * item.quantity).toFixed(0)}
                  </strong>

                  <button
                    type="button"
                    className="remove-item-btn"
                    onClick={() => removeFromCart(itemKey)}
                    aria-label="Remove item"
                    title="Remove item"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="cart-summary-col">
          <div className="card cart-summary-card">
            <h2>Order Summary</h2>

            <form className="coupon-box" onSubmit={handleApplyCoupon}>
              <label className="form-label">
                <FiTag /> Have a Coupon Code?
              </label>
              {coupon ? (
                <div className="applied-coupon-pill">
                  <span>
                    <strong>{coupon.code}</strong> (-₹{discountAmount.toFixed(0)})
                  </span>
                  <button type="button" onClick={removeCoupon}>
                    Remove
                  </button>
                </div>
              ) : (
                <div className="coupon-input-row">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Try ROYAL10 or WELCOME50"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-outline btn-sm"
                    disabled={applyingCoupon}
                  >
                    {applyingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponFeedback.text && (
                <p className={`coupon-msg ${couponFeedback.type}`}>{couponFeedback.text}</p>
              )}
            </form>

            <div className="summary-lines">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="summary-row discount">
                  <span>Coupon Discount</span>
                  <span>-₹{discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Delivery Charges</span>
                <span>
                  {deliveryCharge === 0 ? (
                    <strong style={{ color: 'var(--rr-success)' }}>FREE</strong>
                  ) : (
                    `₹${deliveryCharge.toFixed(2)}`
                  )}
                </span>
              </div>
              <div className="summary-row total">
                <span>Final Total</span>
                <span>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {waError && (
              <div className="alert alert-warning" style={{ marginTop: '0.75rem', marginBottom: 0, fontSize: '0.86rem' }}>
                {waError}
              </div>
            )}

            {waStatus && (
              <div className="alert alert-success" style={{ marginTop: '0.75rem', marginBottom: 0, fontSize: '0.86rem' }}>
                {waStatus}
              </div>
            )}

            {showWaForm && (
              <form
                onSubmit={handleWhatsAppCart}
                style={{
                  marginTop: '0.85rem',
                  padding: '0.85rem',
                  background: 'var(--rr-cream)',
                  border: '1px solid var(--rr-border-gold)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'grid',
                  gap: '0.55rem',
                }}
              >
                <strong style={{ fontSize: '0.88rem', color: 'var(--rr-maroon)' }}>
                  Details for WhatsApp Order
                </strong>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Full Name *"
                  value={waCustomer.customerName}
                  onChange={(e) => updateWaField('customerName', e.target.value)}
                  required
                />
                <input
                  type="tel"
                  className="form-control"
                  placeholder="Mobile Number *"
                  value={waCustomer.customerPhone}
                  onChange={(e) => updateWaField('customerPhone', e.target.value)}
                  required
                />
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Full Delivery Address *"
                  value={waCustomer.deliveryAddress}
                  onChange={(e) => updateWaField('deliveryAddress', e.target.value)}
                  required
                />
                <select
                  className="form-control"
                  value={waCustomer.paymentMethod}
                  onChange={(e) => updateWaField('paymentMethod', e.target.value)}
                  aria-label="Payment method for WhatsApp order"
                >
                  <option value="COD">Cash on Delivery (COD)</option>
                  <option value="UPI">UPI / Online on Delivery</option>
                </select>
                <button type="submit" className="btn btn-gold" style={{ width: '100%' }}>
                  <FaWhatsapp /> Send Order on WhatsApp
                </button>
              </form>
            )}

            {!showWaForm && (
              <button
                type="button"
                className="btn btn-gold btn-lg"
                style={{ width: '100%' }}
                onClick={handleWhatsAppCart}
              >
                <FaWhatsapp /> Order via WhatsApp
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
