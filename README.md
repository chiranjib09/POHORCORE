# POHORCORE — Technology, Refined.

POHORCORE is a fictional consumer-technology brand. This repository holds its
storefront: a 14-page static website prototype built with plain HTML, CSS and
JavaScript. There is no framework, no build step and no backend.

The design is minimal and editorial: near-black ink on white and warm grey,
a pale blue-grey accent, Inter for text and Manrope for display type. The home,
shop and product pages use a scroll-driven motion layer with a sticky hero
scene, a ticker band, big display type and reveal-on-scroll sections.

## Live site

- Vercel: <https://pohorcore.vercel.app>
- GitHub Pages: <https://chiranjib09.github.io/POHORCORE/>

Each push to `main` deploys to Vercel automatically.

## Preview

Screenshots from a 1440 px desktop window and a 390 px mobile window. The
motion is a still image here. Run the site locally to see it move.

| | |
| --- | --- |
| ![Home page hero with the large headline](screenshots/home-hero.png) | ![Home page product cards that fan out on scroll](screenshots/home-scroll-cards.png) |
| ![Home page manifesto with words lit up on scroll](screenshots/home-manifesto.png) | ![Home page finale with the oversized wordmark](screenshots/home-finale.png) |
| ![Shop page with large title, ticker band and product grid](screenshots/shop.png) | ![Product page with large title, gallery and buy panel](screenshots/product.png) |
| ![Product page specifications section](screenshots/product-section.png) | ![Product page on mobile](screenshots/product-mobile.png) |
| ![Home page on mobile](screenshots/home-mobile.png) | ![Shop page on mobile](screenshots/shop-mobile.png) |

## Run it locally

You need [Node.js](https://nodejs.org/) (any recent version). From the project
folder, run:

```bash
node .serve.cjs
```

Then open <http://127.0.0.1:4321> in your browser. Stop the server with
`Ctrl + C`.

`.serve.cjs` is a small static file server that listens on port 4321 on
`127.0.0.1`. You can also use any other static server, for example:

```bash
python -m http.server 4321
```

Opening `index.html` directly from the file system works for most pages, but a
local server is recommended so product links with query strings and images
always resolve.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | Sticky scroll hero with product cards, ticker, category list, 3D featured products, manifesto, stories, reviews, newsletter and finale |
| Shop / listing | `shop.html` | All products with category filters (`?cat=audio`, `wearables`, `smart-home`, `accessories`), collections (`?collection=new`, `bestsellers`), price, colour, stock and rating filters, sorting, active filter chips, load more and an empty state |
| Product detail | `product.html` | Rendered by script from `?id=<product>`: gallery with zoom, colour and quantity, add to cart, buy now, delivery PIN check, tabs, specs, compare, reviews, FAQ and related products |
| Search results | `search.html` | Results for `?q=<term>` with suggestions and an empty state |
| Wishlist | `wishlist.html` | Saved products stored in the browser |
| Cart | `cart.html` | Quantity controls, remove, save for later, promo code (`POHORCORE10` gives 10% off), free-shipping progress and totals |
| Checkout | `checkout.html` | Five steps: contact, delivery, shipping method, payment and review, with validation and an order summary |
| Order confirmation | `order-confirmation.html` | Shows the order number and items after checkout |
| Order tracking | `tracking.html` | Tracking form and delivery timeline |
| Account | `account.html` | Dashboard tabs: profile, orders, addresses and settings |
| Sign in / sign up | `login.html` | Tabbed auth form with validation feedback |
| About | `about.html` | Brand story, design principles and sustainability |
| Contact | `contact.html` | Contact form and support details |
| FAQ | `faq.html` | Searchable accordion with deep links (`#shipping`, `#returns`) |

## Project structure

```
.
├── index.html ... wishlist.html   the 14 pages
├── assets/
│   ├── css/
│   │   ├── system.css   design tokens and shared components
│   │   ├── pages.css    page layouts and media queries
│   │   └── motion.css   scroll-driven motion layer and shared page motion
│   ├── js/
│   │   ├── data.js      product catalogue and review data
│   │   └── app.js       header, footer, cart, wishlist, filters, checkout, motion
│   └── img/             product and editorial photos
├── screenshots/         preview images used in this README
├── .serve.cjs           local static server
└── README.md
```

The header, footer, mobile drawer, search overlay, toast host and quick-view
modal are injected by `assets/js/app.js`, so every page shares the same
navigation and cart badge.

## State and prototype data

The site keeps its state in `localStorage`:

| Key | Holds |
| --- | --- |
| `ph_cart` | Bag lines |
| `ph_wish` | Wishlist product ids |
| `ph_later` | Saved-for-later lines |
| `ph_promo` | Active promo code |
| `ph_recent` | Recent searches |
| `ph_lastOrder` | Last placed order |

Data saved under the older `nx_*` key names is copied to the new `ph_*`
names on the first page load, then the old key is removed.

All orders, payments, delivery checks and form submissions are simulated in the
browser. Nothing is sent to a server. Clear the browser storage to reset the
demo.

## Design notes

- **Colours:** `#FFFFFF`, `#F6F6F4`, `#151515`, `#777777`, `#A5B5C5`, `#E8E8E8`,
  `#111111`, `#2E8B57`, `#D64545`.
- **Type:** Inter (body) and Manrope (display), loaded from Google Fonts.
- **Layout:** 8px spacing grid, 8–16px radii, breakpoints at 1280, 1100, 960 and 640px.
- **Motion:** the home page scroll scene follows scroll progress, the shop and
  product pages reveal sections on scroll, and a ticker band appears on all
  three. `prefers-reduced-motion` turns the scroll scenes into static layouts.

## Disclaimer

- The brand, products, prices, reviews and policies are fictional and exist for
  this prototype only.
- Product photos are placeholders stored in `assets/img/`.
