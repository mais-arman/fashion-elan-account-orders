# ELAN — Account & Orders Microfrontend

Account & Orders is an independently developed Micro Frontend for the **ELAN Fashion & Apparel Marketplace**.

It provides the customer account experience, including authentication, profile management, saved addresses, order history, order details, wishlist management, and product reviews.

The microfrontend is implemented as a reusable **Web Component** using **Lit + TypeScript + Material Web** and can run either:

- as a standalone application
- or embedded inside the ELAN Shell application

---

## Project Information

**Project:** ELAN — Fashion & Apparel Marketplace  
**Microfrontend:** Account & Orders  
**Framework:** Lit + TypeScript  
**UI:** Material Web  
**Build Tool:** Vite  
**Integration:** Web Components + Custom Events  

### Root Web Component

```html
<elan-account-app></elan-account-app>
```

---

# Live Deployment

## Standalone Application

https://fashion-elan-account-orders.vercel.app/

## Stable JavaScript Bundle

https://fashion-elan-account-orders.vercel.app/mfe/elan-account.js

## Stable CSS Bundle

https://fashion-elan-account-orders.vercel.app/mfe/elan-account.css

## Microfrontend Test Page

https://fashion-elan-account-orders.vercel.app/mfe-test.html

---

# Repository

https://github.com/mais-arman/fashion-elan-account-orders

---

# Main Features

## Authentication

The project currently uses mock frontend authentication for the university project.

Supported functionality:

- Register
- Login
- Logout
- Route Guards
- Session persistence

Authentication currently uses:

- `localStorage`
- `sessionStorage`
- SHA-256 mock password hashing

> Authentication is intentionally mocked. No backend authentication, JWT, or production identity provider is used.

---

## Profile Management

Customers can:

- View account information
- Edit profile information
- View account statistics
- Manage customer information
- Manage saved addresses

---

## Orders

The Account microfrontend provides:

- Order History
- Order Search
- Order Status Filters
- Dynamic Order Details
- Order Timeline
- Product List
- Shipping Information
- Price Summary
- Payment Status
- Estimated Delivery Date
- Completed order integration from Cart & Checkout

Orders are stored per authenticated user.

Example storage key:

```text
elan:orders:<userId>
```

---

## Wishlist

Wishlist functionality includes:

- Add items
- Remove items
- Clear wishlist
- Search
- Sorting
- Responsive product grid
- Empty state
- Add item to cart
- Local persistence

Wishlist communicates with the Cart microfrontend using Custom Events.

---

## Reviews

The Reviews section includes:

- Interactive star rating
- Review form
- Review validation
- Published reviews
- Review summary
- Delete review
- Local persistence

---

# Architecture

The Account & Orders microfrontend follows a component-based architecture.

```text
Account & Orders
│
├── App
│   ├── Routing
│   ├── Route Guards
│   └── Shell Integration
│
├── Pages
│   ├── Login
│   ├── Register
│   ├── Profile
│   ├── Edit Profile
│   ├── Orders
│   ├── Order Details
│   ├── Wishlist
│   └── Reviews
│
├── Components
│   ├── Account Layout
│   ├── Navigation
│   ├── Orders
│   ├── Addresses
│   ├── Reviews
│   └── Shared UI
│
├── Services
│   ├── Authentication
│   ├── Profile
│   ├── Orders
│   ├── Order Integration
│   ├── Wishlist
│   └── Reviews
│
└── Events
    ├── Event Names
    ├── Event Types
    └── Event Bus
```

---

# Exposed Routes

The Account & Orders microfrontend owns the following routes.

| Route | Description |
|---|---|
| `/account` | Account entry / customer dashboard |
| `/login` | Customer login |
| `/register` | Customer registration |
| `/profile` | Customer profile |
| `/profile/edit` | Edit customer profile |
| `/orders` | Order history |
| `/orders/:orderId` | Dynamic order details |
| `/wishlist` | Customer wishlist |
| `/reviews` | Reviews and ratings |

The microfrontend also supports Account-prefixed routes when embedded:

```text
/account/profile
/account/profile/edit
/account/orders
/account/orders/:orderId
/account/wishlist
/account/reviews
```

---

# Shell-Controlled Routing

When the microfrontend runs standalone, it can use browser navigation normally.

When embedded inside the ELAN Shell, the **Shell owns the browser URL**.

