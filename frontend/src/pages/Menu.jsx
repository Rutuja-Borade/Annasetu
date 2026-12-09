import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function Menu() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('All');
  const [toast, setToast] = useState(null);
  const { addToCart, user } = useAuth();

  useEffect(() => { api.get('/menu').then(setItems); }, []);

  const categories = ['All', ...new Set(items.map(i => i.category))];
  const filtered = category === 'All' ? items : items.filter(i => i.category === category);

  const handleAdd = (item) => {
    addToCart(item);
    setToast({ msg: `${item.name} added to cart`, type: 'success' });
  };

  return (
    <div className="container">
      <h1 className="page-title">🍽️ Menu</h1>
      <div className="tabs">
        {categories.map(c => (
          <button key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>{c}</button>
        ))}
      </div>
      <div className="grid grid-3">
        {filtered.map(item => (
          <div key={item.id} className="card menu-item">
            <div className="emoji">{item.image}</div>
            <h3>{item.name}</h3>
            <div className="meta">
              <span className={`veg-dot ${item.veg ? '' : 'non'}`} />
              <span>{item.veg ? 'Veg' : 'Non-veg'}</span>
              <span>⏱ {item.prepTime} min</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
              <span className="price">₹{item.price}</span>
              {user.role === 'student' && (
                <button className="btn btn-sm" onClick={() => handleAdd(item)} disabled={!item.available}>
                  {item.available ? 'Add' : 'Unavailable'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}