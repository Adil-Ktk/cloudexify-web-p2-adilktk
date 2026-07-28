
# Shōnen Drop — Limited Drop Store

## CloudExify Web Development Internship — Month 1, Project 2 (FINAL)

- **Name:** Muhammad Ilyas Adil
- **Registration Number:** CX-INT-2026-GEN-0211
- **Drop Concept chosen:** Anime / Gaming Merch (original, fictional brand — no real franchises or IP used)
- **Live Vercel link:** [https://cloudexify-web-p2-adilktk.vercel.app/](https://cloudexify-web-p2-adilktk.vercel.app/)

## About

SHŌNEN DROP is a fictional, original limited-drop merch store combining anime-inspired collectibles with gaming gear — built as a Limited Drop Storefront per the Project 2 guide, not a generic static shop page. The catalog spans three categories: **Collectibles**, **Apparel**, and **Gaming Gear**.

## Mandatory Drop Mechanics implemented (all 4)

1. **Countdown timer** — live countdown to drop close, updates every second, cleanly switches to "DROP ENDED" at zero (no negative numbers).
2. **Live stock indicator** — each product shows real-time remaining stock ("Only X left" / "Sold Out"), which decreases as items are added to the cart.
3. **Persistent cart** — cart contents are saved to `localStorage` and survive a full page refresh.
4. **Search + filter** — a search bar, category dropdown, and price range slider all filter the same product list together in real time.

## Other required features

- Product cards are rendered entirely by JavaScript from a `PRODUCTS` data array (`js/data.js`) — no hardcoded cards in the HTML.
- Product detail modal (Bootstrap) populated dynamically per product.
- Cart offcanvas panel with quantity +/− controls and per-item removal.
- Checkout form with Bootstrap validation (empty/invalid fields show inline errors); since there's no backend yet, a valid submission simulates a successful order and clears the cart.

## Tech stack

HTML5, Bootstrap 5 (via CDN), vanilla JavaScript, `localStorage`. No build step — deploys to Vercel as a static site.

## Structure

```text
drop-store/
├── index.html
├── css/style.css
├── js/
│   ├── data.js       ← product catalog
│   └── script.js     ← rendering, cart, filters, countdown, checkout
├── assets/
│   ├── (product images)
│   └── screenshots/
│       ├── desktop.png
│       └── mobile.png
└── README.md
```

## Important — before you submit

Open `js/script.js` and confirm this line near the top is set to a date/time shortly **after** you expect your PM to check the live link, so the countdown is still visibly ticking (not already at zero):

```js
const DROP_END_DATE = '2026-08-05T23:59:59';
```

## Screenshots

### Desktop

![Desktop view](assets/screenshots/desktop.png)

### Mobile

![Mobile view](assets/screenshots/mobile.png)

## Deployment (Vercel)

1. Push this folder to a public GitHub repository named `cloudexify-web-p2-adilktk`.
2. Go to vercel.com → sign in with GitHub → **Add New Project** → import this repo.
3. Framework preset: **Other** (static site, no build command needed).
4. Click **Deploy** — test the live link in an incognito window to confirm cart and stock logic both work for a fresh visitor.
