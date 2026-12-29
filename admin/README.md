# AirFare Travel Info – Admin Panel

Admin panel for managing the AirFare Travel Info website. The travel catalog and
booking-request pages use the Express/MongoDB API; the other template modules still use demo data.

The API-backed modules are protected by the server's admin role check. Product inventory,
CMS, customer, and generic order screens remain demo-only and are not the travel catalog.

## Requirements

- **Node.js 20.9 or newer** (Node 22 LTS recommended, the version this project was tested with)
- **npm** (comes with Node)
- Internet access on first install and for Google Fonts (the app loads the Outfit font)

## Quick start

```bash
# 1. Go to the project folder
cd airfaretravel-admin

# 2. Install the exact dependency versions from package-lock.json
npm ci

# 3. Copy .env.example to .env.local if the API is not at its local default
# 4. Start the development server
npm run dev
```

Open <https://air-fare-travel-website-lyoy.vercel.app>. Start the API and MongoDB separately; see
[`../server/README.md`](../server/README.md) for API setup and secure first-admin creation.
Add `https://air-fare-travel-website-lyoy.vercel.app` to the server's `CORS_ORIGINS` when overriding its defaults.
For the first account, either configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
`ADMIN_NAME`, and `ADMIN_PHONE` on the API server so startup creates or
synchronizes the admin account, or choose **Set up the first admin** and enter
the API's private `ADMIN_SETUP_KEY`. Never put admin credentials or setup keys
in this frontend's `.env` file.

Use `npm ci` rather than `npm install` on a fresh copy, so the versions in `package-lock.json` are used.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with hot reload at https://air-fare-travel-website-lyoy.vercel.app |
| `npm run build` | Creates an optimised production build in `.next/` |
| `npm start` | Serves the production build (run `npm run build` first) |
| `npm run lint` | Runs ESLint over the project |
| `npm test` | Runs the unit tests (pricing engine, CSV import/export, homepage helpers, blog slugs, SEO checks, duplicates, order totals) |

Tests use Node's built-in test runner, so no extra test package is needed.

## Admin modules

| Sidebar group | Page | URL |
| --- | --- | --- |
| Inventory | Travel catalog (flights, hotels, buses, cabs, cruises, holidays) | `/travel-catalog` |
| Sales | Customer booking requests and status updates | `/booking-requests` |
| Inventory | Products (list, filters, bulk actions) | `/products` |
| Inventory | Add product (with live price preview) | `/products/new` |
| Inventory | Edit product | `/products/<id>` |
| Inventory | Pricing & markup (global, category, calculator) | `/pricing` |
| Inventory | Import & export (CSV) | `/import-export` |
| Website | Homepage sections | `/homepage` |
| Website | Header | `/header` |
| Website | Footer | `/footer` |
| Website | Website pages (flights, buses, holidays, company, help centre) | `/pages` |
| Website | Edit a page | `/pages/<key>`, for example `/pages/flights` or `/pages/contact-us` |
| Website | Media library | `/media` |
| Website | SEO | `/seo` |
| Website | Blog Management (list, filters, bulk hide/show and delete) | `/blogs` |
| Website | Add blog post (template, Custom Builder, SEO, featured image) | `/blogs/new` |
| Website | Edit blog post | `/blogs/<id>` |
| Website | Blog preview (desktop 1280px, tablet 768px, mobile 390px) | `/blogs/<id>/preview` |
| Sales | Customers (list, search, status, delete) | `/customers` |
| Sales | Add customer | `/customers/new` |
| Sales | Customer details (totals, recent orders, activity) | `/customers/<id>` |
| Sales | Edit customer | `/customers/<id>/edit` |
| Sales | Orders (filters, bulk status, delete) | `/orders` |
| Sales | Create order (line items, discount, tax, live totals) | `/orders/new` |
| Sales | Order details (items, breakdown, payment, timeline, internal note) | `/orders/<id>` |
| Sales | Edit order | `/orders/<id>/edit` |
| Sales | Printable invoice preview | `/orders/<id>/invoice` |

The dashboard, calendar, forms, tables, charts and authentication pages come from the
original admin template and are unchanged.

### Notes for the new modules

- **Customer totals** are calculated from the order list on every read. Total orders counts
  every order. Total spending leaves out cancelled orders and includes tax and discounts.
- **Deleting a customer keeps their orders.** The order keeps the name and email copied at the
  time it was placed.
- **Order totals** follow the same rules everywhere: subtotal, then discount (capped at the
  subtotal), then tax on the discounted amount, then balance due. The rules live in
  `src/lib/orders/totals.ts`.
