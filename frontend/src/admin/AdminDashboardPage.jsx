import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiShoppingBag,
  FiUsers,
  FiPackage,
  FiClock,
  FiCheckCircle,
  FiTrendingUp,
} from 'react-icons/fi';
import { api } from '../services/api';

const PIE_COLORS = ['#641E16', '#D4A64A', '#39231C', '#A66509', '#246A41', '#9B1C1C'];

function SimplePieChart({ data, valueKey, labelKey }) {
  const total = data.reduce((sum, item) => sum + Number(item[valueKey] || 0), 0);
  if (total === 0) {
    return <p className="muted-text">No order data yet to display chart.</p>;
  }

  let currentDeg = 0;
  const segments = data.map((item, idx) => {
    const val = Number(item[valueKey] || 0);
    const sliceDeg = (val / total) * 360;
    const start = currentDeg;
    const end = currentDeg + sliceDeg;
    currentDeg = end;
    return {
      label: item[labelKey],
      value: val,
      color: PIE_COLORS[idx % PIE_COLORS.length],
      start,
      end,
    };
  });

  const gradient = segments
    .map((s) => `${s.color} ${s.start.toFixed(1)}deg ${s.end.toFixed(1)}deg`)
    .join(', ');

  return (
    <div className="pie-row">
      <div
        style={{
          width: 145,
          height: 145,
          borderRadius: '50%',
          background: `conic-gradient(${gradient})`,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 28,
            borderRadius: '50%',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.88rem',
            color: '#641E16',
          }}
        >
          {total.toFixed(0)}
        </div>
      </div>

      <div className="pie-legend">
        {segments.map((s) => (
          <div key={s.label} className="legend-item">
            <span className="legend-left">
              <span className="legend-swatch" style={{ background: s.color }} />
              <span>{s.label}</span>
            </span>
            <strong>{s.value.toFixed(0)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .adminDashboard()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-center">Loading dashboard analytics...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const { summary, recentOrders, charts } = data;
  const maxDailyRevenue = Math.max(
    100,
    ...(charts.dailySales || []).map((d) => Number(d.revenue || 0))
  );

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Kitchen Overview & Analytics</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Live store performance, sales breakdown, and recent customer orders.
          </p>
        </div>
        <Link to="/admin/products" className="btn btn-primary btn-sm">
          + Manage Products
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Revenue</div>
            <div className="kpi-value">₹{summary.totalRevenue.toLocaleString('en-IN')}</div>
          </div>
          <span className="kpi-icon"><FiTrendingUp /></span>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Orders</div>
            <div className="kpi-value">{summary.totalOrders}</div>
          </div>
          <span className="kpi-icon"><FiShoppingBag /></span>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Pending Orders</div>
            <div className="kpi-value">{summary.pendingOrders}</div>
          </div>
          <span className="kpi-icon"><FiClock /></span>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Delivered Orders</div>
            <div className="kpi-value">{summary.deliveredOrders}</div>
          </div>
          <span className="kpi-icon"><FiCheckCircle /></span>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Customers</div>
            <div className="kpi-value">{summary.totalCustomers}</div>
          </div>
          <span className="kpi-icon"><FiUsers /></span>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Products</div>
            <div className="kpi-value">{summary.totalProducts}</div>
          </div>
          <span className="kpi-icon"><FiPackage /></span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Revenue Bar Chart (Last 7 Days)</h3>
          {(charts.dailySales || []).length === 0 ? (
            <p className="muted-text">Orders placed over the past 7 days will appear here.</p>
          ) : (
            <div className="bar-chart-wrap">
              {charts.dailySales.map((d) => {
                const pct = Math.max(8, (Number(d.revenue) / maxDailyRevenue) * 100);
                return (
                  <div key={d.day} className="bar-col">
                    <span className="bar-val">₹{Number(d.revenue).toFixed(0)}</span>
                    <div
                      className="bar-fill"
                      style={{ height: `${pct}%` }}
                      title={`${d.label}: ₹${d.revenue} (${d.orders} orders)`}
                    />
                    <span className="bar-lbl">{d.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card chart-card">
          <h3>Orders by Status (Pie Chart)</h3>
          <SimplePieChart
            data={charts.statusBreakdown || []}
            valueKey="count"
            labelKey="status"
          />
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Category Revenue Share (Pie Chart)</h3>
          <SimplePieChart
            data={charts.categoryBreakdown || []}
            valueKey="revenue"
            labelKey="category"
          />
        </div>

        <div className="card chart-card">
          <h3>Top Selling Dishes</h3>
          {(charts.topProducts || []).length === 0 ? (
            <p className="muted-text">No sales recorded yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Units</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {charts.topProducts.map((tp) => (
                    <tr key={tp.name}>
                      <td><strong>{tp.name}</strong></td>
                      <td>{tp.unitsSold}</td>
                      <td>₹{Number(tp.revenue).toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card chart-card">
        <div className="admin-page-head" style={{ marginBottom: '0.85rem' }}>
          <h3 style={{ margin: 0 }}>Recent Orders</h3>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            Manage All Orders
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="muted-text">No orders placed yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.order_number}</strong></td>
                    <td>{o.customer_name}</td>
                    <td>{o.customer_phone}</td>
                    <td>₹{Number(o.total_amount).toFixed(2)}</td>
                    <td><span className="badge badge-gold">{o.order_status}</span></td>
                    <td>{new Date(o.created_at).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
