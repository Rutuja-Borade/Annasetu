import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Tables from './pages/Tables';
import Kitchen from './pages/Kitchen';
import Delivery from './pages/Delivery';
import Inventory from './pages/Inventory';
import Admin from './pages/Admin';

function Home() {
  const { user } = useAuth();
  if (user) {
    if (user.role === 'student') return <Navigate to="/menu" replace />;
    if (user.role === 'staff') return <Navigate to="/kitchen" replace />;
    if (user.role === 'runner') return <Navigate to="/delivery" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
  }
  return (
    <div className="container">
      <div className="hero">
        <h1>AnnaSetu</h1>
        <p>Smart Food. Smart Tables. Smart Campus.</p>
        <p style={{ marginTop: 16, fontSize: 14 }}>
          An AI-driven integrated smart campus canteen ecosystem
        </p>
        <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'center' }}>
          <a href="/login" className="btn" style={{ background: 'white', color: '#ff6b35' }}>Login</a>
          <a href="/register" className="btn" style={{ background: 'rgba(0,0,0,0.2)' }}>Register</a>
        </div>
      </div>
      <div className="grid grid-2">
        <div className="card">
          <h3>🍽️ Order Food</h3>
          <p style={{ color: '#6b7280', marginTop: 8 }}>Browse the menu, order ahead, skip the queue.</p>
        </div>
        <div className="card">
          <h3>🪑 Reserve Tables</h3>
          <p style={{ color: '#6b7280', marginTop: 8 }}>Book your favorite spot with QR check-in.</p>
        </div>
        <div className="card">
          <h3>🛵 Home Delivery</h3>
          <p style={{ color: '#6b7280', marginTop: 8 }}>Track your order from kitchen to doorstep.</p>
        </div>
        <div className="card">
          <h3>🤖 AI Insights</h3>
          <p style={{ color: '#6b7280', marginTop: 8 }}>Demand forecasting & smart recommendations.</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/menu" element={<ProtectedRoute><Menu /></ProtectedRoute>} />
        <Route path="/cart" element={<ProtectedRoute roles={['student']}><Cart /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/tables" element={<ProtectedRoute><Tables /></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute roles={['staff', 'admin']}><Kitchen /></ProtectedRoute>} />
        <Route path="/delivery" element={<ProtectedRoute roles={['runner']}><Delivery /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute roles={['staff', 'admin']}><Inventory /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Admin /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}