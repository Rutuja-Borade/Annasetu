
import { useEffect, useState } from 'react';
import { api } from '../api';
import './Delivery.css';

const STAGES = [
  'assigned',
  'picked-up',
  'out-for-delivery',
  'delivered'
];

const NEXT_STATUS = {
  assigned: 'picked-up',
  'picked-up': 'out-for-delivery',
  'out-for-delivery': 'delivered'
};

const ACTION_LABELS = {
  assigned: 'Confirm Food Pickup',
  'picked-up': 'Start Delivery',
  'out-for-delivery': 'Mark as Delivered'
};

const money = value =>
  `₹${Number(value || 0).toFixed(2)}`;

const formatStatus = status =>
  (status || 'unknown').replace(/-/g, ' ');

function DeliveryTracker({ status }) {
  const current = STAGES.indexOf(status);

  return (
    <div className="runner-tracker">
      {STAGES.map((stage, index) => (
        <div
          key={stage}
          className={`runner-step ${
            index <= current ? 'completed' : ''
          }`}
        >
          <div className="runner-step-circle">
            {index <= current ? '✓' : index + 1}
          </div>
          <span>{formatStatus(stage)}</span>
        </div>
      ))}
    </div>
  );
}

function OrderCard({ order, mode, onAction, busy }) {
  const address =
    order.deliveryAddress || order.address;

  const addressText =
    typeof address === 'string'
      ? address
      : [
    address?.location,
    address?.building,
    address?.department,
    address?.block,
    address?.floor ? `Floor ${address.floor}` : '',
    address?.room ? `Room ${address.room}` : '',
    address?.landmark ? `Near ${address.landmark}` : ''
  ].filter(Boolean).join(', ');

  return (
    <div className="runner-order-card">

      <div className="runner-order-header">
        <div>
          <small>ORDER ID</small>
          <h3>#{String(order.id).slice(0, 8).toUpperCase()}</h3>
        </div>

        <span className={`runner-status ${order.status}`}>
          {formatStatus(order.status)}
        </span>
      </div>

      <div className="runner-customer">
        <div className="runner-avatar">
          {(order.userName || 'Student')[0].toUpperCase()}
        </div>

        <div>
          <strong>{order.userName || 'Student'}</strong>
          <small>Campus customer</small>
        </div>
      </div>

      <div className="runner-location">
        <div className="runner-location-row">
          <span>🏪</span>
          <div>
            <small>Pickup location</small>
            <strong>
              {order.canteenName || 'Campus Canteen'}
            </strong>
          </div>
        </div>

        <div className="runner-location-row">
          <span>📍</span>
          <div>
            <small>Delivery location</small>
            <strong>
              {addressText || 'Address not provided'}
            </strong>

            {address?.instructions && (
              <p>{address.instructions}</p>
            )}
          </div>
        </div>
      </div>

      {(order.phone || address?.phone) && (
        <a
          className="runner-call"
          href={`tel:${order.phone || address.phone}`}
        >
          📞 Call Customer
        </a>
      )}

      <div className="runner-items">
        <h4>Order items</h4>

        {(order.items || []).map((item, index) => (
          <div
            className="runner-item"
            key={`${item.menuId}-${index}`}
          >
            <span>{item.name}</span>
            <strong>× {item.qty}</strong>
          </div>
        ))}
      </div>

      {mode === 'active' && (
        <DeliveryTracker status={order.status} />
      )}

      <div className="runner-order-footer">
        <div>
          <small>Order amount</small>
          <strong>
            {order.total != null
              ? money(order.total)
              : 'Not available'}
          </strong>
        </div>

        <div>
          <small>Delivery earning</small>
          <strong className="runner-green">
            {money(order.deliveryEarning ?? 15)}
          </strong>
        </div>
      </div>

      {mode === 'available' && (
        <button
          className="runner-primary-btn"
          disabled={busy}
          onClick={() => onAction(order)}
        >
          {busy ? 'Please wait...' : 'Accept Delivery →'}
        </button>
      )}

      {mode === 'active' && NEXT_STATUS[order.status] && (
        <button
          className="runner-primary-btn"
          disabled={busy}
          onClick={() => onAction(order)}
        >
          {busy
            ? 'Updating...'
            : ACTION_LABELS[order.status]}
        </button>
      )}

      {mode === 'history' && order.deliveredAt && (
        <div className="runner-completed-date">
          Completed on{' '}
          {new Date(order.deliveredAt).toLocaleString()}
        </div>
      )}

    </div>
  );
}

