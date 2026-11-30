import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ACCENTS } from '../App';
import Breadcrumb from '../components/Breadcrumb';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { useStore } from '../context/StoreContext';
import { loginActivity } from '../data/seed';
import '../styles/settings.css';

const nav = [
  { id: 'account', label: 'Account', icon: 'user', target: 'account' },
  { id: 'notifications', label: 'Notifications', icon: 'bell', target: 'notifications' },
  { id: 'appearance', label: 'Appearance', icon: 'palette', target: 'appearance' },
  { id: 'privacy', label: 'Privacy', icon: 'shield', target: 'privacy' },
  { id: 'security', label: 'Security', icon: 'lock', target: 'privacy' },
];

const LANGUAGES = ['English', 'हिन्दी (Hindi)', 'தமிழ் (Tamil)', 'తెలుగు (Telugu)', 'ಕನ್ನಡ (Kannada)', 'বাংলা (Bengali)', 'मराठी (Marathi)'];

function Switch({ checked, onChange, label, hint }) {
  return (
    <label className="switch-row">
      <span>
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
      <span className="switch">
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="switch__track" aria-hidden="true" />
      </span>
    </label>
  );
}

function LanguagePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);
  return (
    <div className={`dropdown lang-dropdown ${open ? 'is-open' : ''}`} ref={ref}>
      <button type="button" className="input dropdown__trigger" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="globe" size={18} /> {value}
        <Icon name="chevronDown" size={16} className="dropdown__chev" />
      </button>
      <ul className="dropdown-menu" role="listbox" aria-label="Language">
        {LANGUAGES.map((l) => (
          <li key={l} role="option" aria-selected={value === l}>
            <button type="button" onClick={() => { onChange(l); setOpen(false); }}>
              {l} {value === l && <Icon name="check" size={16} />}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Settings() {
  const { prefs, update, notify, resetDemo, logout } = useStore();
  const navigate = useNavigate();
  const [active, setActive] = useState('account');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [twoFactor, setTwoFactor] = useState(false);
  const [privacy, setPrivacy] = useState({ reviews: true, personalised: true, partners: false });
  const [currency, setCurrency] = useState('INR');
  const [deleteOpen, setDeleteOpen] = useState(false);

  const setPref = (k, v, msg) => {
    update((s) => ({ prefs: { ...s.prefs, [k]: v } }));
    if (msg) notify(msg);
  };

  const go = (item) => {
    setActive(item.id);
    document.getElementById(`set-${item.target}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const changePassword = (e) => {
    e.preventDefault();
    const er = {};
    if (!pw.current) er.current = 'Enter your current password';
    if (pw.next.length < 8 || !/\d/.test(pw.next)) er.next = 'Use at least 8 characters including a number';
    else if (pw.next === pw.current) er.next = 'New password must be different from the current one';
    if (!pw.confirm) er.confirm = 'Re-enter the new password';
    setPwErrors(er);
    if (Object.keys(er).length) return;
    setPw({ current: '', next: '', confirm: '' });
    notify('Password updated. Use it the next time you sign in.');
  };

  const pwField = (k, label, auto) => (
    <div className={`field ${pwErrors[k] ? 'field--invalid' : ''}`}>
      <label htmlFor={`pw-${k}`}>{label}</label>
      <input id={`pw-${k}`} className="input" type="password" autoComplete={auto} value={pw[k]} onChange={(e) => setPw((p) => ({ ...p, [k]: e.target.value }))} />
      {pwErrors[k] && <p className="field__error"><Icon name="alert" size={14} /> {pwErrors[k]}</p>}
    </div>
  );

  return (
    <div className="container page page--settings">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Your account', to: '/profile' }, { label: 'Settings' }]} />
      <div className="page-head">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Control how ShopEase looks, talks to you and keeps your account safe.</p>
        </div>
      </div>

      <div className="settings">
        <nav className="settings-nav" aria-label="Settings sections">
          {nav.map((n) => (
            <button key={n.id} type="button" className={`settings-nav__item ${active === n.id ? 'is-active' : ''}`} onClick={() => go(n)}>
              <Icon name={n.icon} size={18} /> {n.label}
            </button>
          ))}
        </nav>

        <div className="settings-body">
          <section id="set-account" className="card settings-section">
            <h2 className="card__title">Account</h2>
            <div className="settings-grid">
              <div className="field">
                <span className="field-label">Language</span>
                <LanguagePicker value={prefs.language} onChange={(l) => setPref('language', l, `Language set to ${l}`)} />
              </div>
              <div className="field">
                <label htmlFor="set-currency">Currency</label>
                <select id="set-currency" className="input" value={currency} onChange={(e) => { setCurrency(e.target.value); notify(`Prices will show in ${e.target.value} where available`); }}>
                  <option value="INR">Indian rupee (₹)</option>
                  <option value="USD">US dollar ($)</option>
                  <option value="AED">UAE dirham (AED)</option>
                </select>
              </div>
            </div>
          </section>

          <section id="set-notifications" className="card settings-section">
            <h2 className="card__title">Notifications</h2>
            <Switch label="Order updates by email" hint="Confirmations, shipping and delivery" checked={prefs.email} onChange={(v) => setPref('email', v, v ? 'Email updates on' : 'Email updates off')} />
            <Switch label="SMS alerts" hint="Delivery OTPs are always sent" checked={prefs.sms} onChange={(v) => setPref('sms', v, v ? 'SMS alerts on' : 'SMS alerts off')} />
            <Switch label="Push notifications" hint="On the ShopEase app and this browser" checked={prefs.push} onChange={(v) => setPref('push', v, v ? 'Push notifications on' : 'Push notifications off')} />
            <Switch label="Offers and deals" hint="At most one message a week" checked={prefs.offers} onChange={(v) => setPref('offers', v, v ? "You'll hear about deals" : 'Deal messages off')} />
          </section>

          <section id="set-appearance" className="card settings-section">
            <h2 className="card__title">Appearance</h2>
            <p className="muted settings-note">Pick an accent colour for buttons and highlights across the store.</p>
            <div className="accent-grid" role="radiogroup" aria-label="Accent colour">
              {Object.entries(ACCENTS).map(([key, a]) => (
                <button key={key} type="button" role="radio" aria-checked={prefs.accent === key} className={`accent ${prefs.accent === key ? 'is-active' : ''}`} onClick={() => setPref('accent', key, `${a.name} accent applied`)}>
                  <span className="accent__swatch" style={{ background: a.value }} />
                  {a.name}
                  {prefs.accent === key && <Icon name="check" size={16} />}
                </button>
              ))}
            </div>
          </section>

          <section id="set-privacy" className="card settings-section">
            <h2 className="card__title">Privacy</h2>
            <Switch label="Show my reviews publicly" hint="Your first name and city appear with reviews" checked={privacy.reviews} onChange={(v) => setPrivacy((p) => ({ ...p, reviews: v }))} />
            <Switch label="Personalised recommendations" hint="Based on what you browse and buy" checked={privacy.personalised} onChange={(v) => setPrivacy((p) => ({ ...p, personalised: v }))} />
            <Switch label="Share data with brand partners" hint="For warranty registration and offers" checked={privacy.partners} onChange={(v) => setPrivacy((p) => ({ ...p, partners: v }))} />
            <button type="button" className="btn btn--ghost btn--sm settings-inline-btn" onClick={() => notify("We'll email a copy of your data within 48 hours", 'info')}>
              <Icon name="download" size={16} /> Download my data
            </button>
          </section>

          <section id="set-security" className="card settings-section">
            <h2 className="card__title">Security</h2>
            <form className="pw-form" onSubmit={changePassword} noValidate>
              <h3>Change password</h3>
              {pwField('current', 'Current password', 'current-password')}
              <div className="settings-grid">
                {pwField('next', 'New password', 'new-password')}
                {pwField('confirm', 'Confirm new password', 'new-password')}
              </div>
              <button type="submit" className="btn btn--primary">Update password</button>
            </form>
            <Switch label="Two-step verification" hint="Ask for an OTP when signing in on a new device" checked={twoFactor} onChange={(v) => { setTwoFactor(v); notify(v ? 'Two-step verification is on' : 'Two-step verification is off', v ? 'success' : 'info'); }} />
            <h3 className="settings-sub">Where you're signed in</h3>
            <div className="activity-wrap">
              <table className="table activity-table">
                <thead>
                  <tr>
                    <th>Device</th>
                    <th>Location</th>
                    <th>IP address</th>
                    <th>Last active</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loginActivity.map((r) => (
                    <tr key={r.ip}>
                      <td>{r.device}</td>
                      <td>{r.location}</td>
                      <td className="mono">{r.ip}</td>
                      <td>{r.time}</td>
                      <td><span className={`badge ${r.status === 'Active now' ? 'badge--success' : r.status === 'Signed in' ? 'badge--info' : 'badge--neutral'}`}>{r.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn--ghost btn--sm settings-inline-btn" onClick={() => notify('Signed out of all other devices', 'info')}>
              <Icon name="logout" size={16} /> Sign out of all other devices
            </button>
          </section>

          <section className="card settings-section danger-zone">
            <h2 className="card__title">Reset and delete</h2>
            <div className="danger-row">
              <span>
                <strong>Reset demo data</strong>
                <small>Restores the sample cart, wishlist, orders and addresses.</small>
              </span>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => { resetDemo(); notify('Demo data restored'); }}>Reset data</button>
            </div>
            <div className="danger-row">
              <span>
                <strong>Delete account</strong>
                <small>Permanently removes your profile, orders and saved details.</small>
              </span>
              <button type="button" className="btn btn--danger btn--sm" onClick={() => setDeleteOpen(true)}>Delete account</button>
            </div>
          </section>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your account?"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDeleteOpen(false)}>Keep my account</button>
            <button type="button" className="btn btn--danger" onClick={() => { setDeleteOpen(false); logout(); notify('Your account has been deleted', 'info'); navigate('/'); }}>Delete account</button>
          </>
        }
      >
        <p>This removes your order history, saved addresses and reward points. It can't be undone.</p>
      </Modal>
    </div>
  );
}
