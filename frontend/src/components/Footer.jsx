import { Link } from 'react-router-dom';
import {
  FiMapPin,
  FiPhone,
  FiMail,
  FiClock,
  FiInstagram,
  FiFacebook,
  FiYoutube,
} from 'react-icons/fi';
import { useStorefront } from '../context/StorefrontContext';
import PickleJarIcon from './PickleJarIcon';
import './Footer.css';

export default function Footer() {
  const { settings } = useStorefront();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand-head">
            <span className="footer-crown">
              <PickleJarIcon size={24} />
            </span>
            <div>
              <h3 style={{ letterSpacing: '0.05em' }}>
                {(settings.business_name || 'THE PICKLE JAR').toUpperCase()}
              </h3>
              <p className="footer-tagline">
                {settings.tagline || 'Royal Taste. Your Spice. Your Price.'}
              </p>
            </div>
          </div>
          <p className="footer-desc">
            Homemade Andhra-style non-vegetarian pickles and freshly prepared homestyle curries
            crafted in small batches with traditional spices and pure cold-pressed oils.
          </p>
          <div className="footer-socials">
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noreferrer" aria-label="Instagram">
                <FiInstagram />
              </a>
            )}
            {settings.facebook_url && (
              <a href={settings.facebook_url} target="_blank" rel="noreferrer" aria-label="Facebook">
                <FiFacebook />
              </a>
            )}
            {settings.youtube_url && (
              <a href={settings.youtube_url} target="_blank" rel="noreferrer" aria-label="YouTube">
                <FiYoutube />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4>Explore Menu</h4>
          <ul className="footer-links">
            <li><Link to="/shop/pickles">Non-Veg Pickles</Link></li>
            <li><Link to="/shop/curries">Fresh Non-Veg Curries</Link></li>
            <li><Link to="/shop/spices">Spices & Powders</Link></li>
            <li><Link to="/shop">All Signature Dishes</Link></li>
            <li><Link to="/track-order">Track Your Order</Link></li>
          </ul>
        </div>

        <div>
          <h4>The Pickle Jar</h4>
          <ul className="footer-links">
            <li><Link to="/about">Our Kitchen Story</Link></li>
            <li><Link to="/contact">Contact & Bulk Orders</Link></li>
            <li><Link to="/admin/login">Kitchen Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4>Contact Details</h4>
          <ul className="footer-contact">
            <li>
              <FiMapPin />
              <span>{settings.business_address || 'Andhra Pradesh'}</span>
            </li>
            <li>
              <FiPhone />
              <span>
                {settings.contact_phone || 'Configure phone in Admin Settings'}
              </span>
            </li>
            <li>
              <FiMail />
              <span>{settings.contact_email || 'orders@thepicklejar.example'}</span>
            </li>
            <li>
              <FiClock />
              <span>{settings.business_hours || 'Mon - Sun: 9:00 AM - 9:00 PM'}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>
            © {new Date().getFullYear()} {settings.business_name || 'The Pickle Jar'}. All rights reserved.
          </p>
          <p className="footer-slogan">{settings.tagline || 'Royal Taste. Your Spice. Your Price.'}</p>
        </div>
      </div>
    </footer>
  );
}
