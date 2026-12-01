import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import { Logo } from '../components/Header';
import { useStore } from '../context/StoreContext';
import { demoUser } from '../data/seed';
import { isValidEmail, isValidPhone } from '../utils/format';
import { SocialButtons } from './Login';
import '../styles/auth.css';

const rules = [
  { id: 'len', label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { id: 'num', label: 'One number', test: (v) => /\d/.test(v) },
  { id: 'let', label: 'One letter', test: (v) => /[a-z]/i.test(v) },
];

export default function Register() {
  const { login, notify } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false, offers: true });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [policy, setPolicy] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter your full name';
    if (!isValidEmail(form.email)) errs.email = 'Enter an email address like name@example.com';
    if (!isValidPhone(form.phone)) errs.phone = 'Enter a 10-digit Indian mobile number';
    if (!rules.every((r) => r.test(form.password))) errs.password = 'Password does not meet all the requirements below';
    if (!form.confirm) errs.confirm = 'Re-enter your password';
    else if (form.confirm !== form.password) errs.confirm = "Passwords don't match";
    if (!form.terms) errs.terms = 'Accept the terms to create your account';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    login({ ...demoUser, name: form.name.trim(), email: form.email.trim(), phone: form.phone, memberSince: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }), rewardPoints: 100 });
    notify(`Welcome to ShopEase, ${form.name.trim().split(' ')[0]}! 100 reward points added.`);
    navigate('/');
  };

  const error = (k) => errors[k] && <p className="field__error"><Icon name="alert" size={14} /> {errors[k]}</p>;

  return (
    <div className="auth auth--register">
      <div className="auth__card auth__card--solo">
        <Logo />
        <h1>Create your account</h1>
        <p className="auth__sub">Join 4 crore shoppers. It takes less than a minute.</p>
        <SocialButtons />
        <div className="auth__divider"><span>or sign up with email</span></div>
        <form onSubmit={submit} noValidate className="auth__form">
          <div className={`field ${errors.name ? 'field--invalid' : ''}`}>
            <label htmlFor="reg-name">Full name</label>
            <input id="reg-name" className="input" autoComplete="name" placeholder="e.g. Priya Sharma" value={form.name} onChange={set('name')} />
            {error('name')}
          </div>
          <div className={`field ${errors.email ? 'field--invalid' : ''}`}>
            <label htmlFor="reg-email">Email</label>
            <input id="reg-email" className="input" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
            {error('email')}
          </div>
          <div className={`field field--phone ${errors.phone ? 'field--invalid' : ''}`}>
            <label htmlFor="reg-phone">Mobile number</label>
            <div className="phone-input">
              <span>+91</span>
              <input id="reg-phone" className="input" inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder="10-digit number" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '') }))} />
            </div>
            {error('phone')}
          </div>
          <div className={`field ${errors.password ? 'field--invalid' : ''}`}>
            <label htmlFor="reg-password">Password</label>
            <div className="input-wrap">
              <input id="reg-password" className="input" type={showPw ? 'text' : 'password'} autoComplete="new-password" placeholder="Create a password" value={form.password} onChange={set('password')} />
              <button type="button" className="icon-btn input-wrap__btn" onClick={() => setShowConfirm((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}>
                <Icon name={showPw ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
            <ul className="pw-rules" aria-label="Password requirements">
              {rules.map((r) => (
                <li key={r.id} className={r.test(form.password) ? 'is-met' : ''}>
                  <Icon name={r.test(form.password) ? 'check' : 'minus'} size={14} stroke={2.4} /> {r.label}
                </li>
              ))}
            </ul>
            {error('password')}
          </div>
          <div className={`field ${errors.confirm ? 'field--invalid' : ''}`}>
            <label htmlFor="reg-confirm">Confirm password</label>
            <div className="input-wrap">
              <input id="reg-confirm" className="input" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter password" value={form.confirm} onChange={set('confirm')} />
              <button type="button" className="icon-btn input-wrap__btn" onClick={() => setShowConfirm((s) => !s)} aria-label={showConfirm ? 'Hide password' : 'Show password'}>
                <Icon name={showConfirm ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
            {error('confirm')}
          </div>
          <label className="check auth__terms">
            <input type="checkbox" checked={form.terms} onChange={set('terms')} />
            <span>
              I agree to the{' '}
              <button type="button" className="btn btn--link inline-link" onClick={(e) => { e.preventDefault(); setPolicy('terms'); }}>Terms of Use</button>
              {' '}and{' '}
              <button type="button" className="btn btn--link inline-link" onClick={(e) => { e.preventDefault(); setPolicy('privacy'); }}>Privacy Policy</button>
            </span>
          </label>
          {error('terms')}
          <label className="check">
            <input type="checkbox" checked={form.offers} onChange={set('offers')} />
            Send me deals and order updates on WhatsApp
          </label>
          <button type="submit" className="btn btn--primary btn--block auth__submit">Create account</button>
        </form>
        <p className="auth__switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
      <Modal
        open={policy != null}
        onClose={() => setPolicy(null)}
        title={policy === 'terms' ? 'Terms of Use' : 'Privacy Policy'}
        footer={<button type="button" className="btn btn--primary" onClick={() => setPolicy(null)}>Got it</button>}
      >
        {policy === 'terms' ? (
          <div className="policy">
            <p>By creating a ShopEase account you agree to provide accurate details, keep your password private and use the store for personal shopping only.</p>
            <p>Prices and availability can change until an order is confirmed. Returns follow the 7-day policy shown on each product page.</p>
            <p>This is a demo store. No real orders, payments or deliveries take place.</p>
          </div>
        ) : (
          <div className="policy">
            <p>We use your name, email and phone number to process orders, send delivery updates and keep your account secure.</p>
            <p>You can turn off marketing messages at any time in Settings, and download or delete your data on request.</p>
            <p>This demo stores everything in your browser only. Nothing is sent to a server.</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
