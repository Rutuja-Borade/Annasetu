import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, cart } = useAuth();
  const navigate = useNavigate();

  const links = {
    student: [
      { to: '/menu', label: '🍽️ Menu' },
      { to: '/cart', label: `🛒 Cart (${cart.length})` },
      { to: '/orders', label: '📦 Orders' },
      { to: '/tables', label: '🪑 Tables' }
    ],
    staff: [
      { to: '/kitchen', label: '👨‍🍳 Kitchen' },
      { to: '/inventory', label: '📦 Inventory' }
    ],
    runner: [
      { to: '/delivery', label: '🛵 Deliveries' }
    ],
    admin: [
      { to: '/admin', label: '📊 Dashboard' },
      { to: '/kitchen', label: '👨‍🍳 Kitchen' },
      { to: '/inventory', label: '📦 Inventory' },
      { to: '/tables', label: '🪑 Tables' }
    ]
  };

  return (
    <nav className="nav">
      <Link to="/" className="logo">
        AnnaSetu
        <small>Smart Food. Smart Tables.</small>
      </Link>
      <div className="nav-links">
        {user && (
          <>
            {links[user.role]?.map(l => (
              <Link key={l.to} to={l.to}>{l.label}</Link>
            ))}
            <span className="wallet">₹{user.wallet?.toFixed(0) || 0}</span>
            <button onClick={() => { logout(); navigate('/login'); }}>
              {user.name} · Logout
            </button>
          </>
        )}
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}