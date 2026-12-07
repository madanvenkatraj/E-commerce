import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import SmartImage from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { formatDate, formatPrice } from '../utils/format';
import { downloadInvoice } from '../utils/invoice';
import '../styles/orders.css';

const FILTERS = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Returned'];

export const statusTone = {
  Delivered: 'success',
  Shipped: 'info',
  Processing: 'warning',
  Pending: 'neutral',
  Cancelled: 'success',
  Returned: 'neutral',
};

const statusNote = (o) => {
  const d = new Date(`${o.date}T00:00:00`);
  if (o.status === 'Delivered') {
    d.setDate(d.getDate() + 3);
    return `Delivered on ${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
  }
  if (o.status === 'Cancelled') return 'Cancelled at your request. Refund completed to the original payment method.';
  d.setDate(d.getDate() + (o.status === 'Shipped' ? 4 : 6));
  return `Arriving by ${d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}`;
};

export default function OrderHistory() {
  const { orders, addToCart, notify, user } = useStore();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [tracking, setTracking] = useState(null);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f, f === 'All' ? orders.length : orders.filter((o) => o.status === f).length])), [orders]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'All' && o.status !== filter) return false;
      if (q && !o.id.toLowerCase().includes(q) && !o.items.some((i) => i.name.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [orders, filter, query]);

  if (!user) {
    return (
      <div className="container page">
        <EmptyState icon="package" title="Sign in to see your orders" text="Track deliveries, download invoices and reorder in one tap once you sign in." actionLabel="Sign in" actionTo="/login" />
      </div>
    );
  }

  const buyAgain = (o) => {
    o.items.forEach((i) => addToCart(i.id, { qty: i.qty }));
    notify(`Added ${o.items.length} ${o.items.length === 1 ? 'item' : 'items'} from ${o.id} to your cart`);
  };

  return (
    <div className="container page page--orders">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Your account', to: '/profile' }, { label: 'Orders' }]} />
      <div className="page-head">
        <div>
          <h1 className="page-title">Your orders</h1>
          <p className="page-sub">Track, return or buy things again.</p>
        </div>
        <label className="oh-search">
          <Icon name="search" size={18} />
          <span className="visually-hidden">Search orders</span>
          <input className="input" type="search" placeholder="Search by order ID or product" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      <div className="tabs oh-tabs" role="tablist" aria-label="Filter orders by status">
        {FILTERS.map((f) => (
          <button key={f} type="button" role="tab" className="tab" aria-selected={filter === f} onClick={() => setFilter(f)}>
            {f} <span className="oh-tabs__count">{counts[f]}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        query.trim() ? (
          <EmptyState icon="search" title={`No orders match “${query.trim()}”`} text="Check the order ID or try a product name instead." />
        ) : (
          <EmptyState icon="package" title="You haven't placed any orders yet" text="When you buy something, you'll be able to track it here." actionLabel="Start shopping" actionTo="/products" />
        )
      ) : (
        <div className="oh-list">
          {list.map((o) => (
            <article key={o.id} className="oh-card">
              <header className="oh-card__head">
                <dl>
                  <div><dt>Order placed</dt><dd>{formatDate(o.date)}</dd></div>
                  <div><dt>Total</dt><dd>{formatPrice(o.total)}</dd></div>
                  <div><dt>Paid by</dt><dd>{o.payment}</dd></div>
                  <div><dt>Ship to</dt><dd>{o.address}</dd></div>
                </dl>
                <div className="oh-card__id">
                  <span>Order {o.id}</span>
                  <button type="button" className="btn btn--link" onClick={() => downloadInvoice(o)}>
                    <Icon name="download" size={15} /> Download invoice
                  </button>
                </div>
              </header>

              <div className="oh-card__body">
                <div className="oh-card__items">
                  <p className="oh-status">
                    <span className={`badge badge--${statusTone[o.status]}`}>{o.status}</span>
                    <span>{statusNote(o)}</span>
                  </p>
                  <ul>
                    {o.items.map((it) => (
                      <li key={`${o.id}-${it.id}`} className="oh-item">
                        <Link to={`/product/${it.id}`} className="oh-item__img" tabIndex={-1} aria-hidden="true">
                          <SmartImage src={it.image} alt="" label={it.name} />
                        </Link>
                        <div className="oh-item__text">
                          <Link to={`/product/${it.id}`} className="oh-item__name">{it.name}</Link>
                          <span className="muted">Qty {it.qty}, {formatPrice(it.price)} each</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="oh-card__actions">
                  {o.status !== 'Cancelled' && (
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => setTracking(tracking === o.id ? null : o.id)} aria-expanded={tracking === o.id}>
                      <Icon name="truck" size={16} /> {tracking === o.id ? 'Hide tracking' : 'Track order'}
                    </button>
                  )}
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => buyAgain(o)}>
                    <Icon name="returns" size={16} /> Buy it again
                  </button>
                  <Link to="/contact" className="btn btn--ghost btn--sm">
                    <Icon name="help" size={16} /> Get help
                  </Link>
                </div>
              </div>

              {tracking === o.id && (
                <div className="oh-track" role="status">
                  <span className="spinner" />
                  <span>Fetching live tracking from the courier partner…</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
