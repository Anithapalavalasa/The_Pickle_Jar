import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiArrowRight,
  FiAward,
  FiCheckCircle,
  FiHeart,
  FiInstagram,
  FiPackage,
  FiShield,
  FiStar,
  FiTag,
} from 'react-icons/fi';
import { FaCrown, FaMortarPestle, FaPepperHot } from 'react-icons/fa';
import { api } from '../services/api';
import { useStorefront } from '../context/StorefrontContext';
import ProductCard from '../components/ProductCard';
import PickleJarIcon from '../components/PickleJarIcon';
import './HomePage.css';

export default function HomePage() {
  const { settings, banners, testimonials } = useStorefront();
  const [pickles, setPickles] = useState([]);
  const [curries, setCurries] = useState([]);
  const [spices, setSpices] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [activeHomeCategory, setActiveHomeCategory] = useState('all');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({ type: '', text: '' });
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getProducts();
        if (!active) return;
        const all = res.products || [];
        setBestSellers(all.filter((p) => p.is_best_seller).slice(0, 4));
        setPickles(all.filter((p) => p.category_slug === 'non-veg-pickles'));
        setCurries(all.filter((p) => p.category_slug === 'non-veg-curries'));
        setSpices(all.filter((p) => p.category_slug === 'spices-and-powders'));
      } catch {
        // Handled cleanly with empty state if backend not running
      } finally {
        if (active) setLoadingProducts(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNewsletter(true);
    setNewsletterStatus({ type: '', text: '' });
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterStatus({ type: 'success', text: res.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({ type: 'error', text: err.message });
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-bg-wrap">
          <img
            src={settings.hero_image_url || '/images/hero-andhra-chicken-pickle.jpg'}
            alt="Authentic Homemade Andhra Chicken Pickle by The Pickle Jar"
            className="hero-bg-img"
          />
          <div className="hero-overlay" />
        </div>

        <div className="container hero-content">
          <div className="hero-text-box">
            <span className="hero-eyebrow">
              <PickleJarIcon size={18} /> {settings.tagline || 'Royal Taste. Your Spice. Your Price.'}
            </span>
            <h1 className="hero-title">
              {settings.hero_headline || 'Experience the Royal Taste of Andhra!'}
            </h1>
            <p className="hero-subtitle">
              {settings.hero_subtitle ||
                'Authentic Pickles and Traditional Non-Veg Delights, Made with Love.'}
            </p>
            <div className="hero-cta-group">
              <Link to="/shop/pickles" className="btn btn-gold btn-lg">
                Explore Our Pickles <FiArrowRight />
              </Link>
              <Link to="/shop" className="btn btn-outline-light btn-lg">
                Order Now
              </Link>
            </div>
            <div className="hero-trust-row">
              <span><FiCheckCircle /> Authentic Andhra Flavours Without Emptying Your Wallet!</span>
              <span><FiCheckCircle /> Customizable Spice Levels</span>
              <span><FiCheckCircle /> Freshly Cooked Curries & Fry</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOTIONAL BANNERS */}
      {banners.length > 0 && (
        <section className="promo-strip">
          <div className="container promo-grid">
            {banners.map((banner) => (
              <div key={banner.id} className="promo-banner-card">
                <div>
                  {banner.badge_text && (
                    <span className="badge badge-gold">{banner.badge_text}</span>
                  )}
                  <h3>{banner.title}</h3>
                  {banner.subtitle && <p>{banner.subtitle}</p>}
                </div>
                <Link to={banner.cta_link || '/shop'} className="btn btn-primary btn-sm">
                  {banner.cta_text || 'Shop Now'} <FiArrowRight />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* INTERACTIVE CATEGORY SWITCHER BAR */}
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <div
            className="card"
            style={{
              padding: '1rem 1.25rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.85rem',
            }}
          >
            <div>
              <strong style={{ color: 'var(--rr-maroon)', fontSize: '1.05rem' }}>
                Explore Our Full Menu ({pickles.length + curries.length + spices.length} Specialties)
              </strong>
            </div>
            <div className="category-tabs" role="group" aria-label="Filter homepage menu by category">
              <button
                type="button"
                className={`cat-tab ${activeHomeCategory === 'all' ? 'active' : ''}`}
                onClick={() => setActiveHomeCategory('all')}
              >
                All Products ({pickles.length + curries.length + spices.length})
              </button>
              <button
                type="button"
                className={`cat-tab ${activeHomeCategory === 'non-veg-pickles' ? 'active' : ''}`}
                onClick={() => setActiveHomeCategory('non-veg-pickles')}
              >
                Pickles ({pickles.length})
              </button>
              <button
                type="button"
                className={`cat-tab ${activeHomeCategory === 'spices-and-powders' ? 'active' : ''}`}
                onClick={() => setActiveHomeCategory('spices-and-powders')}
              >
                Spices & Powders ({spices.length})
              </button>
              <button
                type="button"
                className={`cat-tab ${activeHomeCategory === 'non-veg-curries' ? 'active' : ''}`}
                onClick={() => setActiveHomeCategory('non-veg-curries')}
              >
                Curries & Fry ({curries.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: AUTHENTIC HOMEMADE PICKLES */}
      {(activeHomeCategory === 'all' || activeHomeCategory === 'non-veg-pickles') && (
        <section className="section" id="pickles-section">
          <div className="container">
            <div className="section-split-head">
              <div>
                <span className="section-eyebrow">Category 1 • Small-Batch Glass Jars</span>
                <h2 className="section-title">Authentic Homemade Pickles ({pickles.length})</h2>
                <p className="section-subtitle">
                  Chicken, Boneless Chicken, Natukodi, Prawns, Mutton, Mutton Keema, Rohu, Bass, Koramenu, Anchovies & Organic Crab Pickles in 1kg, 500g, and 250g packs.
                </p>
              </div>
              <Link to="/shop/pickles" className="btn btn-outline">
                View All Pickles <FiArrowRight />
              </Link>
            </div>
            {loadingProducts ? (
              <div className="spinner-center">Loading homemade pickles...</div>
            ) : pickles.length > 0 ? (
              <div className="grid-4">
                {pickles.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="empty-home-note">
                No pickle products available right now.
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 2: SPICES AND POWDERS */}
      {(activeHomeCategory === 'all' || activeHomeCategory === 'spices-and-powders') && (
        <section className="section section-alt" id="spices-section">
          <div className="container">
            <div className="section-split-head">
              <div>
                <span className="section-eyebrow">Category 2 • Stone-Ground Andhra Podis & Chillies</span>
                <h2 className="section-title">Spices & Powders ({spices.length})</h2>
                <p className="section-subtitle">
                  Kandi Podi, Karappodi, Groundnut, Sesame, Curry Leaf, Garlic, Bitter Gourd, Drumstick Leaves, Dry Ginger, Shrimp & Chilli Powders in 1kg, 500g, and 250g packs.
                </p>
              </div>
              <Link to="/shop/spices" className="btn btn-outline">
                View All Spices & Powders <FiArrowRight />
              </Link>
            </div>
            <div className="grid-4">
              {spices.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: TRADITIONAL ANDHRA NON-VEG DELIGHTS */}
      {(activeHomeCategory === 'all' || activeHomeCategory === 'non-veg-curries') && (
        <section className="section" id="curries-section">
          <div className="container">
            <div className="section-split-head">
              <div>
                <span className="section-eyebrow">Category 3 • Fresh Curries & Fry</span>
                <h2 className="section-title">Traditional Andhra Non-Veg Delights ({curries.length})</h2>
                <p className="section-subtitle">
                  Half & Full portions freshly cooked to order — Chicken, Mutton, Prawn, Crab, and Chepala Pulusu.
                </p>
              </div>
              <Link to="/shop/curries" className="btn btn-outline">
                View All Curries & Fry <FiArrowRight />
              </Link>
            </div>
            <div className="grid-4">
              {curries.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CUSTOMIZED TO YOUR TASTE */}
      <section className="section section-cream-warm">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow"><FaPepperHot /> Customized to Your Taste</span>
            <h2 className="section-title">Love mild flavours or extra spicy food? Choose the spice level you enjoy!</h2>
            <p className="section-subtitle">
              Select your ideal heat level on every pickle and curry before adding to cart.
            </p>
          </div>
          <div className="grid-4">
            <div className="feature-box card spice-showcase-card">
              <div className="feature-icon"><FaPepperHot /></div>
              <h3>Mild</h3>
              <p>Gentle warmth highlighting garlic, curry leaves, and roasted coriander — great for mild palates.</p>
            </div>
            <div className="feature-box card spice-showcase-card">
              <div className="feature-icon"><FaPepperHot /><FaPepperHot /></div>
              <h3>Medium</h3>
              <p>Balanced everyday homestyle Andhra heat paired with aromatic roasted spices.</p>
            </div>
            <div className="feature-box card spice-showcase-card">
              <div className="feature-icon"><FaPepperHot /><FaPepperHot /></div>
              <h3>Spicy</h3>
              <p>Signature coastal Andhra punch with vibrant sun-dried Guntur chillies.</p>
            </div>
            <div className="feature-box card spice-showcase-card">
              <div className="feature-icon"><FaPepperHot /><FaPepperHot /><FaPepperHot /></div>
              <h3>Extra Spicy</h3>
              <p>Bold, fiery Teja chilli & cracked pepper heat crafted for true spice lovers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BUDGET-FRIENDLY DELIGHTS */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow"><FiTag /> Budget-Friendly Delights</span>
            <h2 className="section-title">Enjoy authentic homemade Andhra food at prices that make everyone happy!</h2>
            <p className="section-subtitle">
              Authentic Andhra Flavours Without Emptying Your Wallet! Transparent weight and portion pricing with zero hidden charges.
            </p>
          </div>
          <div className="grid-3">
            <div className="feature-box card">
              <div className="feature-icon"><FiTag /></div>
              <h3>Delicious Food at Affordable Prices</h3>
              <p>Flexible 250g, 500g, and 1kg pickle packs plus Half & Full curry portions tailored to every budget.</p>
            </div>
            <div className="feature-box card">
              <div className="feature-icon"><FiHeart /></div>
              <h3>Homemade Taste, Honest Prices</h3>
              <p>Direct from our home-style kitchen to your dining table with no middlemen markups.</p>
            </div>
            <div className="feature-box card">
              <div className="feature-icon"><FiAward /></div>
              <h3>More Taste, More Happiness, Less Spending</h3>
              <p>Enjoy combo deals, festival coupons, and free delivery above ₹{Number(settings.free_delivery_threshold || 999).toFixed(0)}.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="section">
        <div className="container">
          <div className="section-split-head">
            <div>
              <span className="section-eyebrow">Customer Favourites</span>
              <h2 className="section-title">Royal Best Sellers</h2>
              <p className="section-subtitle">
                Our most ordered Andhra non-vegetarian pickles and homestyle curries loved across dining tables.
              </p>
            </div>
            <Link to="/shop/best-sellers" className="btn btn-outline">
              Explore Best Sellers <FiArrowRight />
            </Link>
          </div>
          <div className="grid-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE THE PICKLE JAR */}
      <section className="section section-cream-warm">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">The Pickle Jar Promise</span>
            <h2 className="section-title">Why Choose The Pickle Jar?</h2>
          </div>
          <div className="grid-4">
            <div className="feature-box card">
              <div className="feature-icon"><FaMortarPestle /></div>
              <h3>Traditional Spice Craft</h3>
              <p>Whole Guntur chillies, coriander, and fenugreek are sun-dried and stone-roasted fresh for every batch.</p>
            </div>
            <div className="feature-box card">
              <div className="feature-icon"><FiHeart /></div>
              <h3>100% Homemade Kitchen</h3>
              <p>Prepared in small home-style batches with care, cleanliness, and zero artificial colours.</p>
            </div>
            <div className="feature-box card">
              <div className="feature-icon"><FiShield /></div>
              <h3>Pure Cold-Pressed Oils</h3>
              <p>We slow-cook our pickles in pure groundnut and sesame oil for authentic aroma and richness.</p>
            </div>
            <div className="feature-box card">
              <div className="feature-icon"><FiPackage /></div>
              <h3>Leak-Proof Packaging</h3>
              <p>Hygienically sealed jars and sturdy containers ensure your order arrives neat and flavour-locked.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Loved By Families</span>
            <h2 className="section-title">Customer Reviews</h2>
          </div>
          <div className="grid-4">
            {(testimonials.length > 0 ? testimonials : [
              {
                id: 't1',
                customer_name: 'Srinivas Rao',
                location: 'Hyderabad',
                rating: 5,
                comment: 'Authentic coastal Andhra taste with customizable spice levels!',
              },
            ]).map((rev) => (
              <article key={rev.id} className="review-card card">
                <div className="review-stars">
                  {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                    <FiStar key={i} className="star-icon" />
                  ))}
                </div>
                <p className="review-quote">“{rev.comment}”</p>
                <div className="review-author">
                  <strong>{rev.customer_name}</strong>
                  {rev.location && <span>{rev.location}</span>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL BRAND BANNER */}
      <section className="brand-promise-strip">
        <div className="container brand-promise-inner">
          <PickleJarIcon size={34} className="promise-crown" />
          <h2>THE PICKLE JAR – ROYAL TASTE. YOUR SPICE. YOUR PRICE.</h2>
          <Link to="/shop" className="btn btn-gold">
            Start Ordering Now <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* INSTAGRAM / SOCIAL GALLERY */}
      <section className="section">
        <div className="container">
          <div className="section-split-head">
            <div>
              <span className="section-eyebrow"><FiInstagram /> Kitchen Diaries</span>
              <h2 className="section-title">Fresh From Our Kitchen</h2>
            </div>
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <FiInstagram /> Follow @ThePickleJar
              </a>
            )}
          </div>
          <div className="social-gallery-grid">
            <img src="/images/products/chicken-pickle.webp" alt="Chicken Pickle" />
            <img src="/images/products/prawn-pickle.webp" alt="Prawn Pickle" />
            <img src="/images/products/andhra-chicken-curry.webp" alt="Andhra Chicken Curry" />
            <img src="/images/products/crab-fry.webp" alt="Crab Fry" />
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="newsletter-section">
        <div className="container newsletter-box">
          <div>
            <span className="badge badge-gold"><FiPackage /> Royal Kitchen Club</span>
            <h2>Get Fresh Batch Alerts & Budget-Friendly Offers</h2>
            <p>
              Subscribe to receive updates when weekend special curries and festival coupons open.
            </p>
          </div>
          <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
            <div className="newsletter-input-row">
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
              />
              <button
                type="submit"
                className="btn btn-gold"
                disabled={submittingNewsletter}
              >
                {submittingNewsletter ? 'Joining...' : 'Subscribe'}
              </button>
            </div>
            {newsletterStatus.text && (
              <p className={`newsletter-msg ${newsletterStatus.type}`}>
                {newsletterStatus.text}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
