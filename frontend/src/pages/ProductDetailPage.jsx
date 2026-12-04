import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiShoppingBag,
  FiStar,
  FiCheckCircle,
  FiArrowLeft,
  FiMinus,
  FiPlus,
} from 'react-icons/fi';
import { FaPepperHot, FaWhatsapp } from 'react-icons/fa';
import { api } from '../services/api';
import { useCart, computeEffectiveUnitPrice } from '../context/CartContext';
import { useStorefront } from '../context/StorefrontContext';
import { useAuth } from '../context/AuthContext';
import { openWhatsAppConversation } from '../utils/whatsapp';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { addToCart, showToast } = useCart();
  const { settings } = useStorefront();
  const { customer } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [selectedSpice, setSelectedSpice] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProduct(slug);
      setProduct(data.product);
      setRelatedProducts(data.relatedProducts || []);
      setReviews(data.reviews || []);
      setSelectedVariantId(data.product.variants?.[0]?.id || null);
      const defaultSp =
        data.product.spice_level ||
        data.product.spiceOptions?.[0] ||
        'Spicy';
      setSelectedSpice(data.product.is_spice_mandatory ? defaultSp : defaultSp);
      setQuantity(1);
    } catch (err) {
      setError(err.message || 'Product not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) {
    return <div className="spinner-center">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '4rem 1.25rem', textAlign: 'center' }}>
        <h2>{error || 'Product not found'}</h2>
        <Link to="/shop" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Menu
        </Link>
      </div>
    );
  }

  const variants = product.variants || [];
  const spiceOptions =
    product.spiceOptions?.length > 0
      ? product.spiceOptions
      : ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];
  const spiceExtraCharges = product.spiceExtraCharges || {};

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) || variants[0] || null;
  const availableStock = Number(
    activeVariant?.available_stock ?? activeVariant?.stock_qty ?? 0
  );
  const lowThreshold = Number(activeVariant?.low_stock_threshold ?? 5);
  const isAvailable =
    Boolean(product.is_available) &&
    Boolean(activeVariant?.is_available ?? true) &&
    availableStock > 0;

  const { basePrice, discountPct, spiceExtra, unitPrice } =
    computeEffectiveUnitPrice(product, activeVariant, selectedSpice);

  const handleAddToCart = () => {
    if (!activeVariant || !isAvailable) return;
    if (product.spice_customization_enabled && product.is_spice_mandatory && !selectedSpice) {
      showToast('Please choose your spice level before adding to cart.');
      return;
    }
    addToCart(product, activeVariant, quantity, selectedSpice);
  };

  const handleWhatsAppOrder = () => {
    const label = activeVariant ? activeVariant.label : 'Standard';
    const individualPrice = activeVariant ? unitPrice : 0;
    const total = activeVariant ? individualPrice * quantity : 0;
    const lines = [
      'THE PICKLE JAR – NEW ORDER INQUIRY',
      '',
      'Order Details:',
      `- Product Name: ${product.name} (${label}${product.spice_customization_enabled && selectedSpice ? `, ${selectedSpice}` : ''})`,
      `- Quantity: ${quantity}`,
      ...(individualPrice > 0
        ? [
            `- Individual Price: ₹${individualPrice.toFixed(0)}`,
            `- Total Price: ₹${total.toFixed(0)}`,
          ]
        : []),
      '',
      'Order Type: WhatsApp Order',
    ];
    openWhatsAppConversation({
      whatsappNumber: settings.whatsapp_number,
      message: lines.join('\n'),
      onMissingNumber: showToast,
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await api.addReview(product.id, {
        customerName: customer ? customer.full_name : reviewName,
        location: reviewLocation,
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast('Thank you for your review!');
      setReviewComment('');
      setReviewName('');
      setReviewLocation('');
      loadProduct();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="product-detail-page container">
      <Link to="/shop" className="back-link">
        <FiArrowLeft /> Back to Menu
      </Link>

      <div className="detail-main-grid card">
        <div className="detail-image-col">
          <img
            src={product.image_url || '/images/hero-andhra-chicken-pickle.jpg'}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = '/images/hero-andhra-chicken-pickle.jpg';
            }}
          />
          {product.promo_label ? (
            <span className="detail-best-badge badge badge-gold">{product.promo_label}</span>
          ) : Boolean(product.is_best_seller) ? (
            <span className="detail-best-badge badge badge-gold">Royal Best Seller</span>
          ) : null}
        </div>

        <div className="detail-info-col">
          <div className="detail-top-meta">
            <span className="product-category-tag">{product.category_name}</span>
            <span className="badge badge-maroon">
              <FaPepperHot /> Default: {product.spice_level}
            </span>
            {discountPct > 0 && (
              <span className="badge badge-success">{discountPct}% OFF</span>
            )}
          </div>

          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating-row">
            <FiStar className="star-icon" />
            <strong>{Number(product.rating || 4.8).toFixed(1)}</strong>
            <span>({product.review_count || reviews.length} customer reviews)</span>
            <span
              className={`availability-pill ${
                !isAvailable
                  ? 'out-of-stock'
                  : availableStock <= lowThreshold
                  ? 'low-stock'
                  : 'in-stock'
              }`}
            >
              {!isAvailable
                ? 'Out of Stock'
                : availableStock <= lowThreshold
                ? `Only ${availableStock} left`
                : `In Stock (${availableStock} available)`}
            </span>
          </div>

          <p className="detail-description">{product.description}</p>

          <div className="detail-ingredients-box">
            <strong>Traditional Ingredients:</strong>
            <p>{product.ingredients}</p>
          </div>

          <div className="detail-selector-block">
            <label className="form-label">Select Weight / Portion:</label>
            <div className="detail-variant-grid">
              {variants.map((v) => {
                const vAvail = Number(v.available_stock ?? v.stock_qty ?? 0);
                const vDisabled = !v.is_available || vAvail <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={vDisabled}
                    className={`detail-variant-btn ${
                      activeVariant?.id === v.id ? 'active' : ''
                    } ${vDisabled ? 'disabled-variant' : ''}`}
                    onClick={() => setSelectedVariantId(v.id)}
                  >
                    <span>{v.label}</span>
                    <strong>₹{Number(v.price).toFixed(0)}</strong>
                    {vDisabled && <small style={{ color: 'var(--rr-danger)' }}>Out of Stock</small>}
                  </button>
                );
              })}
            </div>
          </div>

          {Boolean(product.spice_customization_enabled) && (
            <div className="detail-selector-block">
              <label className="form-label">
                Choose Your Spice Level {product.is_spice_mandatory ? '*' : '(Optional)'}:
              </label>
              <div className="spice-pill-grid">
                {spiceOptions.map((sp) => {
                  const extra = Number(spiceExtraCharges[sp] || 0);
                  return (
                    <button
                      key={sp}
                      type="button"
                      className={`spice-pill-btn ${selectedSpice === sp ? 'active' : ''}`}
                      onClick={() => setSelectedSpice(sp)}
                    >
                      <FaPepperHot />
                      <span>{sp}</span>
                      {extra > 0 && <small>+₹{extra}</small>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="detail-purchase-bar">
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <FiMinus />
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, availableStock), 20, q + 1))
                }
                aria-label="Increase quantity"
              >
                <FiPlus />
              </button>
            </div>

            <div className="detail-price-display">
              <small>
                Total Price {spiceExtra > 0 ? `(includes +₹${spiceExtra} spice customization)` : ''}
              </small>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <strong>
                  ₹{activeVariant ? (unitPrice * quantity).toFixed(0) : '—'}
                </strong>
                {discountPct > 0 && activeVariant && (
                  <span className="product-strike-price">
                    ₹{(basePrice * quantity).toFixed(0)}
                  </span>
                )}
              </div>
              {Boolean(product.is_sample_price) && (
                <span className="sample-price-hint">
                  Sample placeholder price — supplier configurable in Dashboard
                </span>
              )}
            </div>
          </div>

          <div className="detail-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!isAvailable || !activeVariant}
              onClick={handleAddToCart}
            >
              <FiShoppingBag />
              {isAvailable ? 'Add to Cart' : 'Out of Stock'}
            </button>

            <button
              type="button"
              className="btn btn-gold btn-lg"
              onClick={handleWhatsAppOrder}
            >
              <FaWhatsapp /> Order via WhatsApp
            </button>
          </div>

          <div className="detail-promises">
            <span><FiCheckCircle /> Fresh small-batch preparation</span>
            <span><FiCheckCircle /> Customized to your preferred spice</span>
            <span><FiCheckCircle /> Transparent budget-friendly pricing</span>
          </div>

          {product.category_slug === 'non-veg-pickles' && (
            <div className="detail-ingredients-box" style={{ marginTop: '1.25rem', marginBottom: 0 }}>
              <strong>Storage & Care Instructions (No Artificial Preservatives or Colours):</strong>
              <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', color: 'var(--rr-brown-muted)', lineHeight: 1.65 }}>
                <li>Ensure all pieces remain submerged in oil to block moisture and preserve quality, flavour, and shelf life.</li>
                <li>Always use a clean, dry spoon when handling the pickle to prevent moisture.</li>
                <li>Keep refrigerated (not in the freezer) for a longer shelf life.</li>
                <li>Open the pack after delivery and transfer to an airtight container; avoid direct sunlight, warm, or wet places.</li>
                <li>Natural fermentation may release gases and make packets slightly puffy — open promptly on arrival and refrigerate to slow fermentation.</li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <section className="detail-reviews-section">
        <div className="grid-2">
          <div className="card" style={{ padding: '1.5rem' }}>
            <h2>Customer Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="muted-text">No reviews yet. Be the first to review {product.name}!</p>
            ) : (
              <div className="reviews-list">
                {reviews.map((rev) => (
                  <div key={rev.id} className="single-review-item">
                    <div className="single-review-head">
                      <strong>{rev.customer_name}</strong>
                      <span className="review-stars">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <FiStar key={i} className="star-icon" />
                        ))}
                      </span>
                    </div>
                    {rev.location && <small className="muted-text">{rev.location}</small>}
                    <p>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <h2>Write a Review</h2>
            <form onSubmit={handleReviewSubmit}>
              {!customer && (
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>
              )}
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">City (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={reviewLocation}
                    onChange={(e) => setReviewLocation(e.target.value)}
                    placeholder="e.g. Hyderabad"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating</label>
                  <select
                    className="form-control"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars — Excellent</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Improvement</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Your Feedback</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how you enjoyed the flavour and spice..."
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingReview}
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section style={{ marginTop: '3.5rem' }}>
          <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>You May Also Like</h2>
          <div className="grid-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