export default function Delivery() {
  const [available, setAvailable] = useState([]);
  const [active, setActive] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({});
  const [wallet, setWallet] = useState({});
  const [tab, setTab] = useState('available');

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const results = await Promise.all([
        api.get('/delivery/available'),
        api.get('/delivery/active'),
        api.get('/delivery/history'),
        api.get('/delivery/stats'),
        api.get('/delivery/wallet')
      ]);

      setAvailable(results[0]);
      setActive(results[1]);
      setHistory(results[2]);
      setStats(results[3]);
      setWallet(results[4]);
      setError('');
    } catch (err) {
      setError(
        err.message || 'Unable to load delivery data'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();

    const timer = setInterval(load, 4000);

    return () => clearInterval(timer);
  }, []);

  const claimOrder = async order => {
    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api.post(
        `/delivery/${order.id}/claim`,
        {}
      );

      setSuccess('Delivery accepted successfully!');
      setTab('active');
      await load();
    } catch (err) {
      setError(err.message || 'Unable to accept order');
    } finally {
      setBusy(false);
    }
  };

  const updateDelivery = async order => {
    const nextStatus = NEXT_STATUS[order.status];

    if (!nextStatus) return;

    if (
      nextStatus === 'delivered' &&
      !window.confirm('Confirm successful delivery?')
    ) {
      return;
    }

    setBusy(true);
    setError('');
    setSuccess('');

    try {
      await api.patch(
        `/delivery/${order.id}/status`,
        { status: nextStatus }
      );

      setSuccess(
        nextStatus === 'delivered'
          ? 'Delivery completed! Earnings updated.'
          : 'Delivery status updated successfully.'
      );

      if (nextStatus === 'delivered') {
        setTab('history');
      }

      await load();
    } catch (err) {
      setError(err.message || 'Unable to update delivery');
    } finally {
      setBusy(false);
    }
  };

  const statCards = [
    {
      icon: '📦',
      label: 'Available Orders',
      value: stats.availableOrders ?? 0,
      color: 'blue'
    },
    {
      icon: '🛵',
      label: 'Active Deliveries',
      value: stats.activeDeliveries ?? 0,
      color: 'orange'
    },
    {
      icon: '✓',
      label: 'Completed Today',
      value: stats.completedToday ?? 0,
      color: 'green'
    },
    {
      icon: '₹',
      label: "Today's Earnings",
      value: money(stats.todayEarnings),
      color: 'purple'
    }
  ];

  const tabs = [
    {
      id: 'available',
      label: 'Available Orders',
      count: available.length
    },
    {
      id: 'active',
      label: 'Active Deliveries',
      count: active.length
    },
    {
      id: 'history',
      label: 'Delivery History'
    },
    {
      id: 'wallet',
      label: 'My Wallet'
    }
  ];

  const visibleOrders =
    tab === 'available'
      ? available
      : tab === 'active'
      ? active
      : history;

  return (
    <div className="runner-page">

      {/* Dashboard header */}

      <header className="runner-hero">
        <div>
          <div className="runner-eyebrow">
            ANNASETU / RUNNER PORTAL
          </div>

          <h1>Delivery Dashboard</h1>

          <p>
            Manage your campus deliveries,
            track orders and monitor your earnings.
          </p>
        </div>

        <button
          className="runner-refresh"
          onClick={load}
        >
          ↻ Refresh
        </button>
      </header>

      {/* Notifications */}

      {error && (
        <div className="runner-alert error">
          {error}
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      {success && (
        <div className="runner-alert success">
          {success}
          <button onClick={() => setSuccess('')}>×</button>
        </div>
      )}

      {/* Statistics */}

      <section className="runner-stats">
        {statCards.map(card => (
          <div
            className="runner-stat-card"
            key={card.label}
          >
            <div className={`runner-stat-icon ${card.color}`}>
              {card.icon}
            </div>

            <div>
              <p>{card.label}</p>
              <h2>{card.value}</h2>
            </div>
          </div>
        ))}
      </section>

      {/* Navigation */}

      <nav className="runner-tabs">
        {tabs.map(item => (
          <button
            key={item.id}
            className={tab === item.id ? 'selected' : ''}
            onClick={() => setTab(item.id)}
          >
            {item.label}

            {item.count !== undefined && (
              <span>{item.count}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Wallet section */}

      {tab === 'wallet' ? (
        <section className="runner-wallet-section">

          <div className="runner-wallet-card">
            <small>ANNASETU RUNNER WALLET</small>

            <p>Available earnings</p>

            <h1>{money(wallet.balance)}</h1>

            <div className="runner-wallet-summary">
              <div>
                <small>Today's earnings</small>
                <h3>{money(wallet.todayEarnings)}</h3>
              </div>

              <div>
                <small>Total earnings</small>
                <h3>{money(wallet.totalEarnings)}</h3>
              </div>
            </div>

            <small>Simulated wallet · Prototype</small>
          </div>

          <div className="runner-transactions">
            <h2>Transaction History</h2>

            {!wallet.transactions?.length && (
              <p className="runner-muted">
                No transactions yet.
              </p>
            )}

            {(wallet.transactions || []).map(t => (
              <div
                className="runner-transaction"
                key={t.id}
              >
                <div className="runner-transaction-icon">
                  ↙
                </div>

                <div className="runner-transaction-info">
                  <strong>{t.description}</strong>

                  <small>
                    Order #{String(t.orderId).slice(0, 8)}
                  </small>

                  <small>
                    {t.date
                      ? new Date(t.date).toLocaleString()
                      : ''}
                  </small>
                </div>

                <strong className="runner-green">
                  +{money(t.amount)}
                </strong>
              </div>
            ))}
          </div>

        </section>
      ) : (
        <section>

          <div className="runner-section-heading">
            <h2>
              {tabs.find(item => item.id === tab)?.label}
            </h2>

            <span>{visibleOrders.length} orders</span>
          </div>

          {loading ? (
            <div className="runner-empty">
              Loading deliveries...
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="runner-empty">
              <div className="runner-empty-icon">📦</div>

              <h3>No {tab} deliveries</h3>

              <p>
                {tab === 'available'
                  ? 'New orders will appear when food is ready.'
                  : 'Your deliveries will appear here.'}
              </p>
            </div>
          ) : (
            <div className="runner-orders-grid">
              {visibleOrders.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  mode={tab}
                  busy={busy}
                  onAction={
                    tab === 'available'
                      ? claimOrder
                      : updateDelivery
                  }
                />
              ))}
            </div>
          )}

        </section>
      )}

      <footer className="runner-footer">
        AnnaSetu • Smart Campus Delivery Management
      </footer>

    </div>
  );
}
