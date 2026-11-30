import { products, getProduct } from './products';

const item = (id, qty = 1, override = {}) => {
  const p = getProduct(id);
  return { id, name: p.name, price: p.price, qty, image: p.thumb, ...override };
};

export const demoUser = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.in',
  phone: '9876543210',
  dob: '1994-08-17',
  gender: 'Male',
  memberSince: 'March 2023',
  bio: 'Weekend runner, filter-coffee loyalist and the friend who always knows where the sale is. I mostly shop for gadgets, running gear and books for my long train commutes.',
  rewardPoints: 2480,
};

export const seedAddresses = [
  { id: 'a1', label: 'Home', name: 'Aarav Sharma', phone: '9876543210', line1: 'Flat 1203, Tower B, Prestige Lakeside Habitat', line2: 'Varthur Main Road, Gunjur', city: 'Bengaluru', state: 'Karnataka', pincode: '560087', isDefault: true },
  { id: 'a2', label: 'Work', name: 'Aarav Sharma', phone: '9876543210', line1: '4th Floor, Embassy Golf Links Business Park', line2: 'Intermediate Ring Road, Domlur', city: 'Bengaluru', state: 'Karnataka', pincode: '560071', isDefault: false },
];

export const seedCart = [
  { id: 101, qty: 1, color: 'Black' },
  { id: 201, qty: 1, size: 'UK 9', color: 'University Red' },
  { id: 401, qty: 2 },
];

export const seedWishlist = [104, 204, 305, 701];

export const seedOrders = [
  { id: 'SE-260418', date: '2026-11-24', status: 'Processing', payment: 'UPI', total: 27588, items: [item(101), item(303)], address: 'Home, Bengaluru 560087' },
  { id: 'SE-260377', date: '2026-11-18', status: 'Shipped', payment: 'Card', total: 9695, items: [item(201)], address: 'Home, Bengaluru 560087' },
  { id: 'SE-260301', date: '2026-11-02', status: 'Delivered', payment: 'Card', total: 13497, items: [item(306, 1, { name: 'Wakefit Orthopaedic Memory Foam Mattress, Queen Size 78x60x6 inch, Medium Firm with Removable Zip Cover and 100-Night Trial' }), item(601)], address: 'Home, Bengaluru 560087' },
  { id: 'SE-260255', date: '2026-10-21', status: 'Cancelled', payment: 'Net Banking', total: 41900, items: [item(102)], address: 'Work, Bengaluru 560071' },
  { id: 'SE-260190', date: '2026-10-09', status: 'Delivered', payment: 'UPI', total: 1897, items: [item(103), item(501)], address: 'Home, Bengaluru 560087' },
  { id: 'SE-260122', date: '2026-09-27', status: 'Delivered', payment: 'Cash on Delivery', total: 3496, items: [item(203, 2), item(207)], address: 'Home, Bengaluru 560087' },
  { id: 'SE-260048', date: '2026-09-03', status: 'Cancelled', payment: 'Card', total: 7890, items: [item(204)], address: 'Work, Bengaluru 560071' },
  { id: 'SE-259981', date: '2026-08-15', status: 'Delivered', payment: 'UPI', total: 1144, items: [item(602), item(603), item(801, 1)], address: 'Home, Bengaluru 560087' },
];

export const rewardHistory = [
  { date: '24 Nov 2026', activity: 'Order SE-260418', points: '+276', balance: '2,480' },
  { date: '02 Nov 2026', activity: 'Order SE-260301', points: '+135', balance: '2,204' },
  { date: '21 Oct 2026', activity: 'Redeemed on checkout', points: '-500', balance: '2,069' },
  { date: '09 Oct 2026', activity: 'Order SE-260190', points: '+19', balance: '2,569' },
  { date: '27 Sep 2026', activity: 'Festive bonus', points: '+1,000', balance: '2,550' },
];

