import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const StorefrontContext = createContext(null);

const DEFAULT_SETTINGS = {
  business_name: 'THE PICKLE JAR',
  tagline: 'Royal Taste. Your Spice. Your Price.',
  hero_headline: 'Experience the Royal Taste of Andhra!',
  hero_subtitle: 'Authentic Pickles and Traditional Non-Veg Delights, Made with Love.',
  hero_image_url: '/images/hero-andhra-chicken-pickle.jpg',
  about_story:
    'At The Pickle Jar, every recipe carries the warmth of home, the richness of traditional spices and the love of homemade cooking. We bring authentic Andhra flavours straight to your dining table.',
  contact_phone: '',
  whatsapp_number: '918919585118',
  contact_email: 'orders@thepicklejar.example',
  business_address: 'Andhra Pradesh',
  business_hours: 'Mon - Sun: 9:00 AM - 9:00 PM',
  instagram_url: 'https://instagram.com/',
  facebook_url: 'https://facebook.com/',
  youtube_url: 'https://youtube.com/',
  delivery_charge: 60,
  free_delivery_threshold: 999,
  min_order_amount: 250,
  store_is_open: 1,
  store_closed_message: '',
};

export function StorefrontProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [banners, setBanners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      if (data.settings && Object.keys(data.settings).length > 0) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
      setBanners(data.banners || []);
      setTestimonials(data.testimonials || []);
      setActiveCoupons(data.activeCoupons || []);
    } catch {
      // Keep graceful defaults when backend or DB isn't connected yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  return (
    <StorefrontContext.Provider
      value={{
        settings,
        banners,
        testimonials,
        activeCoupons,
        loading,
        refreshStorefront,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  return useContext(StorefrontContext);
}
