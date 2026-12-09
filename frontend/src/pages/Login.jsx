import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) { setError(err.message); }
  };

  const quick = (e, p) => { setEmail(e); setPassword(p); };

  return (
    <div className="container">
      <form className="form card" onSubmit={submit} style={{ marginTop: 40 }}>
        <h2>Login to AnnaSetu</h2>
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        {error && <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>}
        <button className="btn" type="submit">Login</button>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#6b7280' }}>
          No account? <Link to="/register" style={{ color: '#ff6b35' }}>Register</Link>
        </p>
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>Quick demo accounts:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className="btn-outline btn btn-sm" onClick={() => quick('student@annasetu.com', 'student123')}>Student</button>
            <button type="button" className="btn-outline btn btn-sm" onClick={() => quick('staff@annasetu.com', 'staff123')}>Staff</button>
            <button type="button" className="btn-outline btn btn-sm" onClick={() => quick('runner@annasetu.com', 'runner123')}>Runner</button>
            <button type="button" className="btn-outline btn btn-sm" onClick={() => quick('admin@annasetu.com', 'admin123')}>Admin</button>
          </div>
        </div>
      </form>
    </div>
  );
}