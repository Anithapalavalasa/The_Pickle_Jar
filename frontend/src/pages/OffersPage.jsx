import { Link } from 'react-router-dom';
import { FiArrowRight, FiCopy, FiTag } from 'react-icons/fi';
import { useStorefront } from '../context/StorefrontContext';
import { useCart } from '../context/CartContext';
import './InfoPages.css';

export default function OffersPage() {
  const { banners, activeCoupons, settings } = useStorefront();
  const { showToast } = useCart();

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Copied coupon code ${code}! Apply it in your cart.`);
  };

  return (
    <div className="info-page">
      <div className="shop-hero-banner">
        <div className="container">
          <span className="section-eyebrow">Royal Savings & Specials</span>
          <h1>Coupons & Promotional Offers</h1>
          <p>
            Enjoy special festive savings and free delivery on orders above ₹
            {Number(settings.free_delivery_threshold || 999).toFixed(0)}.
          </p>
        </div>
      </div>

      <div className="container info-page-body">
        {banners.length > 0 && (
          <section style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.15rem' }}>Featured Promotions</h2>
            <div className="grid-2">
              {banners.map((b) => (
                <div key={b.id} className="card" style={{ padding: '1.6rem' }}>
                  {b.badge_text && <span className="badge badge-gold">{b.badge_text}</span>}
                  <h3 style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>{b.title}</h3>
                  <p className="muted-text" style={{ marginBottom: '1.1rem' }}>
                    {b.subtitle}
                  </p>
                  <Link to={b.cta_link || '/shop'} className="btn btn-primary btn-sm">
                    {b.cta_text || 'Shop Now'} <FiArrowRight />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 style={{ fontSize: '2rem', marginBottom: '1.15rem' }}>Active Coupon Codes</h2>
          {activeCoupons.length === 0 ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
              <p className="muted-text">
                No active coupon codes right now. Subscribe to our newsletter for upcoming offers!
              </p>
            </div>
          ) : (
            <div className="grid-3">
              {activeCoupons.map((c) => (
                <div
                  key={c.code}
                  className="card"
                  style={{
                    padding: '1.5rem',
                    border: '1.5px dashed var(--rr-gold-dark)',
                    background: 'linear-gradient(135deg, #fffdf9, var(--rr-cream))',
                  }}
                >
                  <span className="badge badge-maroon">
                    <FiTag />{' '}
                    {c.discount_type === 'PERCENT'
                      ? `${Number(c.discount_value).toFixed(0)}% OFF`
                      : `₹${Number(c.discount_value).toFixed(0)} OFF`}
                  </span>
                  <h3 style={{ fontSize: '1.7rem', margin: '0.75rem 0 0.3rem' }}>{c.code}</h3>
                  <p className="muted-text" style={{ minHeight: '2.6rem' }}>
                    {c.description ||
                      `Valid on orders above ₹${Number(c.min_order_amount).toFixed(0)}.`}
                  </p>
                  <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem' }}>
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={() => copyCode(c.code)}
                    >
                      <FiCopy /> Copy Code
                    </button>
                    <Link to="/shop" className="btn btn-outline btn-sm">
                      Order Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
