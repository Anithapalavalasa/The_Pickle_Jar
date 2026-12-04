import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { StorefrontProvider } from './context/StorefrontContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import OffersPage from './pages/OffersPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import TrackOrderPage from './pages/TrackOrderPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';

import AdminLoginPage from './admin/AdminLoginPage';
import AdminLayout from './admin/AdminLayout';
import AdminDashboardPage from './admin/AdminDashboardPage';
import AdminProductsPage from './admin/AdminProductsPage';
import AdminCategoriesPage from './admin/AdminCategoriesPage';
import AdminInventoryPage from './admin/AdminInventoryPage';
import AdminOrdersPage from './admin/AdminOrdersPage';
import AdminCustomersPage from './admin/AdminCustomersPage';
import AdminAnalyticsPage from './admin/AdminAnalyticsPage';
import AdminContentPage from './admin/AdminContentPage';
import AdminDeliveryPage from './admin/AdminDeliveryPage';
import AdminWhatsAppPage from './admin/AdminWhatsAppPage';
import AdminSettingsPage from './admin/AdminSettingsPage';

function StorefrontLayout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StorefrontProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Consumer Website Routes */}
              <Route element={<StorefrontLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route
                  path="/shop/pickles"
                  element={<ShopPage defaultCategory="non-veg-pickles" />}
                />
                <Route
                  path="/shop/curries"
                  element={<ShopPage defaultCategory="non-veg-curries" />}
                />
                <Route
                  path="/shop/spices"
                  element={<ShopPage defaultCategory="spices-and-powders" />}
                />
                <Route
                  path="/shop/best-sellers"
                  element={<ShopPage defaultBestSeller={true} />}
                />
                <Route path="/offers" element={<OffersPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route
                  path="/order-confirmation/:orderNumber"
                  element={<OrderConfirmationPage />}
                />
                <Route path="/track-order" element={<TrackOrderPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Separate Supplier / Admin Portal Routes */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="inventory" element={<AdminInventoryPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
                <Route path="offers" element={<AdminContentPage />} />
                <Route path="content" element={<AdminContentPage />} />
                <Route path="delivery" element={<AdminDeliveryPage />} />
                <Route path="whatsapp" element={<AdminWhatsAppPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </StorefrontProvider>
    </BrowserRouter>
  );
}
