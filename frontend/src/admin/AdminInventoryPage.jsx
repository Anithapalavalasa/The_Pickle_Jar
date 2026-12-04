import { useEffect, useState } from 'react';
import { FiAlertTriangle, FiCheckCircle, FiSave, FiXCircle } from 'react-icons/fi';
import { api } from '../services/api';

export default function AdminInventoryPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [edits, setEdits] = useState({});
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadInventory = async () => {
    setLoading(true);
    try {
      const res = await api.adminInventory();
      const list = res.inventory || [];
      setRows(list);
      const map = {};
      list.forEach((item) => {
        map[item.variant_id] = {
          currentStock: item.current_stock,
          lowStockThreshold: item.low_stock_threshold,
          isAvailable: Boolean(item.variant_available),
          note: item.last_adjustment_note || '',
        };
      });
      setEdits(map);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleEditChange = (variantId, field, value) => {
    setEdits((prev) => ({
      ...prev,
      [variantId]: {
        ...prev[variantId],
        [field]: value,
      },
    }));
  };

  const handleSaveStock = async (variantId, productName, label) => {
    setFeedback({ type: '', text: '' });
    try {
      await api.adminAdjustInventory(variantId, edits[variantId]);
      setFeedback({
        type: 'success',
        text: `Updated stock for ${productName} (${label}).`,
      });
      loadInventory();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const outOfStockItems = rows.filter((r) => Number(r.available_stock) === 0);
  const lowStockItems = rows.filter(
    (r) =>
      Number(r.available_stock) > 0 &&
      Number(r.available_stock) <= Number(r.low_stock_threshold)
  );

  const visibleRows = rows.filter((r) => {
    if (filter === 'OUT') return Number(r.available_stock) === 0;
    if (filter === 'LOW') {
      return (
        Number(r.available_stock) > 0 &&
        Number(r.available_stock) <= Number(r.low_stock_threshold)
      );
    }
    return true;
  });

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Inventory Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Monitor current, reserved, available, and sold stock. Confirmed orders deduct stock automatically.
          </p>
        </div>
      </div>

      {outOfStockItems.length > 0 && (
        <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <FiXCircle />
          <span>
            <strong>Out-of-Stock Alert ({outOfStockItems.length}):</strong>{' '}
            {outOfStockItems.map((i) => `${i.product_name} (${i.variant_label})`).join(', ')}
          </span>
        </div>
      )}

      {lowStockItems.length > 0 && (
        <div className="alert alert-warning" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <FiAlertTriangle />
          <span>
            <strong>Low-Stock Warning ({lowStockItems.length}):</strong>{' '}
            {lowStockItems.map((i) => `${i.product_name} (${i.variant_label}: ${i.available_stock} left)`).join(', ')}
          </span>
        </div>
      )}

      {feedback.text && (
        <div className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {feedback.text}
        </div>
      )}

      <div className="category-tabs" style={{ marginBottom: '1rem' }}>
        <button
          type="button"
          className={`cat-tab ${filter === 'ALL' ? 'active' : ''}`}
          onClick={() => setFilter('ALL')}
        >
          All Variants ({rows.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${filter === 'LOW' ? 'active' : ''}`}
          onClick={() => setFilter('LOW')}
        >
          Low Stock ({lowStockItems.length})
        </button>
        <button
          type="button"
          className={`cat-tab ${filter === 'OUT' ? 'active' : ''}`}
          onClick={() => setFilter('OUT')}
        >
          Out of Stock ({outOfStockItems.length})
        </button>
      </div>

      <div className="card" style={{ padding: '1rem' }}>
        {loading ? (
          <div className="spinner-center">Loading inventory...</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product & Option</th>
                  <th>Current</th>
                  <th>Reserved</th>
                  <th>Available</th>
                  <th>Sold</th>
                  <th>Low Alert At</th>
                  <th>Status</th>
                  <th>Adjust</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((item) => {
                  const edit = edits[item.variant_id] || {};
                  const avail = Number(item.available_stock);
                  const isOut = avail === 0;
                  const isLow = avail > 0 && avail <= Number(item.low_stock_threshold);

                  return (
                    <tr key={item.variant_id}>
                      <td>
                        <strong>{item.product_name}</strong>
                        <div className="muted-text" style={{ fontSize: '0.78rem' }}>
                          {item.variant_label} • {item.category_name}
                        </div>
                      </td>
                      <td style={{ minWidth: 90 }}>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          style={{ padding: '0.35rem 0.5rem' }}
                          value={edit.currentStock ?? item.current_stock}
                          onChange={(e) =>
                            handleEditChange(item.variant_id, 'currentStock', e.target.value)
                          }
                        />
                      </td>
                      <td>{item.reserved_stock}</td>
                      <td>
                        <strong
                          style={{
                            color: isOut
                              ? 'var(--rr-danger)'
                              : isLow
                              ? 'var(--rr-warning)'
                              : 'var(--rr-success)',
                          }}
                        >
                          {avail}
                        </strong>
                      </td>
                      <td>{item.sold_quantity}</td>
                      <td style={{ minWidth: 80 }}>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          style={{ padding: '0.35rem 0.5rem' }}
                          value={edit.lowStockThreshold ?? item.low_stock_threshold}
                          onChange={(e) =>
                            handleEditChange(item.variant_id, 'lowStockThreshold', e.target.value)
                          }
                        />
                      </td>
                      <td>
                        {isOut ? (
                          <span className="badge badge-danger">Out of Stock</span>
                        ) : isLow ? (
                          <span className="badge badge-warning">Low Stock</span>
                        ) : (
                          <span className="badge badge-success">
                            <FiCheckCircle /> Healthy
                          </span>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            handleSaveStock(item.variant_id, item.product_name, item.variant_label)
                          }
                        >
                          <FiSave /> Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