export const loginActivity = [
  { device: 'Chrome on Windows 11 (Dell Inspiron 15)', location: 'Bengaluru, Karnataka, India', ip: '2401:4900:1c3a:8f12:6d4e:91b2:aa07:3c55', time: 'Today, 09:42 AM', status: 'Active now' },
  { device: 'ShopEase app on iPhone 15 Pro', location: 'Bengaluru, Karnataka, India', ip: '49.207.183.112', time: 'Yesterday, 10:15 PM', status: 'Signed in' },
  { device: 'Safari on macOS Sonoma (MacBook Air)', location: 'Mysuru, Karnataka, India', ip: '106.51.74.203', time: '26 Nov 2026, 06:20 PM', status: 'Signed out' },
  { device: 'Firefox on Ubuntu 24.04', location: 'Hyderabad, Telangana, India', ip: '183.82.115.47', time: '19 Nov 2026, 11:02 AM', status: 'Signed out' },
];

const firstNames = ['Ishaan', 'Diya', 'Kabir', 'Meera', 'Arjun', 'Saanvi', 'Vihaan', 'Anika', 'Reyansh', 'Kiara', 'Aditya', 'Myra', 'Vivaan', 'Tara', 'Rudra', 'Ira', 'Krishna', 'Navya', 'Dhruv', 'Aadhya', 'Shaurya', 'Pari', 'Atharv', 'Zoya'];
const lastNames = ['Iyer', 'Kapoor', 'Reddy', 'Nair', 'Banerjee', 'Gupta', 'Joshi', 'Menon', 'Chatterjee', 'Patel', 'Rao', 'Singh'];
const cities = ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Kochi', 'Lucknow', 'Indore'];
const statuses = ['Delivered', 'Shipped', 'Processing', 'Delivered', 'Cancelled', 'Delivered', 'Pending'];

export const customers = firstNames.map((f, i) => {
  const l = lastNames[i % lastNames.length];
  return {
    id: `C-${1001 + i}`,
    name: `${f} ${l}`,
    email: `${f.toLowerCase()}.${l.toLowerCase()}${i % 3 === 0 ? '.official.account' : ''}@${i % 2 ? 'gmail.com' : 'outlook.co.in'}`,
    city: cities[i % cities.length],
    orders: 2 + ((i * 7) % 19),
    spent: 2400 + ((i * 3917) % 86000),
    joined: `${(i % 27) + 1} ${['Jan', 'Mar', 'Apr', 'Jun', 'Aug', 'Sep'][i % 6]} 2025`,
  };
});

export const adminOrders = Array.from({ length: 48 }, (_, i) => {
  const c = customers[(i * 5) % customers.length];
  const p = products[(i * 7) % products.length];
  const day = ((i * 11) % 28) + 1;
  const month = i % 3 === 0 ? 10 : 11;
  return {
    id: `SE-${270500 - i * 13}`,
    customer: c.name,
    product: p.name,
    date: `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    amount: p.price * (1 + (i % 3 === 0 ? 1 : 0)),
    status: statuses[i % statuses.length],
  };
});

export const monthlyRevenue = [
  { month: 'January', value: 18.4 }, { month: 'February', value: 21.2 }, { month: 'March', value: 19.8 },
  { month: 'April', value: 24.6 }, { month: 'May', value: 27.1 }, { month: 'June', value: 25.3 },
  { month: 'July', value: 29.8 }, { month: 'August', value: 33.5 }, { month: 'September', value: 31.2 },
  { month: 'October', value: 42.7 }, { month: 'November', value: 48.9 }, { month: 'December', value: 36.4 },
];

export const categoryShare = [
  { name: 'Electronics', value: 38, color: '#0B5D63' },
  { name: 'Fashion', value: 24, color: '#D61F69' },
  { name: 'Home & Living', value: 16, color: '#FFB627' },
  { name: 'Beauty', value: 12, color: '#7C5CBF' },
  { name: 'Others', value: 10, color: '#9DB4B2' },
];
