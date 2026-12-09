import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return setLoading(false);
    api.get('/auth/me')
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { token, user } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', token);
    setUser(user);
    return user;
  };

  const register = async (name, email, password, role) => {
    const { token, user } = await api.post('/auth/register', { name, email, password, role });
    localStorage.setItem('token', token);
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setCart([]);
  };

  const refreshUser = async () => {
    const u = await api.get('/auth/me');
    setUser(u);
  };

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuId === item.id);
      if (existing) return prev.map(i => i.menuId === item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { menuId: item.id, name: item.name, price: item.price, qty: 1, image: item.image }];
    });
  };

  const updateQty = (menuId, delta) => {
    setCart(prev => prev.map(i => i.menuId === menuId ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <AuthContext.Provider value={{ user, cart, cartTotal, login, register, logout, addToCart, updateQty, clearCart, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);