The Shell supplies the current route using the `route` property:

```html
<elan-account-app
  route="/account/orders"
></elan-account-app>
```

The Account element reacts to route changes without requiring a page reload.

Example:

```js
const account =
  document.querySelector(
    'elan-account-app',
  );

account.route =
  '/account/orders';
```

This allows the Shell to coordinate navigation between React, Vue, and Lit microfrontends without multiple routers competing for browser history.

---

# Integration Method

The ELAN project integrates microfrontends using:

- Web Components
- Browser Custom Events
- Shell-controlled routing
- Independently deployed bundles

No microfrontend imports another microfrontend's source code.

---

# Custom Events

## Events Emitted by Account & Orders

| Event | Purpose |
|---|---|
| `elan:user-logged-in` | Customer successfully logged in |
| `elan:user-registered` | Customer successfully registered |
| `elan:user-logged-out` | Customer logged out |
| `elan:profile-updated` | Customer profile changed |
| `elan:navigate` | Requests Shell navigation |
| `elan:wishlist-item-added` | Wishlist item added |
| `elan:wishlist-item-removed` | Wishlist item removed |
| `elan:wishlist-updated` | Wishlist state changed |
| `elan:add-to-cart` | Sends a wishlist item to Cart |
| `elan:review-submitted` | Customer publishes a review |
| `elan:order-history-updated` | Order history changed after importing an order |

---

# Events Consumed by Account & Orders

| Event | Source | Purpose |
|---|---|---|
| `elan:order-completed` | Cart & Checkout | Imports a completed checkout into Account order history |

---

# Navigation Event

Account requests navigation using:

```text
elan:navigate
```

Example payload:

```ts
interface NavigateDetail {
  source?: 'elan-account';
  path: string;
  replace?: boolean;
}
```

Example:

```ts
{
  source: 'elan-account',
  path: '/orders',
  replace: false
}
```

When embedded, the ELAN Shell handles the event and owns browser history.

---

# Add To Cart Event

Wishlist items can be sent to the Cart microfrontend using:

```text
elan:add-to-cart
```

Payload:

```ts
interface AddToCartDetail {
  productId: string;
  name: string;
  price: number;
  currency: string;
  imageUrl: string;
  quantity: number;

  selectedColor?: string;
  selectedSize?: string;

  source:
    | 'wishlist'
    | 'catalog'
    | 'product-details';
}
```

Example:

```ts
{
  productId: 'product-101',
  name: 'Classic Blazer',
  price: 89.99,
  currency: 'USD',
  imageUrl: '/images/blazer.webp',
  quantity: 1,
  selectedColor: 'Burgundy',
  selectedSize: 'M',
  source: 'wishlist'
}
```

---

# Completed Order Integration

Cart & Checkout notifies Account when checkout succeeds using:

```text
elan:order-completed
```

Payload:

```ts
interface OrderCompletedDetail {
  source: 'elan-cart-checkout';

  orderId: string;

  total: number;

  itemCount: number;

  currency: string;

  placedAt: string;
}
```

Example:

```ts
{
  source: 'elan-cart-checkout',
  orderId: 'ELN-2026-1001',
  total: 160.24,
  itemCount: 2,
  currency: 'USD',
  placedAt:
    '2026-08-07T12:00:00.000Z'
}
```

The event intentionally contains only a safe order summary.

It does not contain:

- Full card number
- CVV
- Card expiry date
- Payment secrets
- Authentication secrets

---

# Shared Order Store

Before Cart dispatches `elan:order-completed`, it writes a safe order snapshot to shared browser storage.

Storage key:

```text
elan:shared-orders:v1
```

Structure:

```ts
interface SharedOrderStore {
  version: 1;

  orders:
    SharedOrderSnapshot[];
}
```

Account performs the following process:

```text
Cart checkout succeeds
        ↓
Cart stores safe order snapshot
        ↓
elan:order-completed
        ↓
Account receives orderId
        ↓
Account reads shared order snapshot
        ↓
Account validates the order
        ↓
Account maps it to its Order model
        ↓
Account saves it to
elan:orders:<userId>
        ↓
elan:order-history-updated
```

---

# Order History Updated Event

After successfully importing a new completed order, Account emits:

```text
elan:order-history-updated
```

Payload:

```ts
interface OrderHistoryUpdatedDetail {
  order: Order;

  orders: Order[];

  totalOrders: number;
}
```

