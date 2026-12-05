# Havenly

**A complete demo storefront for smart home security, built on top of my bundle-builder take-home.**

The take-home ([secure-bundle-builder](https://github.com/hosnyDev/secure-bundle-builder)) was a single page: a 4-step builder and a review panel. Havenly is my take on the product around it: what a shopper actually needs to discover, configure, buy and track a security system.

It keeps the same catalog, variants and pricing logic, and adds:

- a storefront
- a real cart
- a multi-step checkout backed by an orders API
- order tracking
- About and Contact pages

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · a zero-dependency Node API · Vitest + Testing Library

**Live demo: https://havenly-store.vercel.app**

![Home page](docs/screenshots/home.webp)

> Havenly is a **fictional company**. No real orders are taken or charged, contact details are made up (555 phone numbers, `.example` emails), and product names and photos belong to their respective owners.

## Quick start

Requires **Node 22.22+** (or 24.15+). There's an `.nvmrc`, so `nvm use` picks the right version.

```bash
npm install
npm run dev        # API on :3001 + Vite on http://localhost:5173
```

To run the production build from a single process:

```bash
npm run build && npm start   # http://localhost:3001
```

| Script                       | What it does                                                            |
| ---------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                | API + Vite dev server with HMR (Vite proxies `/api`)                    |
| `npm run build`              | Type-check and build to `dist/`                                         |
| `npm start`                  | Serve `dist/` and the API from one Node process (`$PORT`, default 3001) |
| `npm test`                   | 76 unit, integration and API tests (Vitest + Testing Library)           |
| `npm run lint` / `typecheck` | ESLint / TypeScript                                                     |
| `npm run format`             | Prettier (with Tailwind class sorting)                                  |

Orders, contact messages and newsletter sign-ups are stored as JSON files in `server/.data/` (git-ignored). Set `DATA_DIR` to store them somewhere else.

### Deploying to Vercel

Import the repository into Vercel; `vercel.json` takes care of the rest. Vercel only runs static files and serverless functions, not a long-running Node server, so `scripts/build-vercel.js` writes Vercel's [Build Output API](https://vercel.com/docs/build-output-api) format:

- `dist/` is served as static files.
- The API (the same `server/app.js` handler) is bundled with Vite into one Node function, with the shared TypeScript domain code compiled in.
- `/api/*` is routed to that function, and every other path to the single-page app.

On Vercel, the function can only write to its own temporary `/tmp` folder, so orders and messages last only as long as that instance. A lookup made much later can come back "not found". A real deployment would plug a database in behind the storage interface.

### Test cards

The payment step accepts only these cards. Buttons on that step fill them in for you, with a valid expiry date and security code.

| Card             | Number                | Result   |
| ---------------- | --------------------- | -------- |
| Visa             | `4242 4242 4242 4242` | Approved |
| Mastercard       | `5555 5555 5555 4444` | Approved |
| American Express | `3782 822463 10005`   | Approved |
| Visa             | `4000 0000 0000 0002` | Declined |

## What a shopper can do

| Page                          | Highlights                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Home** `/`                  | Hero, categories, the Essentials Kit at its real price, bestsellers, how it works, plans, reviews and FAQ |
| **Shop** `/shop/:category`    | Browse by category, pick a colour and add to cart from each tile                                          |
| **Product** `/products/:id`   | A photo for each colour (where the catalog has one), highlights, quantity, plan upsell, delivery dates    |
| **Build** `/build`            | The take-home's 4-step builder, now writing straight into the cart                                        |
| **Cart** (drawer and `/cart`) | Change quantities, add or remove the plan, live totals and savings                                        |
| **Checkout** `/checkout`      | Contact and shipping → delivery → payment, beside a live order summary                                    |
| **Confirmation** `/orders/:n` | Order details, delivery window and what happens next                                                      |
| **Track** `/track`            | Look up any order by number and email, with a delivery timeline                                           |
| **About** and **Contact**     | Company story, team and careers; a support form that returns a ticket number; a support FAQ               |

| Product page                                        | Cart drawer                                       |
| --------------------------------------------------- | ------------------------------------------------- |
| ![Product page](docs/screenshots/product.webp)      | ![Cart drawer](docs/screenshots/cart-drawer.webp) |
| **Bundle builder**                                  | **Checkout**                                      |
| ![Bundle builder](docs/screenshots/build.webp)      | ![Checkout](docs/screenshots/checkout.webp)       |
| **Order confirmation**                              | **Order tracking**                                |
| ![Confirmation](docs/screenshots/confirmation.webp) | ![Tracking](docs/screenshots/track.webp)          |
| **About**                                           | **Contact**                                       |
| ![About](docs/screenshots/about.webp)               | ![Contact](docs/screenshots/contact.webp)         |

Every page works down to a 320px-wide screen:

![Home, product and checkout on a phone](docs/screenshots/mobile.webp)

## Design direction

What people are really buying with home security is peace of mind, so the store should feel calm and trustworthy.

- **"Night and clarity."** The hero, header and footer are dark navy, like the night your cameras watch. The shopping sections are bright and airy. One electric-blue accent marks every primary action, so the next step is always obvious.
- **The price is never a surprise.** Totals, savings and the monthly price update live in the builder, the cart and checkout. The API refuses an order whose total differs from the one the shopper saw.
- **Fewer decisions.** The Essentials Kit is a one-click starting point, and the hub adds itself when it's needed. Checkout drops the store navigation, so there's nothing to wander off into.
- **Type and imagery.** Plus Jakarta Sans (self-hosted), big product photos on soft tiles, and generous spacing.

## How it works

```
server/
  index.js, app.js       node:http API (+ the built app with --serve-static)
  orders.js              Validates and prices orders with the shared domain code
  contact.js             Contact messages and newsletter sign-ups
  lib/                   HTTP helpers, rate limiter, atomic JSON-file storage
  data/catalog.json      Single source of truth: products, variants, plans, shipping, starter kit
src/
  domain/                Plain TypeScript used by both the browser and the server:
                         cart reducer, selectors and totals, hub rule, delivery dates, validation
  state/                 Cart context (autosave, cross-tab sync), cart drawer, checkout draft
  api/                   Typed fetch client (ApiError carries the status, code and field errors)
  pages/                 One component per route, with its integration tests beside it
  components/            layout, home, product, builder, cart, checkout, orders, contact, form, ui
  content/               Copy for the home, About and Contact pages, and company details
```

**One pricing engine, two runtimes.** The cart, totals, hub rule, delivery dates and form validation live in `src/domain`, written in TypeScript whose types can simply be stripped.

- The browser imports these files through Vite.
- The Node server imports the same files directly, using Node 22's built-in type stripping.

The server therefore recalculates every order with exactly the code that showed the shopper their total. There's no extra build step and no duplicated logic.

**The cart is the take-home's configuration.** Its shape is `{ quantities: { [productId]: { [variantId]: n } }, activeVariants, planId, openStepId }`.

- Every page reads it through the same selectors, so the builder, product page, cart and checkout can't disagree.
- Money is stored in integer cents throughout.
- The cart autosaves to `localStorage` and stays in sync across browser tabs.

**The hub now follows a rule.** In the take-home, the Sense Hub was fixed at one per order. Here, the catalog marks it `requiredWith: ["wyze-sense-motion-sensor"]`:

- It's added free when a sensor is in the cart, and removed when the last sensor goes.
- Shoppers can't change its quantity by hand.
- The server applies the same rule, whatever the browser sends.

**Placing an order** (`POST /api/orders`) works in four stages.

1. **Details.** The browser validates the contact and address details with the shared rules, then validates the card number, expiry date and security code.
2. **Card handling.** The card number never leaves the browser. A test card is swapped for a token, as a payment provider's SDK would do, and only `{ token, brand, last4 }` is sent to the API.
3. **Server checks.** The server validates everything again, applies the hub rule, prices the order and compares its total with the `expectedTotalCents` the browser sent. Each failure has its own status code and its own message in the UI:
   - **402** when the card is declined;
   - **409** when prices changed during checkout (the message offers to refresh them);
   - **422** for invalid details, with the field errors sent back to step 1;
   - **429** after too many attempts.
4. **Confirmation.** The order is saved with an `HV-XXXXXX` number, the cart is cleared, and the shopper lands on the confirmation page.

| Endpoint                         | Purpose                                                                  |
| -------------------------------- | ------------------------------------------------------------------------ |
| `GET /api/catalog`               | The catalog                                                              |
| `POST /api/orders`               | Validate, price and store an order                                       |
| `GET /api/orders/:number?email=` | Look up an order (the same 404 whether the number or the email is wrong) |
| `POST /api/contact`              | Store a support message and return a ticket number                       |
| `POST /api/newsletter`           | Store a newsletter sign-up, once per email address                       |

The API also protects itself:

- Writes are rate-limited to 30 per minute per IP.
- Request bodies must be JSON and at most 16 KB. Wrong methods get a 405 and other content types a 415.
- Writes to the storage files go through a queue and are atomic.

**Accessibility.**

- The cart drawer and the mobile menu are native `<dialog>` elements, so they trap focus and close with Esc.
- After every page change, focus moves to the new page's `<h1>`.
- Colour swatches, plans and shipping methods are native radio groups.
- Every form field has a label, and its error message is linked with `aria-describedby`.
- A failed submit moves focus to the first invalid field, and each error clears as soon as the field is fixed.
- Moving to the next checkout step moves focus to that step's heading.
- Removing a cart line moves focus to the next line.
- There's a skip link, and animations respect `prefers-reduced-motion`.

## Testing

`npm test` runs **76 tests**:

- **Domain:** the reducer and selectors, totals, the hub rule, the starter kit, clamping, and saving and restoring the cart (including stale data).
- **API** (`server/app.test.js`, real HTTP requests against a temporary data directory):
  - server-side pricing, express shipping, the hub rule, and refusing a tampered total;
  - unknown products and impossible quantities, field errors, declined cards and JSON-only bodies;
  - order lookup only with the matching email;
  - contact messages, newsletter de-duplication, and rate limiting (per visitor, even behind a proxy).
- **Integration** (the whole app with a mocked `fetch`):
  - home, shop and product pages, and the builder (tests ported from the take-home);
  - **checkout end to end, against the real server pricing code:** confirmation, a declined card, server field errors, a refresh mid-checkout and an empty cart;
  - order tracking, the contact form and the newsletter.

I also checked every page in real Chrome with Playwright at 1440px and 390px wide, and ran the full purchase flow against the live Vercel deployment. Those scripts aren't committed.

## Decisions and tradeoffs

- **No accounts.** Orders are looked up by number and email, which keeps the demo simple and private by default. The confirmation page passes the email to `/track` in router state, so it never appears in the URL.
- **Payments and tracking are simulated.** There's no real payment provider or courier. The tokens mimic a provider's test mode, and tracking progress follows the delivery dates promised at checkout.
- **JSON files instead of a database**, so there's nothing to install. Storage sits behind a small collection interface, so moving to a real database later stays contained.
- **Sales tax shows as $0.00.** Real tax depends on the address and a tax service, which is out of scope.
- **Prices follow the take-home's arithmetic.** The Essentials Kit costs $209.87 and saves $50.92, for the reasons explained in [that repo's README](https://github.com/hosnyDev/secure-bundle-builder#decisions-and-tradeoffs).

## Next steps

- Real payments (for example, Stripe Elements) and order confirmation emails.
- A database (SQLite or Postgres) and an admin view of orders and support tickets.
- Committed Playwright end-to-end and visual regression tests.
- Address autocomplete, and sales tax by ZIP code.
