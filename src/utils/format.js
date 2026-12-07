const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export const formatPrice = (n) => inr.format(Math.round(n));

export const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', opts);

export const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

export const deliveryLabel = (days) =>
  addDays(days).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

const escapeXml = (t) => t.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);

export const placeholderImage = (label = 'ShopEase', bg = '#DCEBEA') => {
  const words = label.split(' ').filter(Boolean);
  const initials = words.slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const short = words.slice(0, 3).join(' ');
  const caption = escapeXml(short.length > 24 ? `${short.slice(0, 23).trim()}…` : short);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><defs><pattern id='p' width='28' height='28' patternUnits='userSpaceOnUse' patternTransform='rotate(45)'><rect width='14' height='28' fill='#ffffff' opacity='.22'/></pattern></defs><rect width='400' height='400' fill='${bg}'/><rect width='400' height='400' fill='url(#p)'/><rect x='110' y='92' width='180' height='180' rx='44' fill='#ffffff' opacity='.85'/><text x='200' y='204' text-anchor='middle' font-family='Arial, sans-serif' font-size='70' font-weight='700' fill='#0B5D63'>${escapeXml(initials)}</text><text x='200' y='326' text-anchor='middle' font-family='Arial, sans-serif' font-size='22' font-weight='600' fill='#14213D' opacity='.7'>${caption}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// Keys the Card Number field must let through: control and navigation keys.
const CARD_CONTROL_KEYS = ['Backspace', 'Delete', 'Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];

// Decides whether a keydown in the Card Number field may reach the input.
// Digits and control/navigation keys pass; any other printable key is blocked.
export const isCardNumberKeyAllowed = (key, { ctrlKey = false, metaKey = false, altKey = false } = {}) =>
  ctrlKey || metaKey || altKey || CARD_CONTROL_KEYS.includes(key) || /^\d$/.test(key);

// Keeps only digits, groups them in fours and caps at 16 digits.
export const formatCardNumber = (value) =>
  String(value).replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

export const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
export const isValidPhone = (v) => /^[6-9]\d{9}$/.test(v.trim());
export const isValidPincode = (v) => /^[1-9]\d{5}$/.test(v.trim());
