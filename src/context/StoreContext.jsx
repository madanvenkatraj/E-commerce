import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getProduct } from '../data/products';
import { demoUser, seedAddresses, seedCart, seedOrders, seedWishlist } from '../data/seed';
import { toLocalDateKey } from '../utils/calendarGrid';

const StoreContext = createContext(null);
const STORAGE_KEY = 'shopease-state-v1';

const initialState = () => ({
  user: demoUser,
  cart: seedCart,
  wishlist: seedWishlist,
  orders: seedOrders,
  addresses: seedAddresses,
  coupon: null,
  checkout: null,
  prefs: { accent: 'peacock', language: 'English', email: true, sms: false, push: true, offers: true },
});

const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initialState(), ...JSON.parse(raw) } : initialState();
  } catch {
    return initialState();
  }
};

export const COUPONS = {
  SHOP10: { code: 'SHOP10', type: 'percent', value: 10, label: '10% off your order' },
  FLAT500: { code: 'FLAT500', type: 'flat', value: 500, min: 3000, label: '₹500 off on orders above ₹3,000' },
};

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable */
    }
  }, [state]);

  const update = useCallback((patch) => setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);

  const notify = useCallback((message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const addToCart = useCallback((id, opts = {}) => {
    const qty = opts.qty || 1;
    update((s) => {
      const key = (l) => l.id === id && l.size === opts.size && l.color === opts.color;
      const exists = s.cart.find(key);
      return {
        cart: exists
          ? s.cart.map((l) => (key(l) ? { ...l, qty: l.qty + qty } : l))
          : [...s.cart, { id, qty, size: opts.size, color: opts.color }],
      };
    });
  }, [update]);

  const setQty = useCallback((index, qty) => update((s) => ({ cart: s.cart.map((l, i) => (i === index ? { ...l, qty: Math.max(1, Math.min(10, qty)) } : l)) })), [update]);
  const removeLine = useCallback((index) => update((s) => ({ cart: s.cart.filter((_, i) => i !== index) })), [update]);
  const clearCart = useCallback(() => update({ cart: [], coupon: null }), [update]);

  const isWishlisted = useCallback((id) => state.wishlist.includes(id), [state.wishlist]);
  const addToWishlist = useCallback((id) => update((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist : [...s.wishlist, id] })), [update]);
  const removeFromWishlist = useCallback((id) => update((s) => ({ wishlist: s.wishlist.filter((x) => x !== id) })), [update]);
  const toggleWishlist = useCallback((id) => {
    const had = state.wishlist.includes(id);
    if (had) removeFromWishlist(id);
    else addToWishlist(id);
    return !had;
  }, [state.wishlist, addToWishlist, removeFromWishlist]);

  const cartLines = useMemo(
    () => state.cart.map((l) => ({ ...l, product: getProduct(l.id) })).filter((l) => l.product),
    [state.cart],
  );

  const totals = useMemo(() => {
    const subtotal = cartLines.reduce((s, l) => s + l.product.price * l.qty, 0);
    const mrpTotal = cartLines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
    let couponDiscount = 0;
    const c = state.coupon && COUPONS[state.coupon];
    if (c) {
      if (c.type === 'percent') couponDiscount = Math.round((subtotal * c.value) / 100);
      else if (subtotal >= (c.min || 0)) couponDiscount = c.value;
    }
    const shipping = subtotal === 0 || subtotal >= 499 ? 0 : 49;
    const total = Math.max(0, subtotal - couponDiscount + shipping);
    const count = cartLines.reduce((s, l) => s + l.qty, 0);
    return { subtotal, mrpTotal, savings: mrpTotal - subtotal, couponDiscount, shipping, total, count };
  }, [cartLines, state.coupon]);

  const placeOrder = useCallback((payment) => {
    const id = `SE-${Math.floor(270600 + Math.random() * 9000)}`;
    const addr = state.checkout?.address;
    const order = {
      id,
      date: toLocalDateKey(new Date()),
      status: 'Processing',
      payment,
      total: totals.total + (state.checkout?.deliveryFee || 0),
      deliverySpeed: state.checkout?.speedId || null,
      deliveryDate: state.checkout?.date || null,
      items: cartLines.map((l) => ({ id: l.id, name: l.product.name, price: l.product.price, qty: l.qty, image: l.product.thumb })),
      address: addr ? `${addr.city} ${addr.pincode}` : 'Home, Bengaluru 560087',
    };
    update((s) => ({ orders: [order, ...s.orders], cart: [], coupon: null, checkout: null }));
    return order;
  }, [cartLines, totals.total, state.checkout, update]);

  const login = useCallback((user) => update({ user }), [update]);
  const logout = useCallback(() => update({ user: null }), [update]);
  const resetDemo = useCallback(() => setState(initialState()), []);

  const value = {
    ...state,
    toasts,
    notify,
    dismissToast,
    update,
    addToCart,
    setQty,
    removeLine,
    clearCart,
    isWishlisted,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    cartLines,
    totals,
    placeOrder,
    login,
    logout,
    resetDemo,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
