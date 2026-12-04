import { useState } from 'react';
import {
  FiPhone,
  FiMail,
  FiMapPin,
  FiClock,
  FiInstagram,
  FiFacebook,
  FiYoutube,
  FiSend,
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useStorefront } from '../context/StorefrontContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import { openWhatsAppConversation } from '../utils/whatsapp';
import './InfoPages.css';

export default function ContactPage() {
  const { settings } = useStorefront();
  const { showToast } = useCart();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      const res = await api.submitContact(form);
      setStatus({ type: 'success', text: res.message });
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    openWhatsAppConversation({
      whatsappNumber: settings.whatsapp_number,
      message: `Hello ${settings.business_name || 'The Pickle Jar'}! I have an inquiry regarding an order.`,
      onMissingNumber: showToast,
    });
  };

  return (
    <div className="info-page">
      <div className="shop-hero-banner">
        <div className="container">
          <span className="section-eyebrow">We Would Love to Hear From You</span>
          <h1>Contact {settings.business_name || 'The Pickle Jar'}</h1>
          <p>
            Questions about custom spice levels, bulk party orders, or delivery? Reach out anytime.
          </p>
        </div>
      </div>

      <div className="container info-page-body">
        <div className="contact-grid">
          <div className="card contact-info-card">
            <h2>Reach Our Kitchen</h2>
            <p className="muted-text">
              All contact details below are managed directly from our kitchen administration settings.
            </p>

            <ul className="contact-list">
              <li>
                <span className="contact-icon-circle"><FiPhone /></span>
                <div>
                  <strong>Phone Number</strong>
                  <p>{settings.contact_phone || 'Not configured yet (set in Admin Settings)'}</p>
                </div>
              </li>
              <li>
                <span className="contact-icon-circle whatsapp"><FaWhatsapp /></span>
                <div>
                  <strong>WhatsApp Ordering</strong>
                  <p>
                    {settings.whatsapp_number
                      ? settings.whatsapp_number
                      : 'Configure WhatsApp number in Admin Settings'}
                  </p>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    style={{ marginTop: '0.4rem' }}
                    onClick={handleWhatsApp}
                  >
                    <FaWhatsapp /> Chat on WhatsApp
                  </button>
                </div>
              </li>
              <li>
                <span className="contact-icon-circle"><FiMail /></span>
                <div>
                  <strong>Email Address</strong>
                  <p>{settings.contact_email || 'orders@thepicklejar.example'}</p>
                </div>
              </li>
              <li>
                <span className="contact-icon-circle"><FiMapPin /></span>
                <div>
                  <strong>Kitchen Address</strong>
                  <p>{settings.business_address || 'Andhra Pradesh'}</p>
                </div>
              </li>
              <li>
                <span className="contact-icon-circle"><FiClock /></span>
                <div>
                  <strong>Business Hours</strong>
                  <p>{settings.business_hours || 'Mon - Sun: 9:00 AM - 9:00 PM'}</p>
                </div>
              </li>
            </ul>

            <div className="contact-socials-row">
              {settings.instagram_url && (
                <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <FiInstagram /> Instagram
                </a>
              )}
              {settings.facebook_url && (
                <a href={settings.facebook_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <FiFacebook /> Facebook
                </a>
              )}
              {settings.youtube_url && (
                <a href={settings.youtube_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  <FiYoutube /> YouTube
                </a>
              )}
            </div>

            <div
              style={{
                marginTop: '1.5rem',
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--rr-cream)',
                border: '1px solid var(--rr-border-gold)',
                fontSize: '0.9rem',
              }}
            >
              <strong style={{ color: 'var(--rr-maroon)' }}>Courier Charges (Minimum 2 kgs)</strong>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0.6rem 0 0', display: 'grid', gap: '0.35rem' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Andhra Pradesh</span><strong>₹100 / kg</strong>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Telangana</span><strong>₹120 / kg</strong>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Rest of India</span><strong>₹150 / kg</strong>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>US, UK, Europe, Australia, Middle East</span><strong>Contact us</strong>
                </li>
              </ul>
            </div>
          </div>

          <form className="card contact-form-card" onSubmit={handleSubmit}>
            <h2>Send Us a Message</h2>

            {status.text && (
              <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                {status.text}
              </div>
            )}

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Your Name *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter your name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Optional mobile number"
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. Bulk Order / Custom Spice"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                className="form-control"
                rows="4"
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us what you'd like to order or ask..."
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <FiSend /> {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
