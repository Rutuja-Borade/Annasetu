import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function Tables() {
  const [tables, setTables] = useState([]);
  const [toast, setToast] = useState(null);
  const { user } = useAuth();

  const load = () => api.get('/tables').then(setTables);

  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);

  const reserve = async (id) => {
    try {
      await api.post(`/tables/${id}/reserve`, { minutes: 60 });
      setToast({ msg: 'Table reserved for 60 min!', type: 'success' });
      load();
    } catch (err) { setToast({ msg: err.message, type: 'error' }); }
  };

  const release = async (id) => {
    await api.post(`/tables/${id}/release`, {});
    load();
  };

  return (
    <div className="container">
      <h1 className="page-title">🪑 Table Reservation</h1>
      <div className="grid grid-4">
        {tables.map(t => (
          <div key={t.id} className="table-card">
            <div className="number">{t.number}</div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>{t.capacity} seats</div>
            <div style={{ marginTop: 8 }}>
              <span className={`badge badge-${t.status}`}>{t.status}</span>
            </div>
            {t.status === 'available' && user.role === 'student' && (
              <button className="btn btn-sm" style={{ marginTop: 10, width: '100%' }} onClick={() => reserve(t.id)}>
                Reserve
              </button>
            )}
            {t.status === 'reserved' && t.reservedBy === user.id && (
              <button className="btn btn-outline btn-sm" style={{ marginTop: 10, width: '100%' }} onClick={() => release(t.id)}>
                Release
              </button>
            )}
            {t.status === 'reserved' && t.reservedBy !== user.id && (
              <div style={{ fontSize: 11, color: '#6b7280', marginTop: 8 }}>
                Reserved until {new Date(t.reservedUntil).toLocaleTimeString()}
              </div>
            )}
          </div>
        ))}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}