import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Admin() {
  const [forecast, setForecast] = useState(null);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get('/ai/forecast').then(setForecast);
    api.get('/orders').then(setOrders);
  }, []);

  if (!forecast) return <div className="container"><div className="empty">Loading...</div></div>;

  const revenue = orders.reduce((s, o) => s + o.total, 0);

  return (
    <div className="container">
      <h1 className="page-title">📊 Admin Dashboard</h1>

      <div className="stats">
        <div className="stat">
          <div className="label">Total Orders</div>
          <div className="value">{forecast.totalOrders}</div>
        </div>
        <div className="stat">
          <div className="label">Revenue</div>
          <div className="value">₹{revenue}</div>
        </div>
        <div className="stat">
          <div className="label">Avg Order Value</div>
          <div className="value">₹{forecast.avgOrderValue}</div>
        </div>
        <div className="stat">
          <div className="label">Active</div>
          <div className="value">{orders.filter(o => !['delivered', 'cancelled'].includes(o.status)).length}</div>
        </div>
      </div>

      <h2 style={{ marginTop: 24, marginBottom: 12, fontSize: 20 }}>🤖 AI Demand Forecast</h2>
      <div className="grid grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>⏰ Predicted Peak Hours</h3>
          {forecast.peakHours.length === 0 && <div style={{ color: '#9ca3af' }}>Not enough data</div>}
          {forecast.peakHours.map((p, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
              <span>🕐 {String(p.hour).padStart(2, '0')}:00</span>
              <span style={{ fontWeight: 700, color: '#ff6b35' }}>{p.predictedOrders} orders</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>🔥 Top Items (Forecast)</h3>
          {forecast.topItems.length === 0 && <div style={{ color: '#9ca3af' }}>Not enough data</div>}
          {forecast.topItems.map((t, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
              <span>{t.name}</span>
              <span style={{ fontWeight: 700, color: '#ff6b35' }}>~{t.forecast} units</span>
            </div>
          ))}
        </div>
      </div>

      <h2 style={{ marginTop: 24, marginBottom: 12, fontSize: 20 }}>📉 Inventory Recommendations</h2>
      <div className="card">
        {!forecast.inventoryRecommendations.length && <div style={{ color: '#9ca3af' }}>All stock levels healthy ✅</div>}
        {forecast.inventoryRecommendations.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
            <span><b>{r.item}</b> — {r.current} (threshold {r.threshold})</span>
            <span className={`badge ${r.action === 'ORDER NOW' ? 'badge-cancelled' : 'badge-reserved'}`}>
              {r.action}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}