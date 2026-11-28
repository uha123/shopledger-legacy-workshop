# Repository guide

## Stack

- Node.js with CommonJS modules.
- Express 4 serves the static browser app from `public/` and exposes JSON API routes.
- The browser UI is plain HTML, CSS, and JavaScript.
- Application data is stored in `data/db.json` through synchronous filesystem reads and writes in `lib/store.js`.
- Runtime dependencies declared in `package.json`: `express` and `body-parser`.

## Module map

- `server.js`: Express setup, static files, route mounting, and printable invoice route.
- `config.js`: port, shop details, tax slabs, inventory settings, and coupons.
- `public/`: single-page UI (`index.html`, `js/app.js`, `css/style.css`).
- `routes/products.js`: product and coupon endpoints.
- `routes/orders.js`: order listing, lookup, creation, and cancellation.
- `routes/customers.js`: customer listing and Khata settlements.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview, and admin export endpoints.
- `lib/`: `store` (JSON persistence), `orders` (order records), `inventory` (stock), `pricing` (totals), `coupons` (discount rules), `tax` (GST rates), `ledger` (customer credit), `reports` (summary and reconciliation), `invoice` (printable invoice), and `dates` (date helpers).
- `data/db.json`: seed and runtime data for products, customers, orders, settlements, and audit entries.

## Commands

- `npm start` — runs `node server.js`.
- `npm test` — currently a placeholder that exits with an error; no test suite is configured.

## Change rules

- Write characterization tests before changing behaviour.
- Change only the module the ticket is about.
- Tests must never touch `data/db.json`.
- Add no dependencies.
