import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState('');

  const load = () => api.get('/inventory').then(setItems);

  useEffect(() => { load(); }, []);

  const save = async () => {
    await api.patch(`/inventory/${editing.id}`, { quantity: Number(value) });
    setEditing(null); setValue(''); load();
  };

  return (
    <div className="container">
      <h1 className="page-title">📦 Inventory</h1>
      <div className="card">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>
              <th style={{ padding: 10 }}>Item</th>
              <th style={{ padding: 10 }}>Quantity</th>
              <th style={{ padding: 10 }}>Threshold</th>
              <th style={{ padding: 10 }}>Status</th>
              <th style={{ padding: 10 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 10, fontWeight: 600 }}>{i.item}</td>
                <td style={{ padding: 10 }}>
                  {editing?.id === i.id
                    ? <input type="number" value={value} onChange={e => setValue(e.target.value)} style={{ width: 80 }} />
                    : `${i.quantity} ${i.unit}`}
                </td>
                <td style={{ padding: 10 }}>{i.threshold} {i.unit}</td>
                <td style={{ padding: 10 }}>
                  {i.low
                    ? <span className="badge" style={{ background: '#fee2e2', color: '#991b1b' }}>Low Stock</span>
                    : <span className="badge badge-ready">OK</span>}
                </td>
                <td style={{ padding: 10 }}>
                  {editing?.id === i.id
                    ? <>
                        <button className="btn btn-sm" onClick={save}>Save</button>
                        <button className="btn btn-outline btn-sm" style={{ marginLeft: 6 }} onClick={() => setEditing(null)}>Cancel</button>
                      </>
                    : <button className="btn btn-outline btn-sm" onClick={() => { setEditing(i); setValue(i.quantity); }}>Edit</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}