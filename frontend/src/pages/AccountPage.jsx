import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMapPin, FiPackage, FiTrash2, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import './AuthAccount.css';

export default function AccountPage() {
  const { customer, setCustomer, logoutCustomer, authReady } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profileForm, setProfileForm] = useState({ fullName: '', phone: '' });
  const [addressForm, setAddressForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: 'Andhra Pradesh',
    pinCode: '',
    isDefault: true,
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (authReady && !customer) {
      navigate('/login', { state: { from: '/account' } });
    }
  }, [authReady, customer, navigate]);

  const loadAccountData = async () => {
    if (!customer) return;
    try {
      const [prof, ord] = await Promise.all([
        api.getCustomerProfile(),
        api.getMyOrders(),
      ]);
      setAddresses(prof.addresses || []);
      setOrders(ord.orders || []);
      setProfileForm({
        fullName: prof.user.full_name || '',
        phone: prof.user.phone || '',
      });
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAccountData();
  }, [customer]);

  if (!customer) {
    return <div className="spinner-center">Loading your account...</div>;
  }

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await api.updateCustomerProfile(profileForm);
      setCustomer(res.user);
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      await api.addAddress(addressForm);
      setMessage('Delivery address saved.');
      setAddressForm({
        label: 'Home',
        fullName: customer.full_name,
        phone: customer.phone,
        addressLine: '',
        city: '',
        state: 'Andhra Pradesh',
        pinCode: '',
        isDefault: false,
      });
      loadAccountData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await api.deleteAddress(id);
      loadAccountData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container account-page-wrap">
      <div className="account-header-card card">
        <div>
          <span className="badge badge-gold">Royal Member</span>
          <h1>Welcome, {customer.full_name}</h1>
          <p className="muted-text">{customer.email} • {customer.phone}</p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            logoutCustomer();
            navigate('/');
          }}
        >
          <FiLogOut /> Sign Out
        </button>
      </div>

      <div className="account-tabs">
        <button
          type="button"
          className={`cat-tab ${tab === 'orders' ? 'active' : ''}`}
          onClick={() => setTab('orders')}
        >
          <FiPackage /> My Orders ({orders.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${tab === 'addresses' ? 'active' : ''}`}
          onClick={() => setTab('addresses')}
        >
          <FiMapPin /> Saved Addresses ({addresses.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${tab === 'profile' ? 'active' : ''}`}
          onClick={() => setTab('profile')}
        >
          <FiUser /> My Profile
        </button>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {tab === 'orders' && (
        <div className="account-orders-list">
          {orders.length === 0 ? (
            <div className="card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <h3>You haven't placed any orders yet</h3>
              <Link to="/shop" className="btn btn-primary" style={{ marginTop: '0.75rem' }}>
                Explore Pickles & Curries
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="card account-order-card">
                <div className="account-order-top">
                  <div>
                    <strong>Order {order.order_number}</strong>
                    <small className="muted-text" style={{ display: 'block' }}>
                      {new Date(order.created_at).toLocaleString('en-IN')}
                    </small>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span className="badge badge-gold">{order.order_status}</span>
                    <Link
                      to={`/track-order?order=${order.order_number}`}
                      className="btn btn-outline btn-sm"
                    >
                      Track
                    </Link>
                  </div>
                </div>
                <div className="account-order-items">
                  {(order.items || []).map((i) => (
                    <span key={i.id} className="account-order-chip">
                      {i.product_name} ({i.variant_label}) × {i.quantity}
                    </span>
                  ))}
                </div>
                <div className="account-order-bottom">
                  <span>Payment: {order.payment_method} ({order.payment_status})</span>
                  <strong>Total: ₹{Number(order.total_amount).toFixed(2)}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid-2">
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2>Saved Delivery Addresses</h2>
            {addresses.length === 0 ? (
              <p className="muted-text">No saved addresses yet.</p>
            ) : (
              <div className="saved-addresses-list">
                {addresses.map((addr) => (
                  <div key={addr.id} className="saved-address-item">
                    <div>
                      <strong>{addr.label}</strong> {addr.is_default ? <span className="badge badge-gold">Default</span> : null}
                      <p>
                        {addr.full_name} ({addr.phone})
                        <br />
                        {addr.address_line}, {addr.city}, {addr.state} - {addr.pin_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => handleDeleteAddress(addr.id)}
                      title="Delete address"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <h2>Add New Address</h2>
            <form onSubmit={handleAddAddress}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Address Label</label>
                  <input
                    type="text"
                    className="form-control"
                    value={addressForm.label}
                    onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                    placeholder="Home / Work"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Recipient Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={addressForm.fullName}
                    onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number *</label>
                <input
                  type="tel"
                  className="form-control"
                  required
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Street Address *</label>
                <textarea
                  className="form-control"
                  rows="2"
                  required
                  value={addressForm.addressLine}
                  onChange={(e) => setAddressForm({ ...addressForm, addressLine: e.target.value })}
                />
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">PIN Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={addressForm.pinCode}
                    onChange={(e) => setAddressForm({ ...addressForm, pinCode: e.target.value })}
                  />
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                />
                <span>Set as default delivery address</span>
              </label>
              <button type="submit" className="btn btn-primary">
                Save Address
              </button>
            </form>
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="card" style={{ padding: '1.75rem', maxWidth: 560 }}>
          <h2>Profile Information</h2>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-control" value={customer.email} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                required
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Mobile Number</label>
              <input
                type="tel"
                className="form-control"
                required
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Update Profile
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
