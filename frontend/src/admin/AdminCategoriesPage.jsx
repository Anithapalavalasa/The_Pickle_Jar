import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import { api } from '../services/api';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    id: null,
    name: '',
    description: '',
    display_order: 1,
    is_active: true,
  });
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await api.adminCategories();
      setCategories(res.categories || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      await api.adminSaveCategory(form);
      setFeedback({ type: 'success', text: 'Category saved successfully.' });
      setForm({ id: null, name: '', description: '', display_order: 1, is_active: true });
      loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    setFeedback({ type: '', text: '' });
    try {
      await api.adminDeleteCategory(cat.id);
      setFeedback({ type: 'success', text: `Deleted category "${cat.name}".` });
      loadCategories();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Category Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Organize your The Pickle Jar menu into clear categories for customers.
          </p>
        </div>
      </div>

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <form className="card" style={{ padding: '1.5rem' }} onSubmit={handleSave}>
          <h2>{form.id ? 'Edit Category' : 'Add New Category'}</h2>
          <div className="form-group">
            <label className="form-label">Category Name *</label>
            <input
              type="text"
              className="form-control"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Seafood Pickles"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe this category..."
            />
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Display Order</label>
              <input
                type="number"
                className="form-control"
                value={form.display_order}
                onChange={(e) => setForm({ ...form, display_order: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ justifyContent: 'center' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '1.2rem' }}>
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Active on Storefront
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button type="submit" className="btn btn-primary">
              <FiPlus /> {form.id ? 'Update Category' : 'Add Category'}
            </button>
            {form.id && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  setForm({ id: null, name: '', description: '', display_order: 1, is_active: true })
                }
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="card" style={{ padding: '1.25rem' }}>
          <h2>Existing Categories ({categories.length})</h2>
          {loading ? (
            <div className="spinner-center">Loading categories...</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Products</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td>
                        <strong>{cat.name}</strong>
                        <div className="muted-text" style={{ fontSize: '0.78rem' }}>{cat.slug}</div>
                      </td>
                      <td>{cat.product_count ?? 0}</td>
                      <td>
                        <span className={`badge ${cat.is_active ? 'badge-success' : 'badge-danger'}`}>
                          {cat.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() =>
                              setForm({
                                id: cat.id,
                                name: cat.name,
                                description: cat.description || '',
                                display_order: cat.display_order || 0,
                                is_active: Boolean(cat.is_active),
                              })
                            }
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            className="remove-item-btn"
                            onClick={() => handleDelete(cat)}
                            title="Delete category"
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
      </div>
    </div>
  );
}
