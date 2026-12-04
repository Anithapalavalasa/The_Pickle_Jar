import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiUpload } from 'react-icons/fi';
import { api } from '../services/api';
import { useStorefront } from '../context/StorefrontContext';

export default function AdminContentPage() {
  const { refreshStorefront } = useStorefront();
  const [settings, setSettings] = useState(null);
  const [banners, setBanners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [messages, setMessages] = useState([]);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    badge_text: 'Special Offer',
    cta_text: 'Shop Now',
    cta_link: '/shop/pickles',
    is_active: true,
  });

  const [newTestimonial, setNewTestimonial] = useState({
    customer_name: '',
    location: '',
    rating: 5,
    comment: '',
    is_featured_testimonial: true,
    is_approved: true,
  });

  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discount_type: 'PERCENT',
    discount_value: 10,
    min_order_amount: 500,
    max_discount_amount: 200,
    is_active: true,
  });

  const loadContent = async () => {
    try {
      const res = await api.adminContent();
      setSettings(res.settings);
      setBanners(res.banners || []);
      setTestimonials(res.testimonials || []);
      setCoupons(res.coupons || []);
      setMessages(res.messages || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  if (!settings) return <div className="spinner-center">Loading content manager...</div>;

  const handleSaveHeroAndStory = async (e) => {
    e.preventDefault();
    try {
      await api.adminUpdateSettings(settings);
      await refreshStorefront();
      setFeedback({ type: 'success', text: 'Homepage headline, story & hero updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleHeroImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.adminUploadImage(file);
      setSettings((prev) => ({ ...prev, hero_image_url: res.imageUrl }));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleAddBanner = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminSaveBanner(newBanner);
      setBanners(res.banners);
      setNewBanner({
        title: '',
        subtitle: '',
        badge_text: 'Special Offer',
        cta_text: 'Shop Now',
        cta_link: '/shop/pickles',
        is_active: true,
      });
      await refreshStorefront();
      setFeedback({ type: 'success', text: 'Promotional banner added.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleAddTestimonial = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminSaveTestimonial(newTestimonial);
      setTestimonials(res.testimonials);
      setNewTestimonial({
        customer_name: '',
        location: '',
        rating: 5,
        comment: '',
        is_featured_testimonial: true,
        is_approved: true,
      });
      await refreshStorefront();
      setFeedback({ type: 'success', text: 'Testimonial added.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminSaveCoupon(newCoupon);
      setCoupons(res.coupons);
      setNewCoupon({
        code: '',
        description: '',
        discount_type: 'PERCENT',
        discount_value: 10,
        min_order_amount: 500,
        max_discount_amount: 200,
        is_active: true,
      });
      setFeedback({ type: 'success', text: 'Coupon created.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Website Content Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Edit homepage headline, hero image, About Us story, promotional banners, testimonials, and coupons.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      {/* Homepage & Brand Story */}
      <form className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }} onSubmit={handleSaveHeroAndStory}>
        <h2>Homepage Hero & Brand Story</h2>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Homepage Hero Headline</label>
            <input
              type="text"
              className="form-control"
              value={settings.hero_headline || ''}
              onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Brand Tagline</label>
            <input
              type="text"
              className="form-control"
              value={settings.tagline || ''}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Homepage Hero Subtitle</label>
          <input
            type="text"
            className="form-control"
            value={settings.hero_subtitle || ''}
            onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Hero Image (Upload or Path)</label>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <input
              type="text"
              className="form-control"
              value={settings.hero_image_url || ''}
              onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
            />
            <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', flexShrink: 0 }}>
              <FiUpload /> Upload Hero
              <input type="file" accept="image/*" hidden onChange={handleHeroImageUpload} />
            </label>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">About Us Story</label>
          <textarea
            className="form-control"
            rows="3"
            value={settings.about_story || ''}
            onChange={(e) => setSettings({ ...settings, about_story: e.target.value })}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Save Homepage Content
        </button>
      </form>

      {/* Banners & Coupons */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2>Promotional Banners</h2>
          <form onSubmit={handleAddBanner} style={{ marginBottom: '1rem' }}>
            <div className="form-group">
              <input
                type="text"
                className="form-control"
                required
                placeholder="Banner title"
                value={newBanner.title}
                onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <input
                type="text"
                className="form-control"
                placeholder="Subtitle / promo text"
                value={newBanner.subtitle}
                onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <input
                type="text"
                className="form-control"
                placeholder="CTA label"
                value={newBanner.cta_text}
                onChange={(e) => setNewBanner({ ...newBanner, cta_text: e.target.value })}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Link (e.g. /shop/pickles)"
                value={newBanner.cta_link}
                onChange={(e) => setNewBanner({ ...newBanner, cta_link: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
              <FiPlus /> Add Banner
            </button>
          </form>

          {banners.map((b) => (
            <div key={b.id} className="saved-address-item" style={{ marginBottom: '0.5rem' }}>
              <div>
                <strong>{b.title}</strong>
                <p>{b.subtitle}</p>
              </div>
              <button
                type="button"
                className="remove-item-btn"
                onClick={async () => {
                  await api.adminDeleteBanner(b.id);
                  loadContent();
                  refreshStorefront();
                }}
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <h2>Discount Coupons</h2>
          <form onSubmit={handleAddCoupon} style={{ marginBottom: '1rem' }}>
            <div className="grid-2">
              <input
                type="text"
                className="form-control"
                required
                placeholder="Code (e.g. FESTIVE15)"
                value={newCoupon.code}
                onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              />
              <select
                className="form-control"
                value={newCoupon.discount_type}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value })}
              >
                <option value="PERCENT">Percentage (%)</option>
                <option value="FLAT">Flat (₹)</option>
              </select>
            </div>
            <div className="grid-2" style={{ marginTop: '0.6rem' }}>
              <input
                type="number"
                className="form-control"
                required
                placeholder="Discount Value"
                value={newCoupon.discount_value}
                onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: e.target.value })}
              />
              <input
                type="number"
                className="form-control"
                placeholder="Min Order ₹"
                value={newCoupon.min_order_amount}
                onChange={(e) => setNewCoupon({ ...newCoupon, min_order_amount: e.target.value })}
              />
            </div>
            <input
              type="text"
              className="form-control"
              style={{ marginTop: '0.6rem' }}
              placeholder="Description"
              value={newCoupon.description}
              onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
              <FiPlus /> Save Coupon
            </button>
          </form>

          {coupons.map((c) => (
            <div key={c.id} className="saved-address-item" style={{ marginBottom: '0.5rem' }}>
              <div>
                <strong>{c.code}</strong> ({c.discount_type === 'PERCENT' ? `${c.discount_value}%` : `₹${c.discount_value}`})
                <p>{c.description || `Min order ₹${c.min_order_amount}`}</p>
              </div>
              <button
                type="button"
                className="remove-item-btn"
                onClick={async () => {
                  await api.adminDeleteCoupon(c.id);
                  loadContent();
                }}
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
        <h2>Customer Testimonials & Reviews</h2>
        <form onSubmit={handleAddTestimonial} style={{ marginBottom: '1.25rem' }}>
          <div className="grid-3">
            <input
              type="text"
              className="form-control"
              required
              placeholder="Customer Name"
              value={newTestimonial.customer_name}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, customer_name: e.target.value })}
            />
            <input
              type="text"
              className="form-control"
              placeholder="City"
              value={newTestimonial.location}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, location: e.target.value })}
            />
            <select
              className="form-control"
              value={newTestimonial.rating}
              onChange={(e) => setNewTestimonial({ ...newTestimonial, rating: Number(e.target.value) })}
            >
              <option value={5}>5 Stars</option>
              <option value={4}>4 Stars</option>
              <option value={3}>3 Stars</option>
            </select>
          </div>
          <textarea
            className="form-control"
            rows="2"
            required
            style={{ marginTop: '0.6rem' }}
            placeholder="Customer testimonial quote..."
            value={newTestimonial.comment}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, comment: e.target.value })}
          />
          <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
            <FiPlus /> Add Featured Testimonial
          </button>
        </form>

        <div className="grid-2">
          {testimonials.map((t) => (
            <div key={t.id} className="saved-address-item">
              <div>
                <strong>{t.customer_name}</strong> {t.location && `(${t.location})`} — {t.rating}★
                {t.is_featured_testimonial ? <span className="badge badge-gold" style={{ marginLeft: '0.4rem' }}>Homepage</span> : null}
                <p>{t.comment}</p>
              </div>
              <button
                type="button"
                className="remove-item-btn"
                onClick={async () => {
                  await api.adminDeleteTestimonial(t.id);
                  loadContent();
                  refreshStorefront();
                }}
              >
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Messages */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <h2>Contact Inquiries ({messages.length})</h2>
        {messages.length === 0 ? (
          <p className="muted-text">No customer inquiries submitted yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject & Message</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                        {m.email} {m.phone && `• ${m.phone}`}
                      </div>
                    </td>
                    <td>
                      <strong>{m.subject}</strong>
                      <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem' }}>{m.message}</p>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        value={m.status}
                        onChange={async (e) => {
                          await api.adminUpdateMessageStatus(m.id, e.target.value);
                          loadContent();
                        }}
                      >
                        <option value="NEW">NEW</option>
                        <option value="READ">READ</option>
                        <option value="RESOLVED">RESOLVED</option>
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
