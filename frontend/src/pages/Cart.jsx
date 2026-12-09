
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

export default function Cart() {
  const {
    cart, cartTotal, updateQty,
    clearCart, user, refreshUser
  } = useAuth();

  const [type, setType] = useState('pickup');
  const [notes, setNotes] = useState('');
  const [tableId, setTableId] = useState('');
  const [tables, setTables] = useState([]);
  const [toast, setToast] = useState(null);
  const [placing, setPlacing] = useState(false);

  const [address, setAddress] = useState({
    location: '',
    building: '',
    block: '',
    floor: '',
    room: '',
    phone: '',
    landmark: '',
    instructions: ''
  });

  const navigate = useNavigate();

  useEffect(() => {
    api.get('/tables')
      .then(setTables)
      .catch(err => {
        setToast({
          msg: err.message,
          type: 'error'
        });
      });
  }, []);

  const updateAddress = (field, value) => {
    setAddress(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const placeOrder = async () => {
    if (placing) return;

    if (type === 'delivery') {
      if (!address.location || !address.building.trim()) {
        setToast({
          msg: 'Please enter your delivery location',
          type: 'error'
        });
        return;
      }

      if (!/^[0-9]{10}$/.test(address.phone)) {
        setToast({
          msg: 'Enter a valid 10-digit mobile number',
          type: 'error'
        });
        return;
      }
    }

    setPlacing(true);

    try {
      await api.post('/orders', {
        items: cart.map(c => ({
          menuId: c.menuId,
          qty: c.qty
        })),
        type,
        notes,
        tableId: type === 'pickup'
          ? tableId || null
          : null,
        deliveryAddress: type === 'delivery'
          ? address
          : null
      });

      clearCart();
      await refreshUser();

      navigate('/orders');

    } catch (err) {
      setToast({
        msg: err.message,
        type: 'error'
      });
    } finally {
      setPlacing(false);
    }
  };

  const fieldStyle = {
    width: '100%',
    padding: '11px',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    marginBottom: 12,
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 6
  };

  if (!cart.length) return (
    <div className="container">
      <div className="empty">
        <h2>🛒 Cart is empty</h2>
        <p style={{ marginTop: 8 }}>
          Add items from the menu to get started
        </p>
      </div>
    </div>
  );

  return (
    <div className="container">
      <h1 className="page-title">🛒 Cart</h1>

      <div
        className="grid grid-2"
        style={{ alignItems: 'flex-start' }}
      >

        {/* Cart items */}

        <div className="card">
          {cart.map(i => (
            <div key={i.menuId} className="cart-item">
              <div>
                <div style={{ fontWeight: 600 }}>
                  {i.image} {i.name}
                </div>

                <div style={{
                  fontSize: 13,
                  color: '#6b7280'
                }}>
                  ₹{i.price} × {i.qty}
                </div>
              </div>

              <div className="qty-controls">
                <button
                  disabled={placing}
                  onClick={() => updateQty(i.menuId, -1)}
                >
                  −
                </button>

                <span style={{
                  width: 20,
                  textAlign: 'center'
                }}>
                  {i.qty}
                </span>

                <button
                  disabled={placing}
                  onClick={() => updateQty(i.menuId, 1)}
                >
                  +
                </button>
              </div>
            </div>
          ))}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 16,
            fontWeight: 700,
            fontSize: 18
          }}>
            <span>Total</span>

            <span style={{ color: '#ff6b35' }}>
              ₹{cartTotal}
            </span>
          </div>
        </div>

        {/* Order details */}

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>
            Order Details
          </h3>

          <div style={{
            display: 'flex',
            gap: 8,
            marginBottom: 16
          }}>

            <button
              className={`btn ${
                type === 'pickup' ? '' : 'btn-outline'
              }`}
              onClick={() => setType('pickup')}
              style={{ flex: 1 }}
            >
              🏪 Pickup
            </button>

            <button
              className={`btn ${
                type === 'delivery' ? '' : 'btn-outline'
              }`}
              onClick={() => setType('delivery')}
              style={{ flex: 1 }}
            >
              🛵 Campus Delivery
            </button>
          </div>

          {/* Pickup table selection */}

          {type === 'pickup' && (
            <select
              value={tableId}
              onChange={e => setTableId(e.target.value)}
              style={fieldStyle}
            >
              <option value="">
                Dine-in? Select table (optional)
              </option>

              {tables
                .filter(t => t.status === 'available')
                .map(t => (
                  <option key={t.id} value={t.id}>
                    Table {t.number} ({t.capacity} seats)
                  </option>
                ))}
            </select>
          )}

          {/* Campus delivery address */}

          {type === 'delivery' && (
            <div style={{
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 12,
              padding: 16,
              marginBottom: 16
            }}>

              <h3 style={{
                color: '#166534',
                marginBottom: 8
              }}>
                📍 Campus Delivery Address
              </h3>

              <p style={{
                fontSize: 12,
                color: '#64748b',
                marginBottom: 16
              }}>
                Enter your exact campus location.
              </p>

              <label style={labelStyle}>
                Campus location *
              </label>

              <select
                style={fieldStyle}
                value={address.location}
                onChange={e =>
                  updateAddress('location', e.target.value)
                }
              >
                <option value="">Select location</option>
                <option value="College Building">
                  College Building
                </option>
                <option value="Boys Hostel">
                  Boys Hostel
                </option>
                <option value="Girls Hostel">
                  Girls Hostel
                </option>
                <option value="Library">Library</option>
                <option value="Sports Ground">
                  Sports Ground
                </option>
                <option value="Other">Other</option>
              </select>

              <label style={labelStyle}>
                Department / Building name *
              </label>

              <input
                style={fieldStyle}
                placeholder="e.g. Computer Engineering"
                value={address.building}
                onChange={e =>
                  updateAddress('building', e.target.value)
                }
              />

              <label style={labelStyle}>
                Block / Wing
              </label>

              <input
                style={fieldStyle}
                placeholder="e.g. A Block"
                value={address.block}
                onChange={e =>
                  updateAddress('block', e.target.value)
                }
              />

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10
              }}>

                <div>
                  <label style={labelStyle}>Floor</label>

                  <input
                    style={fieldStyle}
                    placeholder="e.g. 3rd"
                    value={address.floor}
                    onChange={e =>
                      updateAddress('floor', e.target.value)
                    }
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Room number
                  </label>

                  <input
                    style={fieldStyle}
                    placeholder="e.g. 305"
                    value={address.room}
                    onChange={e =>
                      updateAddress('room', e.target.value)
                    }
                  />
                </div>
              </div>

              <label style={labelStyle}>
                Contact number *
              </label>

              <input
                type="tel"
                maxLength={10}
                style={fieldStyle}
                placeholder="10-digit mobile number"
                value={address.phone}
                onChange={e =>
                  updateAddress(
                    'phone',
                    e.target.value.replace(/\D/g, '')
                  )
                }
              />

              <label style={labelStyle}>
                Nearby landmark
              </label>

              <input
                style={fieldStyle}
                placeholder="e.g. Near computer lab"
                value={address.landmark}
                onChange={e =>
                  updateAddress('landmark', e.target.value)
                }
              />

              <label style={labelStyle}>
                Delivery instructions
              </label>

              <textarea
                style={fieldStyle}
                rows={2}
                placeholder="e.g. Call me after reaching"
                value={address.instructions}
                onChange={e =>
                  updateAddress(
                    'instructions',
                    e.target.value
                  )
                }
              />

            </div>
          )}

          {/* Food instructions */}

          <textarea
            placeholder="Food instructions (optional)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            style={fieldStyle}
          />

          {/* Student wallet */}

          <div style={{
            background: '#f9fafb',
            padding: 12,
            borderRadius: 8,
            fontSize: 13,
            marginBottom: 12
          }}>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
              <span>Wallet balance</span>
              <span>₹{user.wallet?.toFixed(0)}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 8,
              color: user.wallet < cartTotal
                ? '#ef4444'
                : '#10b981'
            }}>
              <span>After order</span>

              <span>
                ₹{(user.wallet - cartTotal).toFixed(0)}
              </span>
            </div>
          </div>

          <button
            className="btn"
            style={{ width: '100%' }}
            onClick={placeOrder}
            disabled={placing || user.wallet < cartTotal}
          >
            {placing
              ? 'Placing order...'
              : user.wallet < cartTotal
              ? 'Insufficient balance'
              : `Place Order · ₹${cartTotal}`}
          </button>

        </div>
      </div>

      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
