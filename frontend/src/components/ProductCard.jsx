import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingBag, FiEye, FiStar } from 'react-icons/fi';
import { FaPepperHot } from 'react-icons/fa';
import { useCart, computeEffectiveUnitPrice } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const variants = product.variants || [];
  const spiceOptions =
    product.spiceOptions?.length > 0
      ? product.spiceOptions
      : ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];

  const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id || null);
  const [selectedSpice, setSelectedSpice] = useState(
    product.spice_level || spiceOptions[2] || spiceOptions[0]
  );

  useEffect(() => {
    if (variants.length > 0 && !variants.some((v) => v.id === selectedVariantId)) {
      setSelectedVariantId(variants[0].id);
    }
  }, [variants, selectedVariantId]);

  useEffect(() => {
    setSelectedSpice(product.spice_level || spiceOptions[0]);
  }, [product.id, product.spice_level]);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const availableStock = activeVariant?.available_stock ?? activeVariant?.stock_qty ?? 1;
  const isAvailable =
    Boolean(product.is_available) &&
    Boolean(activeVariant?.is_available ?? true) &&
    Number(availableStock) > 0;

  const { basePrice, discountPct, unitPrice } = computeEffectiveUnitPrice(
    product,
    activeVariant,
    selectedSpice
  );

  const spiceCount =
    selectedSpice.includes('Extra')
      ? 3
      : selectedSpice.includes('Mild')
      ? 1
      : 2;

  return (
    <article className="product-card card">
      <div className="product-card-media">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.image_url || '/images/hero-andhra-chicken-pickle.jpg'}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/images/hero-andhra-chicken-pickle.jpg';
            }}
          />
        </Link>
        <div className="product-card-badges">
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {product.promo_label ? (
              <span className="badge badge-gold">{product.promo_label}</span>
            ) : Boolean(product.is_best_seller) ? (
              <span className="badge badge-gold">Best Seller</span>
            ) : null}
            {discountPct > 0 && (
              <span className="badge badge-success">{discountPct}% OFF</span>
            )}
          </div>
          <span className="badge badge-maroon" title={`Spice: ${selectedSpice}`}>
            {Array.from({ length: spiceCount }).map((_, idx) => (
              <FaPepperHot key={idx} />
            ))}
            <span>{selectedSpice}</span>
          </span>
        </div>
      </div>

      <div className="product-card-body">
        <div className="product-meta-row">
          <span className="product-category-tag">{product.category_name}</span>
          <span className="product-rating">
            <FiStar className="star-icon" />
            <strong>{Number(product.rating || 4.8).toFixed(1)}</strong>
            <span className="review-count">({product.review_count || 0})</span>
          </span>
        </div>

        <Link to={`/product/${product.slug}`} className="product-title-link">
          <h3 className="product-card-title">{product.name}</h3>
        </Link>

        <p className="product-card-desc">{product.short_description}</p>

        {variants.length > 0 && (
          <div className="variant-selector" role="group" aria-label="Select quantity">
            {variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                className={`variant-chip ${
                  activeVariant?.id === variant.id ? 'active' : ''
                }`}
                onClick={() => setSelectedVariantId(variant.id)}
              >
                {variant.label}
              </button>
            ))}
          </div>
        )}

        {Boolean(product.spice_customization_enabled) && (
          <div className="card-spice-row">
            <label htmlFor={`spice-${product.id}`}>Spice:</label>
            <select
              id={`spice-${product.id}`}
              value={selectedSpice}
              onChange={(e) => setSelectedSpice(e.target.value)}
            >
              {spiceOptions.map((sp) => (
                <option key={sp} value={sp}>{sp}</option>
              ))}
            </select>
          </div>
        )}

        <div className="product-price-row">
          <div>
            <span className="product-price">
              ₹{activeVariant ? unitPrice.toFixed(0) : '—'}
            </span>
            {discountPct > 0 && activeVariant && (
              <span className="product-strike-price">₹{basePrice.toFixed(0)}</span>
            )}
            {activeVariant && (
              <span className="product-unit"> / {activeVariant.label}</span>
            )}
            {Boolean(product.is_sample_price) && (
              <div className="sample-price-hint">Sample Price</div>
            )}
          </div>
          <span
            className={`availability-pill ${isAvailable ? 'in-stock' : 'out-of-stock'}`}
          >
            {isAvailable ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm add-cart-btn"
            disabled={!isAvailable || !activeVariant}
            onClick={() =>
              activeVariant && addToCart(product, activeVariant, 1, selectedSpice)
            }
          >
            <FiShoppingBag />
            <span>{isAvailable ? 'Add to Cart' : 'Out of Stock'}</span>
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="btn btn-outline btn-sm details-btn"
          >
            <FiEye />
            <span>View Details</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
