import { useEffect, useState } from 'react';
import { FiEye, FiX } from 'react-icons/fi';
import { api } from '../services/api';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState(null);

  useEffect(() => {
    api
      .adminCustomers()
      .then((res) => setCustomers(res.customers || []))
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, []);

  const inspectCustomer = async (id) => {
    try {
      const res = await api.adminCustomerOrders(id);
      setDetailModal(res);
    } catch {
      // Ignore
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Customer Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            View registered The Pickle Jar customers and inspect their order history.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: '1rem' }}>
        {loading ? (
          <div className="spinner-center">Loading customers...</div>
        ) : customers.length === 0 ? (
          <p className="muted-text" style={{ textAlign: 'center', padding: '2rem' }}>
            No registered customers yet.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Orders</th>
                  <th>Total Spent</th>
                  <th>Joined</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.full_name}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.phone}</td>
                    <td>{c.order_count}</td>
                    <td><strong>₹{Number(c.total_spent || 0).toFixed(0)}</strong></td>
                    <td>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => inspectCustomer(c.id)}
                      >
                        <FiEye /> Orders
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {detailModal && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-head">
              <h2>{detailModal.customer.full_name} — Order History</h2>
              <button type="button" className="icon-btn" onClick={() => setDetailModal(null)}>
                <FiX />
              </button>
            </div>
            <p className="muted-text">
              {detailModal.customer.email} • {detailModal.customer.phone}
            </p>
            {detailModal.orders.length === 0 ? (
              <p>This customer has not placed any orders yet.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailModal.orders.map((o) => (
                      <tr key={o.id}>
                        <td><strong>{o.order_number}</strong></td>
                        <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                        <td><span className="badge badge-gold">{o.order_status}</span></td>
                        <td>₹{Number(o.total_amount).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
