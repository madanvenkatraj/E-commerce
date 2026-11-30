# ShopEase — QA practice storefront

ShopEase is a complete, frontend-only e-commerce website built with React. It looks and behaves like a modern Indian online store: browse eight categories, filter and sort products, manage a cart and wishlist, check out, pay, track orders, and run the store from an admin dashboard.

It was built for **manual QA practice**. Exactly **100 UI defects** have been planted across the 15 pages and shared components. Their locations are deliberately not documented anywhere in the app or this repository. Explore, reproduce, screenshot and write your bug reports.

## Tech stack

- React 19 with React Router 7
- Vite 8 build tooling
- Plain CSS (custom properties, no UI framework)
- Self-hosted fonts via Fontsource (Bricolage Grotesque, Instrument Sans)
- Static dummy data and local state only. No backend, database or API calls.

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev        # starts the dev server at http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

A ready-made production build is already included in `dist/`.

## Deploying

`dist/` is a static single-page app. Any static host works as long as unknown routes fall back to `index.html`:

- **Netlify:** drag `dist/` into Netlify Drop. `_redirects` is already included.
- **Vercel:** import the project. `vercel.json` already contains the rewrite.
- **Nginx:** add `try_files $uri /index.html;` to the location block.

Opening `dist/index.html` directly from the file system will not work. Use `npm run preview` or a static server.

## Pages

| Page | Route |
| --- | --- |
| Home | `/` |
| Login | `/login` |
| Registration | `/register` |
| Forgot password | `/forgot-password` |
| User profile | `/profile` |
| Product listing | `/products` (supports `?category=`, `?q=`, `?deals=1`) |
| Product details | `/product/:id` (ids 101–802) |
| Shopping cart | `/cart` |
| Checkout | `/checkout` |
| Payment | `/payment` |
| Order history | `/orders` |
| Wishlist | `/wishlist` |
| Contact us | `/contact` |
| Admin dashboard | `/admin` |
| Settings | `/settings` |

## Demo data and handy facts

- You start signed in as **Aarav Sharma** with a pre-filled cart, wishlist, 8 past orders and 2 saved addresses.
- **Sign in** with any valid email and a password of 6+ characters.
- **Forgot password** accepts any 6-digit code.
- **Coupons:** `SHOP10` (10% off) and `FLAT500` (₹500 off orders above ₹3,000).
- **Payments** are simulated. Any card details that pass the form's checks will place an order.
- Everything is saved in your browser's `localStorage`. To start fresh, go to **Settings → Reset and delete → Reset demo data**, or clear site data in your browser.
- Product photos load from the Unsplash CDN, so an internet connection is needed. If a photo can't load, a branded tile with the product's initials is shown instead.

## Suggested test matrix

- Viewports: 320, 375, 414, 768, 1024, 1280 and 1440 px wide
- Browser zoom: 100%, 125%, 150%, 200%
- Keyboard only: Tab, Shift+Tab, Enter, Space, Escape
- Browsers: Chrome, Firefox, Safari, Edge
- Screen reader spot checks (NVDA, VoiceOver)

## Project structure

```
src/
  components/   Header, Footer, ProductCard, Modal, Toasts, Breadcrumb, icons
  context/      StoreContext (cart, wishlist, orders, user, preferences)
  data/         products.js and seed.js (dummy catalogue, orders, customers)
  pages/        one component per page
  styles/       global.css plus one stylesheet per page
  utils/        formatting and validation helpers
public/         favicon, Netlify _redirects
```
