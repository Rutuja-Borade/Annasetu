import { useEffect, useState } from 'react';
import { api } from '../api';
import OrderTracker from '../components/OrderTracker';
import { useAuth } from '../context/AuthContext';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const { user } = useAuth();

  const load = () => api.get('/orders').then(setOrders);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  const cancel = async (id) => {
    await api.patch(`/orders/${id}/status`, { status: 'cancelled' });
    load();
  };

  return (
    <div className="container">
      <h1 className="page-title">📦 My Orders</h1>
      {!orders.length && <div className="empty">No orders yet</div>}
      <div className="grid grid-2">
        {orders.map(o => (
          <div key={o.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700 }}>#{o.orderNumber || o.id.slice(0, 8)}</span>
              <span className={`badge badge-${o.status}`}>{o.status}</span>
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
              {new Date(o.createdAt).toLocaleString()}
            </div>
            <OrderTracker status={o.status} type={o.type} />
            <div style={{ marginTop: 8 }}>
              {o.items.map(i => (
                <div key={i.menuId} style={{ fontSize: 14, padding: '3px 0' }}>
                  {i.name} × {i.qty} — ₹{i.price * i.qty}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, paddingTop: 12, borderTop: '1px solid #f3f4f6' }}>
              <span className="badge" style={{ background: '#f3f4f6', color: '#374151', textTransform: 'capitalize' }}>
                {o.type}
              </span>
              <span style={{ fontWeight: 700, color: '#ff6b35' }}>₹{o.total}</span>
            </div>
            {user.role === 'student' && o.status === 'placed' && (
              <button className="btn btn-danger btn-sm" style={{ marginTop: 8 }} onClick={() => cancel(o.id)}>Cancel</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}