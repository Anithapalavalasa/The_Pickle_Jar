import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useStorefront } from './StorefrontContext';
import { useAuth } from './AuthContext';
import { api } from '../services/api';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'rr_cart_items_v2';
const COUPON_STORAGE_KEY = 'rr_applied_coupon_v1';

export function buildCartKey(variantId, spiceLevel = 'Spicy') {
  return `${variantId}::${spiceLevel || 'Spicy'}`;
}

export function computeEffectiveUnitPrice(product, variant, spiceLevel) {
  const basePrice = Number(variant?.price || 0);
  const discountPct = Math.min(90, Math.max(0, Number(product?.discount_percent || 0)));
  const discountedBase = basePrice * (1 - discountPct / 100);
  const extraMap = product?.spiceExtraCharges || {};
  const spiceExtra = product?.spice_customization_enabled
    ? Math.max(0, Number(extraMap[spiceLevel] || 0))
    : 0;
  return {
    basePrice,
    discountPct,
    spiceExtra,
    unitPrice: Number((discountedBase + spiceExtra).toFixed(2)),
  };
}

export function CartProvider({ children }) {
  const { settings } = useStorefront();
  const { customer } = useAuth();

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [coupon, setCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(COUPON_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
    if (customer) {
      api.syncDbCart(items).catch(() => {});
    }
  }, [items, customer]);

  useEffect(() => {
    try {
      if (coupon) {
        localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(coupon));
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  }, [coupon]);

  const addToCart = useCallback(
    (product, variant, quantity = 1, selectedSpiceLevel = null) => {
      const availStock = variant?.available_stock ?? variant?.stock_qty ?? 1;
      if (!product?.is_available || !variant?.is_available || Number(availStock) <= 0) {
        showToast('This item is currently out of stock.');
        return;
      }

      const spice =
        selectedSpiceLevel ||
        product.default_spice_level ||
        product.spice_level ||
        'Spicy';
      const cartKey = buildCartKey(variant.id, spice);
      const { unitPrice, spiceExtra, discountPct, basePrice } = computeEffectiveUnitPrice(
        product,
        variant,
        spice
      );

      setItems((prev) => {
        const idx = prev.findIndex((i) => (i.cartKey || buildCartKey(i.variantId, i.selectedSpiceLevel)) === cartKey);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            price: unitPrice,
            spiceExtraCharge: spiceExtra,
            quantity: Math.min(50, updated[idx].quantity + quantity),
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartKey,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl: product.image_url,
            categorySlug: product.category_slug,
            variantId: variant.id,
            variantLabel: variant.label,
            selectedSpiceLevel: spice,
            spiceExtraCharge: spiceExtra,
            basePrice,
            discountPercent: discountPct,
            price: unitPrice,
            quantity,
          },
        ];
      });

      showToast(`Added ${product.name} (${variant.label}, ${spice}) to cart`);
    },
    [showToast]
  );

  const updateQuantity = useCallback((cartKeyOrVariantId, quantity) => {
    const matchItem = (i) =>
      i.cartKey === cartKeyOrVariantId || i.variantId === cartKeyOrVariantId;

    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => !matchItem(i)));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        matchItem(i) ? { ...i, quantity: Math.min(50, quantity) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((cartKeyOrVariantId) => {
    setItems((prev) =>
      prev.filter(
        (i) => i.cartKey !== cartKeyOrVariantId && i.variantId !== cartKeyOrVariantId
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCoupon(null);
  }, []);

  const subtotal = useMemo(
    () => Number(items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!coupon || subtotal <= 0) return 0;
    return Math.min(Number(coupon.discountAmount || 0), subtotal);
  }, [coupon, subtotal]);

  const deliveryCharge = useMemo(() => {
    if (items.length === 0) return 0;
    const afterDiscount = Math.max(0, subtotal - discountAmount);
    const threshold = Number(settings.free_delivery_threshold ?? 999);
    const charge = Number(settings.delivery_charge ?? 60);
    return afterDiscount >= threshold ? 0 : charge;
  }, [items.length, subtotal, discountAmount, settings]);

  const finalTotal = useMemo(
    () => Number((Math.max(0, subtotal - discountAmount) + deliveryCharge).toFixed(2)),
    [subtotal, discountAmount, deliveryCharge]
  );

  const applyCouponCode = async (code) => {
    const res = await api.validateCoupon(code, subtotal);
    setCoupon({
      code: res.code,
      discountAmount: res.discountAmount,
      description: res.description,
    });
    return res;
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        coupon,
        discountAmount,
        deliveryCharge,
        finalTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCouponCode,
        removeCoupon,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && <div className="toast-banner">{toast}</div>}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
