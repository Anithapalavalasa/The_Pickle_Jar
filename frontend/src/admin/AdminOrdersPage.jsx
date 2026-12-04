import { useEffect, useState } from 'react';
import { FiSearch, FiEye, FiX } from 'react-icons/fi';
import { api } from '../services/api';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Rejected',
  'Preparing',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [feedback, setFeedback] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.adminOrders({
        search,
        status: statusFilter,
        startDate,
        endDate,
      });
      setOrders(res.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadOrders();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.adminUpdateOrderStatus(orderId, { orderStatus: newStatus });
      setFeedback(res.message);
      loadOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, order_status: newStatus }));
      }
    } catch (err) {
      setFeedback(err.message);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Order Management</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Search orders, filter by date or status, inspect customer details, and update fulfillment.
          </p>
        </div>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}

      <form className="card" style={{ padding: '1rem', marginBottom: '1.25rem' }} onSubmit={handleSearchSubmit}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0, flex: '1 1 220px' }}>
            <label className="form-label">Search Order / Customer / Phone</label>
            <input
              type="text"
              className="form-control"
              placeholder="Order ID, name, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">From Date</label>
            <input
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">To Date</label>
            <input
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            <FiSearch /> Filter
          </button>
        </div>
      </form>

      <div className="card" style={{ padding: '1rem' }}>
        {loading ? (
          <div className="spinner-center">Loading orders...</div>
        ) : orders.length === 0 ? (
          <p className="muted-text" style={{ textAlign: 'center', padding: '2rem' }}>
            No orders found for the current filters.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Update Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.order_number}</strong>
                      <div className="muted-text" style={{ fontSize: '0.76rem' }}>
                        {new Date(order.created_at).toLocaleString('en-IN')}
                      </div>
                    </td>
                    <td>
                      <strong>{order.customer_name}</strong>
                      <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                        {order.customer_phone} • {order.city}
                      </div>
                    </td>
                    <td>
                      {(order.items || []).map((i) => (
                        <div key={i.id} style={{ fontSize: '0.78rem' }}>
                          {i.product_name} ({i.variant_label}
                          {i.selected_spice_level ? ` • ${i.selected_spice_level}` : ''}) × {i.quantity}
                        </div>
                      ))}
                    </td>
                    <td><strong>₹{Number(order.total_amount).toFixed(2)}</strong></td>
                    <td>
                      <span style={{ fontSize: '0.82rem' }}>
                        {order.payment_method} ({order.payment_status})
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <select
                          className="form-control"
                          style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                          value={order.order_status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        {order.order_status === 'Pending' && (
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              style={{ padding: '0.25rem 0.55rem', fontSize: '0.74rem' }}
                              onClick={() => handleStatusChange(order.id, 'Confirmed')}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '0.25rem 0.55rem', fontSize: '0.74rem' }}
                              onClick={() => handleStatusChange(order.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <FiEye /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="admin-modal-backdrop">
          <div className="admin-modal">
            <div className="admin-modal-head">
              <h2>Order {selectedOrder.order_number}</h2>
              <button type="button" className="icon-btn" onClick={() => setSelectedOrder(null)}>
                <FiX />
              </button>
            </div>

            <div className="grid-2" style={{ marginBottom: '1rem' }}>
              <div>
                <h4>Customer Details</h4>
                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                  <strong>{selectedOrder.customer_name}</strong>
                  <br />
                  Mobile: {selectedOrder.customer_phone}
                  <br />
                  {selectedOrder.customer_email && <>Email: {selectedOrder.customer_email}<br /></>}
                  Address: {selectedOrder.delivery_address}, {selectedOrder.city},{' '}
                  {selectedOrder.state} - {selectedOrder.pin_code}
                </p>
                {selectedOrder.delivery_instructions && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--rr-maroon)' }}>
                    Note: {selectedOrder.delivery_instructions}
                  </p>
                )}
              </div>
              <div>
                <h4>Billing Summary</h4>
                <p style={{ margin: '0.25rem 0', fontSize: '0.9rem' }}>
                  Subtotal: ₹{Number(selectedOrder.subtotal).toFixed(2)}
                  <br />
                  Discount: -₹{Number(selectedOrder.discount_amount).toFixed(2)}
                  <br />
                  Delivery: ₹{Number(selectedOrder.delivery_charge).toFixed(2)}
                  <br />
                  <strong>Total: ₹{Number(selectedOrder.total_amount).toFixed(2)}</strong>
                </p>
              </div>
            </div>

            <h4>Purchased Products</h4>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Option</th>
                    <th>Spice Level</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.items || []).map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>{item.variant_label}</td>
                      <td>
                        <span className="badge badge-maroon">
                          {item.selected_spice_level || 'Standard'}
                        </span>
                      </td>
                      <td>{item.quantity}</td>
                      <td>₹{Number(item.unit_price).toFixed(0)}</td>
                      <td>₹{Number(item.line_total).toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
