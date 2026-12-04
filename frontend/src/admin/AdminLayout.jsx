import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiBox,
  FiShoppingCart,
  FiUsers,
  FiBarChart2,
  FiTag,
  FiTruck,
  FiMessageSquare,
  FiSettings,
  FiLogOut,
  FiExternalLink,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import PickleJarIcon from '../components/PickleJarIcon';
import './Admin.css';

export default function AdminLayout() {
  const { admin, authReady, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (authReady && !admin) {
      navigate('/admin/login');
    }
  }, [authReady, admin, navigate]);

  if (!authReady || !admin) {
    return <div className="spinner-center">Verifying supplier session...</div>;
  }

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div>
          <div className="admin-brand">
            <span className="brand-emblem">
              <PickleJarIcon size={24} />
            </span>
            <div>
              <h2>THE PICKLE JAR</h2>
              <span>Supplier Portal</span>
            </div>
          </div>

          <nav className="admin-nav">
            <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiGrid /> Dashboard
            </NavLink>
            <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiPackage /> Product Management
            </NavLink>
            <NavLink to="/admin/categories" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiLayers /> Categories
            </NavLink>
            <NavLink to="/admin/inventory" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiBox /> Inventory Management
            </NavLink>
            <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiShoppingCart /> Orders
            </NavLink>
            <NavLink to="/admin/customers" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiUsers /> Customers
            </NavLink>
            <NavLink to="/admin/analytics" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiBarChart2 /> Sales Analytics
            </NavLink>
            <NavLink to="/admin/offers" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiTag /> Coupons and Offers
            </NavLink>
            <NavLink to="/admin/delivery" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiTruck /> Delivery Management
            </NavLink>
            <NavLink to="/admin/whatsapp" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiMessageSquare /> WhatsApp Notifications
            </NavLink>
            <NavLink to="/admin/settings" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')} onClick={closeSidebar}>
              <FiSettings /> Business Settings
            </NavLink>
          </nav>
        </div>

        <div className="admin-sidebar-foot">
          <Link to="/" className="admin-nav-link">
            <FiExternalLink /> View Storefront
          </Link>
          <button
            type="button"
            className="admin-nav-link"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'var(--rr-danger)' }}
            onClick={() => {
              logoutAdmin();
              navigate('/admin/login');
            }}
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="icon-btn admin-mobile-toggle"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle supplier sidebar"
            >
              {sidebarOpen ? <FiX /> : <FiMenu />}
            </button>
            <strong>Supplier Portal • {admin.full_name}</strong>
          </div>
          <span className="badge badge-gold">{admin.role}</span>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
