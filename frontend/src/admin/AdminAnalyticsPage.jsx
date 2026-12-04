import { useEffect, useState } from 'react';
import { api } from '../services/api';

const PIE_COLORS = ['#641E16', '#D4A64A', '#39231C', '#A66509', '#246A41', '#9B1C1C'];

function RevenueLineChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="muted-text">No daily revenue recorded yet.</p>;
  }

  const width = 560;
  const height = 180;
  const padX = 24;
  const padY = 20;
  const maxVal = Math.max(100, ...data.map((d) => Number(d.revenue || 0)));

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (i / (data.length - 1)) * (width - padX * 2);
    const y =
      height - padY - (Number(d.revenue || 0) / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 190 }}>
        <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} stroke="#e3d6c4" />
        <polyline
          fill="none"
          stroke="#641E16"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={polyline}
        />
        {points.map((p) => (
          <g key={p.day}>
            <circle cx={p.x} cy={p.y} r="4.5" fill="#D4A64A" stroke="#641E16" strokeWidth="2" />
            <text x={p.x} y={height - 4} fontSize="10" textAnchor="middle" fill="#6E5349">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function PieBlock({ data, valueKey, labelKey }) {
  const total = data.reduce((s, x) => s + Number(x[valueKey] || 0), 0);
  if (total === 0) return <p className="muted-text">No sales data yet.</p>;

  let deg = 0;
  const slices = data.map((item, idx) => {
    const val = Number(item[valueKey] || 0);
    const span = (val / total) * 360;
    const start = deg;
    deg += span;
    return {
      label: item[labelKey],
      val,
      color: PIE_COLORS[idx % PIE_COLORS.length],
      start,
      end: deg,
    };
  });

  const gradient = slices
    .map((s) => `${s.color} ${s.start.toFixed(1)}deg ${s.end.toFixed(1)}deg`)
    .join(', ');

  return (
    <div className="pie-row">
      <div
        style={{
          width: 140,
          height: 140,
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
            color: '#641E16',
          }}
        >
          ₹{total.toFixed(0)}
        </div>
      </div>
      <div className="pie-legend">
        {slices.map((s) => (
          <div key={s.label} className="legend-item">
            <span className="legend-left">
              <span className="legend-swatch" style={{ background: s.color }} />
              <span>{s.label}</span>
            </span>
            <strong>₹{s.val.toFixed(0)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.adminDashboard(), api.adminInventory()])
      .then(([dash, inv]) => {
        setData(dash);
        setInventory(inv.inventory || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner-center">Loading sales analytics...</div>;
  if (!data) return <div className="alert alert-error">Could not load analytics.</div>;

  const { summary, charts } = data;
  const maxMonthly = Math.max(
    100,
    ...(charts.monthlySales || []).map((m) => Number(m.revenue || 0))
  );

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Sales Analytics & Inventory Reports</h1>
          <p className="muted-text" style={{ margin: 0 }}>
            Daily, weekly, and monthly revenue performance with category sales and inventory status.
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Total Sales</div>
            <div className="kpi-value">₹{summary.totalRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Daily Revenue (Today)</div>
            <div className="kpi-value">₹{summary.dailyRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Weekly Revenue (7d)</div>
            <div className="kpi-value">₹{summary.weeklyRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Monthly Revenue</div>
            <div className="kpi-value">₹{summary.monthlyRevenue.toLocaleString('en-IN')}</div>
          </div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Pending / Delivered</div>
            <div className="kpi-value">
              {summary.pendingOrders} / {summary.deliveredOrders}
            </div>
          </div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="kpi-label">Low / Out-of-Stock SKUs</div>
            <div className="kpi-value">
              {summary.lowStockCount} / {summary.outOfStockCount}
            </div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Daily Revenue Trend (Line Chart)</h3>
          <RevenueLineChart data={charts.dailySales} />
        </div>

        <div className="card chart-card">
          <h3>Category-Wise Sales (Pie Chart)</h3>
          <PieBlock
            data={charts.categoryBreakdown || []}
            valueKey="revenue"
            labelKey="category"
          />
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3>Monthly Revenue (Bar Chart)</h3>
          {(charts.monthlySales || []).length === 0 ? (
            <p className="muted-text">No monthly orders recorded yet.</p>
          ) : (
            <div className="bar-chart-wrap">
              {charts.monthlySales.map((m) => (
                <div key={m.monthKey} className="bar-col">
                  <span className="bar-val">₹{Number(m.revenue).toFixed(0)}</span>
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(10, (Number(m.revenue) / maxMonthly) * 100)}%`,
                    }}
                  />
                  <span className="bar-lbl">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card chart-card">
          <h3>Best-Selling Products</h3>
          {(charts.topProducts || []).length === 0 ? (
            <p className="muted-text">No product sales yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Units Sold</th>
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
        <h3>Inventory Stock Report</h3>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Pack / Portion</th>
                <th>Available</th>
                <th>Reserved</th>
                <th>Sold</th>
              </tr>
            </thead>
            <tbody>
              {inventory.slice(0, 12).map((row) => (
                <tr key={row.variant_id}>
                  <td><strong>{row.product_name}</strong></td>
                  <td>{row.variant_label}</td>
                  <td>{row.available_stock}</td>
                  <td>{row.reserved_stock}</td>
                  <td>{row.sold_quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
