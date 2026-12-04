import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiSearch,
  FiShoppingBag,
  FiMenu,
  FiX,
  FiMapPin,
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useStorefront } from '../context/StorefrontContext';
import PickleJarIcon from './PickleJarIcon';
import './Navbar.css';

export default function Navbar() {
  const { itemCount } = useCart();
  const { settings } = useStorefront();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const closeAll = () => {
    setMobileOpen(false);
    setSearchOpen(false);
  };

  return (
    <header className="site-header">
      {!settings.store_is_open ? (
        <div className="top-announcement top-announcement-paused">
          {settings.store_closed_message ||
            'Orders are temporarily paused while we prepare a fresh batch.'}
        </div>
      ) : (
        <div className="top-announcement">
          <span>{settings.tagline || 'Royal Taste. Your Spice. Your Price.'}</span>
          <span className="announcement-divider">•</span>
          <span>
            Free delivery on orders above ₹{Number(settings.free_delivery_threshold || 999).toFixed(0)}
          </span>
          <span className="announcement-divider">•</span>
          <span>Code: <strong>ROYAL10</strong> for 10% off</span>
        </div>
      )}

      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeAll}>
          <span className="brand-emblem">
            <PickleJarIcon size={24} />
          </span>
          <span className="brand-text">
            <span className="brand-name" style={{ letterSpacing: '0.06em' }}>
              {(settings.business_name || 'THE PICKLE JAR').toUpperCase()}
            </span>
            <span className="brand-sub">Authentic Andhra Kitchen</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Home
          </NavLink>
          <NavLink
            to="/shop"
            end
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            All Products
          </NavLink>
          <NavLink
            to="/shop/pickles"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Pickles
          </NavLink>
          <NavLink
            to="/shop/curries"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Curries & Fry
          </NavLink>
          <NavLink
            to="/shop/spices"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Spices & Powders
          </NavLink>
          <NavLink
            to="/shop/best-sellers"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Best Sellers
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Contact
          </NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Search products"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <FiSearch />
          </button>

          <Link to="/track-order" className="icon-btn hide-sm" title="Track Order" aria-label="Track Order">
            <FiMapPin />
          </Link>

          <Link to="/cart" className="icon-btn cart-btn" aria-label="Shopping cart">
            <FiShoppingBag />
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="search-bar-dropdown">
          <form className="container search-form" onSubmit={handleSearchSubmit}>
            <FiSearch className="search-form-icon" />
            <input
              type="text"
              placeholder="Search Gongura Chicken Pickle, Mutton Fry, Prawns Pickle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-nav">
            <NavLink to="/" end onClick={closeAll}>Home</NavLink>
            <NavLink to="/shop/pickles" onClick={closeAll}>Shop Pickles</NavLink>
            <NavLink to="/shop/curries" onClick={closeAll}>Non-Veg Curries</NavLink>
            <NavLink to="/shop/spices" onClick={closeAll}>Spices & Powders</NavLink>
            <NavLink to="/shop/best-sellers" onClick={closeAll}>Best Sellers</NavLink>
            <NavLink to="/shop" onClick={closeAll}>All Menu</NavLink>
            <NavLink to="/track-order" onClick={closeAll}>Track Order</NavLink>
            <NavLink to="/about" onClick={closeAll}>About Us</NavLink>
            <NavLink to="/contact" onClick={closeAll}>Contact</NavLink>
            <NavLink to="/cart" onClick={closeAll}>Cart ({itemCount})</NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