This allows the currently visible Orders page and the ELAN Shell to react immediately to new purchases.

---

# Duplicate Order Protection

Receiving the same:

```text
elan:order-completed
```

event multiple times does not create duplicate orders.

Orders are checked using:

```text
order.id
```

and:

```text
order.orderNumber
```

before being added to the authenticated customer's order history.

---

# Browser Storage

This university project currently uses browser storage rather than a backend database.

| Data | Storage |
|---|---|
| Authentication | localStorage / sessionStorage |
| Customer orders | `elan:orders:<userId>` |
| Shared checkout orders | `elan:shared-orders:v1` |
| Wishlist | localStorage |
| Reviews | localStorage |
| Profile data | localStorage |

---

# Web Component Bundle

The production build exposes Account & Orders as a stable Web Component bundle.

JavaScript:

```text
/mfe/elan-account.js
```

CSS:

```text
/mfe/elan-account.css
```

The JavaScript bundle registers:

```html
<elan-account-app></elan-account-app>
```

as a side effect.

---

# Example Shell Integration

```html
<link
  rel="stylesheet"
  href="https://fashion-elan-account-orders.vercel.app/mfe/elan-account.css"
/>

<script
  type="module"
  src="https://fashion-elan-account-orders.vercel.app/mfe/elan-account.js"
></script>

<elan-account-app
  route="/account/profile"
></elan-account-app>
```

The production ELAN Shell loads this bundle dynamically rather than copying Account source code.

---

# Technology Stack

- Lit
- TypeScript
- Material Web
- Material Symbols
- Vite
- npm
- HTML
- CSS
- Web Components
- Custom Events
- Git
- GitHub
- Vercel

---

# Development

## Requirements

- Node.js 18+
- npm

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Build production files:

```bash
npm run build
```

TypeScript verification:

```bash
npx tsc --noEmit
```

Preview the production build:

```bash
npm run preview
```

---

# Deployment

The project is deployed using **Vercel**.

Production:

```text
https://fashion-elan-account-orders.vercel.app/
```

Changes merged into the production GitHub branch trigger a new Vercel deployment.

---

# Integration Status

Account & Orders currently supports:

```text
✅ Standalone application
✅ Web Component root
✅ Stable JS bundle
✅ Stable CSS bundle
✅ Vercel production deployment
✅ Mock authentication
✅ Profile management
✅ Address management
✅ Order history
✅ Dynamic order details
✅ Wishlist
✅ Reviews
✅ Shell-controlled routing
✅ Custom event integration
✅ Add-to-cart event
✅ Completed order consumption
✅ Shared order contract
✅ Duplicate order protection
✅ Order-history-updated event
✅ Shell mounting
```

Final end-to-end behavior depends on the other ELAN microfrontends being integrated into the shared Shell.

---

# Current Limitations

This project is a frontend-focused university microfrontend implementation.

It intentionally does not include:

- Backend API
- Production authentication
- JWT authentication
- Server-side database
- Real payment gateway
- Server-side checkout
- Server-side order processing

Because mock data is stored in browser storage:

- data is browser-specific
- clearing browser storage removes mock data
- shared order communication works only within the same browser environment

---

# Security Notes

Sensitive payment information must never be stored in shared browser storage or sent through ELAN Custom Events.

The shared order contract must never contain:

```text
Full card number
CVV
Card expiry
Payment tokens
Authentication secrets
```

The current mock authentication implementation is intended for academic demonstration only.

---

# Team Microfrontend Architecture

ELAN consists of three independently developed microfrontends:

| Microfrontend | Framework |
|---|---|
| Catalog & Discovery | React + Material UI |
| Cart & Checkout | Vue 3 + Vuetify |
| Account & Orders | Lit + Material Web |

All three applications are integrated by the ELAN Shell using:

```text
Web Components
+
Custom Events
+
Shell-controlled routing
```

---

# Final Account & Orders Status

```text
Account & Orders
        ✅ Feature Complete
        ✅ Independently Deployable
        ✅ Web Component Ready
        ✅ Integration Ready
        ✅ Shell Compatible
```

The remaining work belongs to final team integration and end-to-end testing.

---

## ELAN Fashion & Apparel Marketplace

Account & Orders Microfrontend  
Built with Lit + TypeScript + Material Web.

