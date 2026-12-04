import { Link } from 'react-router-dom';
import { FiArrowRight, FiHeart, FiAward, FiUsers } from 'react-icons/fi';
import { useStorefront } from '../context/StorefrontContext';
import './InfoPages.css';

export default function AboutPage() {
  const { settings } = useStorefront();

  return (
    <div className="info-page">
      <div className="shop-hero-banner">
        <div className="container">
          <span className="section-eyebrow">Our Heritage Kitchen</span>
          <h1>About {settings.business_name || 'The Pickle Jar'}</h1>
          <p>{settings.tagline || 'Royal Taste. Your Spice. Your Price.'}</p>
        </div>
      </div>

      <div className="container info-page-body">
        <div className="card about-story-card">
          <div className="about-story-grid">
            <img
              src="/images/products/chicken-pickle.webp"
              alt="Homemade Andhra Pickle Preparation"
              className="about-story-img"
            />
            <div className="about-story-content">
              <span className="section-eyebrow">Born From Family Tradition</span>
              <h2>Homemade Andhra Flavours, Crafted With Love</h2>
              <blockquote className="about-quote">
                “{settings.about_story ||
                  'At The Pickle Jar, every recipe carries the warmth of home, the richness of traditional spices and the love of homemade cooking. We bring authentic Andhra flavours straight to your dining table.'}”
              </blockquote>
              <p>
                Every jar of pickle and every freshly prepared curry at The Pickle Jar begins in a
                homestyle kitchen — selecting tender cuts, sun-drying Guntur red chillies, roasting
                whole fenugreek and mustard, and simmering patiently in pure cold-pressed oils.
              </p>
              <p>
                Unlike mass-produced factory foods, we prepare our pickles in small batches and cook
                our non-veg curries fresh to order so the aroma of roasted curry leaves and crushed
                garlic greets you the moment you open the lid.
              </p>
              <div className="about-cta-row">
                <Link to="/shop/pickles" className="btn btn-primary">
                  Explore Pickles <FiArrowRight />
                </Link>
                <Link to="/shop/curries" className="btn btn-outline">
                  Explore Curries
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="grid-3" style={{ marginTop: '2.5rem' }}>
          <div className="card info-pillar">
            <FiHeart className="pillar-icon" />
            <h3>Homestyle Care</h3>
            <p>
              Prepared in clean, dedicated home-style batches without artificial colours or synthetic taste enhancers.
            </p>
          </div>
          <div className="card info-pillar">
            <FiAward className="pillar-icon" />
            <h3>Authentic Andhra Spices</h3>
            <p>
              From tangy coastal gongura to fiery Guntur chillies, every spice blend is ground fresh for deep flavour.
            </p>
          </div>
          <div className="card info-pillar">
            <FiUsers className="pillar-icon" />
            <h3>Made for Family Tables</h3>
            <p>
              Whether it is a weekday lunch with hot steamed rice or a festive Sunday feast, The Pickle Jar completes the meal.
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: '2.25rem' }}>
          <div className="card info-pillar">
            <h3>Storage & Care Instructions</h3>
            <p style={{ marginBottom: '0.75rem' }}>
              Our products are crafted using traditional methods without any artificial preservatives or colours:
            </p>
            <ul style={{ paddingLeft: '1.2rem', margin: 0, lineHeight: 1.7, color: 'var(--rr-brown-muted)' }}>
              <li>Ensure all pieces are submerged in oil to block moisture and preserve quality, flavour, and shelf life.</li>
              <li>Always use a dry spoon when handling pickles to prevent moisture.</li>
              <li>Refrigerate (do not freeze) for a longer shelf life and to slow natural fermentation.</li>
              <li>Open the pack upon arrival and transfer to an airtight container away from direct sunlight, warmth, or moisture.</li>
              <li>Packets may puff slightly during natural fermentation; open promptly upon delivery.</li>
            </ul>
          </div>

          <div className="card info-pillar">
            <h3>Courier Charges (Minimum 2 kgs)</h3>
            <p style={{ marginBottom: '0.75rem' }}>
              Standard courier shipping rates for packed pickle & spice powder orders (minimum 2 kg):
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--rr-border)', paddingBottom: '0.45rem' }}>
                <span>Anywhere in Andhra Pradesh</span>
                <strong>₹100 per kg</strong>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--rr-border)', paddingBottom: '0.45rem' }}>
                <span>Anywhere in Telangana</span>
                <strong>₹120 per kg</strong>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--rr-border)', paddingBottom: '0.45rem' }}>
                <span>Rest of India</span>
                <strong>₹150 per kg</strong>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>US, UK, Europe, Australia & Middle East</span>
                <strong>Contact us</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
