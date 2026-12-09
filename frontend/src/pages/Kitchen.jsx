import { useEffect, useState } from 'react';
import { api } from '../api';

const NEXT = {
  placed: 'accepted',
  accepted: 'preparing',
  preparing: 'ready',
  ready: 'out-for-delivery'
};

export default function Kitchen() {
  const [orders, setOrders] = useState([]);

  const load = () => api.get('/orders').then(setOrders);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);

  const advance = async (o) => {
    const next = NEXT[o.status];
    if (!next) return;
    if (o.type === 'pickup' && next === 'out-for-delivery') {
      await api.patch(`/orders/${o.id}/status`, { status: 'delivered' });
    } else {
      await api.patch(`/orders/${o.id}/status`, { status: next });
    }
    load();
  };

  const columns = ['placed', 'accepted', 'preparing', 'ready'];

  return (
    <div className="container">
      <h1 className="page-title">👨‍🍳 Kitchen Board</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {columns.map(col => (
          <div key={col} style={{ background: '#f9fafb', borderRadius: 12, padding: 10, minHeight: 300 }}>
            <h3 style={{ fontSize: 13, textTransform: 'uppercase', color: '#6b7280', marginBottom: 10 }}>
              {col.replace('-', ' ')} ({orders.filter(o => o.status === col).length})
            </h3>
            {orders.filter(o => o.status === col).map(o => (
              <div key={o.id} className="card" style={{ marginBottom: 8, padding: 12 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>#{o.id.slice(0, 6)}</div>
                <div style={{ fontSize: 12, color: '#6b7280' }}>{o.userName}</div>
                <div style={{ marginTop: 6 }}>
                  {o.items.map(i => (
                    <div key={i.menuId} style={{ fontSize: 13 }}>{i.qty}× {i.name}</div>
                  ))}
                </div>
                {o.notes && <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4, fontStyle: 'italic' }}>📝 {o.notes}</div>}
                <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge" style={{ background: '#f3f4f6', color: '#374151', textTransform: 'capitalize' }}>{o.type}</span>
                  <button className="btn btn-sm" onClick={() => advance(o)}>
                    → {NEXT[o.status]?.replace('-', ' ') || 'deliver'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}