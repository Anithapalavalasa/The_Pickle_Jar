import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiSearch, FiTrash2, FiUpload, FiX } from 'react-icons/fi';
import { api } from '../services/api';

const ALL_SPICE_LEVELS = ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];

const EMPTY_PRODUCT = {
  id: null,
  categoryId: 1,
  name: '',
  shortDescription: '',
  description: '',
  ingredients: '',
  spiceLevel: 'Spicy',
  spiceCustomizationEnabled: true,
  isSpiceMandatory: true,
  spiceOptions: ['Mild', 'Medium', 'Spicy', 'Extra Spicy'],
  spiceExtraCharges: { 'Mild': 0, 'Medium': 0, Spicy: 0, 'Extra Spicy': 0 },
  promoLabel: '',
  discountPercent: 0,
  isCombo: false,
  isSamplePrice: false,
  imageUrl: '/images/products/chicken-pickle.webp',
  isBestSeller: false,
  isFeatured: true,
  isAvailable: true,
  variants: [
    { label: '250 grams', weightGrams: 250, price: 299, stockQty: 30, isAvailable: true },
    { label: '500 grams', weightGrams: 500, price: 549, stockQty: 25, isAvailable: true },
    { label: '1 kilogram', weightGrams: 1000, price: 1049, stockQty: 15, isAvailable: true },
  ],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.adminProducts({
          search,
          categoryId: categoryFilter,
          availability: availabilityFilter,
        }),
        api.adminCategories(),
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [categoryFilter, availabilityFilter]);

  const openNewProduct = () => {
    setForm({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?.id || 1,
      variants: [
        { label: '250 grams', weightGrams: 250, price: 320, stockQty: 30, isAvailable: true },
        { label: '500 grams', weightGrams: 500, price: 590, stockQty: 25, isAvailable: true },
        { label: '1 kilogram', weightGrams: 1000, price: 1120, stockQty: 15, isAvailable: true },
      ],
    });
    setModalOpen(true);
  };

  const openEditProduct = (p) => {
    setForm({
      id: p.id,
      categoryId: p.category_id,
      name: p.name,
      shortDescription: p.short_description,
      description: p.description,
      ingredients: p.ingredients,
      spiceLevel: p.spice_level || 'Spicy',
      spiceCustomizationEnabled: Boolean(p.spice_customization_enabled ?? true),
      isSpiceMandatory: Boolean(p.is_spice_mandatory ?? true),
      spiceOptions:
        p.spiceOptions?.length > 0
          ? p.spiceOptions
          : ['Mild', 'Medium', 'Spicy', 'Extra Spicy'],
      spiceExtraCharges: p.spiceExtraCharges || {},
      promoLabel: p.promo_label || '',
      discountPercent: Number(p.discount_percent || 0),
      isCombo: Boolean(p.is_combo),
      isSamplePrice: Boolean(p.is_sample_price),
      imageUrl: p.image_url,
      isBestSeller: Boolean(p.is_best_seller),
      isFeatured: Boolean(p.is_featured),
      isAvailable: Boolean(p.is_available),
      variants: (p.variants || []).map((v) => ({
        id: v.id,
        label: v.label,
        weightGrams: v.weight_grams || '',
        price: v.price,
        stockQty: v.stock_qty,
        isAvailable: Boolean(v.is_available),
      })),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.adminUploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: res.imageUrl }));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleCategorySwitch = (newCatId) => {
    const cat = categories.find((c) => c.id === Number(newCatId));
    setForm((prev) => {
      let nextVariants = prev.variants;
      if (!prev.id && cat) {
        nextVariants =
          cat.slug === 'non-veg-curries'
            ? [
                { label: 'Half Portion', weightGrams: '', price: 250, stockQty: 30, isAvailable: true },
                { label: 'Full Portion', weightGrams: '', price: 440, stockQty: 30, isAvailable: true },
              ]
            : [
                { label: '250 grams', weightGrams: 250, price: 320, stockQty: 30, isAvailable: true },
                { label: '500 grams', weightGrams: 500, price: 590, stockQty: 25, isAvailable: true },
                { label: '1 kilogram', weightGrams: 1000, price: 1120, stockQty: 15, isAvailable: true },
              ];
      }
      return { ...prev, categoryId: Number(newCatId), variants: nextVariants };
    });
  };

  const handleVariantChange = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.variants];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, variants: next };
    });
  };

  const addVariantRow = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { label: '', weightGrams: '', price: 300, stockQty: 25, isAvailable: true },
      ],
    }));
  };

  const removeVariantRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      if (form.id) {
        await api.adminUpdateProduct(form.id, form);
        setFeedback({ type: 'success', text: 'Product updated successfully.' });
      } else {
        await api.adminCreateProduct(form);
        setFeedback({ type: 'success', text: 'New product added to catalog.' });
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      const res = await api.adminDeleteProduct(confirmTarget.id);
      setFeedback({ type: 'success', text: res.message });
      setConfirmTarget(null);
      loadData();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Product Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Create, edit, search, filter, or archive pickles & curries with weight/portion options and stock levels.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNewProduct}>
          <FiPlus /> Add New Product
        </button>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <form
        className="card"
        style={{ padding: '0.95rem 1.1rem', marginBottom: '1.15rem' }}
        onSubmit={(e) => {
          e.preventDefault();
          loadData();
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', alignItems: 'center' }}>
          <input
            type="text"
            className="form-control"
            style={{ flex: '1 1 220px' }}
            placeholder="Search products by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          >
            <option value="">All Availability</option>
            <option value="available">Available Only</option>
            <option value="unavailable">Unavailable Only</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm">
            <FiSearch /> Search
          </button>
        </div>
      </form>

      <div className="card" style={{ padding: '1rem' }}>
        {loading ? (
          <div className="spinner-center">Loading products...</div>
        ) : products.length === 0 ? (
          <p className="muted-text" style={{ textAlign: 'center', padding: '2rem' }}>
            No products matched your search or filters.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Dish Name</th>
                  <th>Category</th>
                  <th>Options & Pricing</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className="admin-thumb"
                        onError={(e) => {
                          e.currentTarget.src = '/images/hero-andhra-chicken-pickle.jpg';
                        }}
                      />
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                      <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.2rem' }}>
                        <span className="badge badge-maroon">{p.spice_level}</span>
                        {Boolean(p.is_best_seller) && (
                          <span className="badge badge-gold">Best Seller</span>
                        )}
                      </div>
                    </td>
                    <td>{p.category_name}</td>
                    <td>
                      {(p.variants || []).map((v) => (
                        <div key={v.id} style={{ fontSize: '0.82rem' }}>
                          {v.label}: <strong>₹{Number(v.price).toFixed(0)}</strong> ({v.stock_qty} in stock)
                        </div>
                      ))}
                    </td>
                    <td>
                      <span className={`badge ${p.is_available ? 'badge-success' : 'badge-danger'}`}>
                        {p.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem' }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditProduct(p)}
                        >
                          <FiEdit2 /> Edit
                        </button>
                        <button
                          type="button"
                          className="remove-item-btn"
                          onClick={() => setConfirmTarget(p)}
                          title="Delete or Archive product"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-head">
              <h2>{form.id ? `Edit ${form.name}` : 'Add New Product'}</h2>
              <button type="button" className="icon-btn" onClick={() => setModalOpen(false)}>
                <FiX />
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Product Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-control"
                    value={form.categoryId}
                    onChange={(e) => handleCategorySwitch(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Default Spice Level</label>
                  <select
                    className="form-control"
                    value={form.spiceLevel}
                    onChange={(e) => setForm({ ...form, spiceLevel: e.target.value })}
                  >
                    <option value="Mild">Mild</option>
                    <option value="Medium">Medium</option>
                    <option value="Spicy">Spicy</option>
                    <option value="Extra Spicy">Extra Spicy</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Product Image (Upload or URL)</label>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    />
                    <label className="btn btn-outline btn-sm" style={{ flexShrink: 0, cursor: 'pointer' }}>
                      <FiUpload /> {uploading ? '...' : 'Upload'}
                      <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Short Description *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Full Description *</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Ingredients *</label>
                <textarea
                  className="form-control"
                  rows="2"
                  required
                  value={form.ingredients}
                  onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  Available for Ordering
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  Mark as Best Seller
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured on Homepage
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isCombo}
                    onChange={(e) => setForm({ ...form, isCombo: e.target.checked })}
                  />
                  Combo Offer
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <input
                    type="checkbox"
                    checked={form.isSamplePrice}
                    onChange={(e) => setForm({ ...form, isSamplePrice: e.target.checked })}
                  />
                  Mark as Sample Placeholder Price
                </label>
              </div>

              {/* Budget-Friendly Labels & Discounts */}
              <div
                style={{
                  background: 'var(--rr-cream)',
                  border: '1px solid var(--rr-border-gold)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.9rem',
                  marginBottom: '1rem',
                }}
              >
                <strong style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--rr-maroon)' }}>
                  Promotional Label & Discount Settings
                </strong>
                <div className="grid-2">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Promotional Badge (e.g. Best Value, Combo)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.promoLabel || ''}
                      onChange={(e) => setForm({ ...form, promoLabel: e.target.value })}
                      placeholder="e.g. Best Value / Budget-Friendly"
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Product Discount (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      className="form-control"
                      value={form.discountPercent ?? 0}
                      onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Spice Customization Settings */}
              <div
                style={{
                  background: 'var(--rr-cream)',
                  border: '1px solid var(--rr-border-gold)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.9rem',
                  marginBottom: '1.15rem',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.65rem' }}>
                  <strong style={{ color: 'var(--rr-maroon)' }}>
                    Customer Spice Customization
                  </strong>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <input
                        type="checkbox"
                        checked={form.spiceCustomizationEnabled}
                        onChange={(e) =>
                          setForm({ ...form, spiceCustomizationEnabled: e.target.checked })
                        }
                      />
                      Enable Spice Selection
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <input
                        type="checkbox"
                        checked={form.isSpiceMandatory}
                        onChange={(e) =>
                          setForm({ ...form, isSpiceMandatory: e.target.checked })
                        }
                      />
                      Mandatory
                    </label>
                  </div>
                </div>

                {form.spiceCustomizationEnabled && (
                  <div className="grid-2">
                    {ALL_SPICE_LEVELS.map((lvl) => {
                      const enabled = (form.spiceOptions || []).includes(lvl);
                      const extra = form.spiceExtraCharges?.[lvl] ?? 0;
                      return (
                        <div
                          key={lvl}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            background: '#fff',
                            padding: '0.45rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid var(--rr-border)',
                          }}
                        >
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem' }}>
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={(e) => {
                                const nextOpts = e.target.checked
                                  ? [...new Set([...(form.spiceOptions || []), lvl])]
                                  : (form.spiceOptions || []).filter((x) => x !== lvl);
                                setForm({ ...form, spiceOptions: nextOpts });
                              }}
                            />
                            {lvl}
                          </label>
                          <input
                            type="number"
                            min="0"
                            className="form-control"
                            style={{ width: 84, padding: '0.25rem 0.45rem', fontSize: '0.8rem' }}
                            title="Extra charge ₹"
                            placeholder="+₹0"
                            value={extra}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                spiceExtraCharges: {
                                  ...(form.spiceExtraCharges || {}),
                                  [lvl]: Number(e.target.value || 0),
                                },
                              })
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>
                    Quantity / Portion Options & Prices
                  </label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addVariantRow}>
                    + Add Option
                  </button>
                </div>

                {form.variants.map((v, idx) => (
                  <div key={idx} className="variant-edit-row">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Label (e.g. 250 grams)"
                      required
                      value={v.label}
                      onChange={(e) => handleVariantChange(idx, 'label', e.target.value)}
                    />
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Price ₹"
                      required
                      min="1"
                      value={v.price}
                      onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                    />
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Stock"
                      required
                      min="0"
                      value={v.stockQty}
                      onChange={(e) => handleVariantChange(idx, 'stockQty', e.target.value)}
                    />
                    <label style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <input
                        type="checkbox"
                        checked={v.isAvailable}
                        onChange={(e) => handleVariantChange(idx, 'isAvailable', e.target.checked)}
                      />
                      Active
                    </label>
                    {form.variants.length > 1 && (
                      <button
                        type="button"
                        className="remove-item-btn"
                        onClick={() => removeVariantRow(idx)}
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal" style={{ maxWidth: 460 }}>
            <div className="admin-modal-head">
              <h2>Confirm Removal</h2>
              <button type="button" className="icon-btn" onClick={() => setConfirmTarget(null)}>
                <FiX />
              </button>
            </div>
            <p>
              Are you sure you want to remove <strong>{confirmTarget.name}</strong>?
            </p>
            <p className="muted-text" style={{ fontSize: '0.86rem' }}>
              If this product already appears in past customer orders, it will be safely{' '}
              <strong>archived</strong> and hidden from the store instead of destroying historical order records.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setConfirmTarget(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={handleConfirmDelete}>
                Confirm Remove / Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
