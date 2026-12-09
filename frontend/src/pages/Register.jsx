import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form.name, form.email, form.password, form.role);
      navigate('/');
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container">
      <form className="form card" onSubmit={submit} style={{ marginTop: 40 }}>
        <h2>Create Account</h2>
        <input placeholder="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
          <option value="student">Student / Faculty</option>
          <option value="staff">Canteen Staff</option>
          <option value="runner">Delivery Runner</option>
        </select>
        {error && <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>}
        <button className="btn" type="submit">Register</button>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
          Already have account? <Link to="/login" style={{ color: '#ff6b35' }}>Login</Link>
        </p>
      </form>
    </div>
  );
}