- **Payment methods and statuses are labels only.** No payment is processed, and no card or bank
  details are entered or stored.
- **Blog featured images and gallery uploads are preview only.** Use an image URL to keep an image.
  A copy is bundled at `public/images/logo/air-fare-travel-logo.png` and is shown if the live file cannot load.

## How pricing works

Prices are **tax-inclusive**. The original price is stored as entered and is never changed.

```
Markup amount = Original price × Markup % / 100 + Fixed amount
Final price   = Original price + Markup amount      (rounded to 2 decimals)
```

Priority: **product markup → category markup → global markup**. A product or category markup
that is set to disabled means *no markup*, and does not fall back to the global rate.

Full rules: [`docs/pricing-rules.md`](docs/pricing-rules.md). The calculator lives in
`src/lib/pricing/markup.ts`.

## Import and export

- **Import:** download the sample template, fill it in, then upload the CSV. The preview lists
  each row with its errors (missing SKU or name, unknown category, bad price, duplicate SKU in
  the file). Only valid rows are imported. An SKU that already exists is **skipped by default**
  and is never overwritten unless you choose "Update the existing product".
- **Export:** downloads every product as CSV, with the original price, markup source, markup
  amount and final selling price.
- XLSX is not available yet, because it needs an approved spreadsheet package.

## Demo data

The remaining demo-only modules use sample records held in memory:

- `src/services/demo/seed.ts`: starting products, categories, homepage sections, header,
  footer, pages, SEO and media
- `src/services/demo/blogs-seed.ts`, `customers-seed.ts`, `orders-seed.ts`: nine blog posts,
  twelve customers and sixteen orders. All names, emails and phone numbers are fictional.
  Orders use the SKUs from the product seed.
- `src/services/admin/*.ts`: the functions each screen calls (`listProducts`, `savePage`,
  `listBlogs`, `listCustomers`, `listOrders`, and so on).
  They read and write in-memory copies of the seed data.

Travel catalog and booking request API calls are implemented in `src/services/admin/travel.ts`.
The website's public search and booking forms use the same API; offers created in the admin
catalog are visible to customers when active.

## Project layout

```
src/
  app/[locale]/(admin)/(main)/   Routes (one folder per page)
  components/main/
    inventory/                   Products, pricing, import/export screens
    cms/                         Homepage, header, footer, pages, SEO editors
    blogs/                       Blog list, editor, Custom Builder, preview
    customers/                   Customer list, form and details
    orders/                      Order list, form, details and invoice
    branding/                    Logo component (official logo with local fallback)
    media/                       Media library
    shared/                      Reusable pieces (status badge, reorder list, confirm dialog)
  lib/
    pricing/markup.ts            Pricing engine (+ tests)
    import-export/products-csv.ts CSV parse, validate, build (+ tests)
    blog/                        Slugs, SEO checks, block helpers, duplicate (+ tests)
    orders/totals.ts             Order arithmetic (+ tests)
    domain/                      Shared types and the managed-page registry
  services/
    admin/                       Service functions used by screens (swap for the API later)
    demo/                        Sample data (remove when the API is connected)
  hooks/                         useAsyncResource, usePricingContext
scripts/                         Test runner alias hook (maps "@/" to "src/")
docs/pricing-rules.md            Markup rules
```

## Troubleshooting

- **Build fails with "Failed to fetch font Outfit from Google"**: the machine can't reach
  `fonts.googleapis.com`. Connect to the internet and run `npm run build` again. Nothing in the
  project needs changing.
- **Port 3000 is in use**: run `npm run dev -- -p 3100` and open http://localhost:3100.
- **Strange errors after switching branches or pulling changes**: stop the server, delete the
  `.next` folder, and run `npm run dev` again.
- **Page not found for a managed page**: check the key in the URL against the table above.
  Keys are fixed, while slugs can be changed in the editor.

## Known limits

- Only the API-backed travel catalog and booking request screens use the backend. Other demo modules do not persist data.
- Travel requests are enquiries only; the API does not process payment, reserve supplier inventory, or issue tickets.
- Rich text is a plain textarea until a rich text editor package is approved.
- Media uploads are listed but not stored.
- Tax-exclusive pricing is not implemented (tax-inclusive only).
- Export covers the whole catalogue, not the current filter or selection.
- Demo records reset on page reload, because they live in browser memory.
- Blog body text is plain text or blocks. Images are referenced by URL only.
- The invoice seller address and GSTIN are placeholders until the business details are provided.
- Blog SEO checks run in the browser. They are guidance, not a search ranking.
