# ELAN — Account & Orders Microfrontend

A responsive Account, Profile, Orders, Wishlist, and Reviews experience for ELAN, a fictional fashion and apparel marketplace.

This application is one independently developed microfrontend in a university microfrontend project. It is built with Lit, TypeScript, Material Web, and Vite.

The application currently runs independently and exposes a root Web Component:

```html
<elan-account-app></elan-account-app>
```

Communication with the future Shell application and the other microfrontends is implemented through browser `CustomEvent` contracts.

---

## 1. Project Overview

ELAN is a university microfrontend e-commerce project developed by a team of three students.

The application is divided into three independently developed areas:

| Area | Framework | UI Library |
|---|---|---|
| Catalog & Discovery | React | Material UI |
| Cart & Checkout | Vue | Vuetify |
| Account & Orders | Lit + TypeScript | Material Web |

This repository contains the **Account & Orders** microfrontend only.

Repository:

```text
https://github.com/mais-arman/fashion-elan-account-orders
```

---

## 2. Assigned Responsibility

This microfrontend is responsible for the customer account journey:

```text
Authentication
→ Profile Management
→ Address Management
→ Order History
→ Order Details
→ Wishlist
→ Reviews & Ratings
```
---

## 3. Main Features

### Authentication

- Mock login
- Mock registration
- Session persistence
- Route protection
- Logout
- SHA-256 mock password hashing
- `localStorage` for mock accounts
- `sessionStorage` for the active session

Authentication is intentionally mocked for the university frontend demonstration.

It is not a production authentication system.

A future backend implementation can replace the current authentication service without requiring major changes to the UI components.

### Profile Management

- Profile dashboard
- Edit personal information
- Profile avatar display
- Profile validation
- Address management
- Add address
- Edit address
- Delete address with confirmation
- Set default address
- Success and error feedback

### Orders

- Order history
- Search by order number
- Filter by order status
- Loading state
- Empty state
- Responsive order cards
- Order status chips
- Order history updates

### Order Details

- Dynamic order route
- Product list
- Shipping address
- Price summary
- Payment status
- Order timeline
- Order-not-found state
- Responsive layout

### Wishlist

- Mock initial wishlist data
- LocalStorage persistence
- Search by product, brand, category, color, or size
- Sort by newest, oldest, price, or name
- Discount display
- Availability status
- Add product to cart event
- Remove item with confirmation
- Clear wishlist with confirmation
- Empty state
- Search-empty state
- Responsive product grid

### Reviews & Ratings

- Products from delivered orders can be reviewed
- One review per product per order
- Interactive 1–5 star rating
- Keyboard-accessible star selection
- Review title and comment validation
- LocalStorage persistence
- Published reviews list
- Review summary
- Average rating calculation
- Delete review with confirmation
- Review submission event

---

## 4. Technology Stack

| Purpose | Technology |
|---|---|
| Framework | Lit |
| Language | TypeScript |
| UI Components | Material Web |
| Build Tool | Vite |
| Icons | Material Symbols and local SVG icons |
| Typography | Roboto |
| State | Lit reactive properties and services |
| Persistence | LocalStorage and SessionStorage |
| Integration | Web Components and Custom Events |
| Package Manager | npm |
| Version Control | Git and GitHub |

---

## 5. Design System

The project follows Material Design 3 principles.

### Colors

| Token | Value |
|---|---|
| Primary | `#7B1E3A` |
| Secondary | `#C8A27A` |
| Background | `#FFF9F6` |
| Surface | `#FFFFFF` |
| Text | `#211A1D` |
| Muted Text | `#6F6267` |
| Error | `#BA1A1A` |

### UI Rules

- Roboto typography
- 8px spacing system
- 16px card radius
- 12px input radius
- Soft low-contrast shadows
- Responsive layouts
- Minimal and purposeful motion
- Compatible visual language across MUI, Vuetify, and Material Web

---

## 6. Installation

Clone the repository:

```bash
git clone https://github.com/mais-arman/fashion-elan-account-orders.git
```

Open the project:

```bash
cd fashion-elan-account-orders
```

Install dependencies:

```bash
npm install
```

---

## 7. Run Locally

Start the Vite development server:

```bash
npm run dev
```

Vite will display the local application URL, usually:

```text
http://localhost:5173
```

---

## 8. Production Build

Create a production build:

```bash
npm run build
```

The generated output is written to:

```text
dist/
```

Preview the production build:

```bash
npm run preview
```

The preview server usually runs on:

```text
http://localhost:4173
```

---

## 9. Application Routes

The microfrontend supports standalone routes and Shell-prefixed routes.

| Standalone Route | Shell Route | Page |
|---|---|---|
| `/login` | `/login` | Login |
| `/register` | `/register` | Registration |
| `/profile` | `/account/profile` | Profile |
| `/profile/edit` | `/account/profile/edit` | Edit Profile |
| `/orders` | `/account/orders` | Order History |
| `/orders/:orderId` | `/account/orders/:orderId` | Order Details |
| `/wishlist` | `/account/wishlist` | Wishlist |
| `/reviews` | `/account/reviews` | Reviews |

Protected routes redirect unauthenticated users to the login page.

Authenticated users who open the login or registration route are redirected to the profile page.

---

## 10. Root Web Component

The root component is:

```html
<elan-account-app></elan-account-app>
```

The component is defined in:

```text
src/app/account-app.ts
```

The future Shell application will load the built JavaScript bundle and render this custom element.

Example future usage:

```html
<script
  type="module"
  src="https://account-microfrontend.example.com/elan-account-app.js"
></script>

<elan-account-app></elan-account-app>
```

The final bundle URL and loading configuration will be completed during the Shell integration stage.

---

## 11. Folder Structure

```text
src/
├── app/
│   ├── account-app.ts
│   ├── app-router.ts
│   └── routes.ts
│
├── components/
│   ├── account/
│   ├── auth/
│   ├── order-details/
│   ├── orders/
│   ├── reviews/
│   ├── shared/
│   └── wishlist/
│
├── data/
│   ├── mock-orders.ts
│   ├── mock-reviews.ts
│   └── mock-wishlist.ts
│
├── events/
│   ├── event-names.ts
│   └── event-types.ts
│
├── models/
│   ├── address.model.ts
│   ├── order.model.ts
│   ├── profile.model.ts
│   ├── review.model.ts
│   ├── user.model.ts
│   └── wishlist.model.ts
│
├── pages/
│   ├── edit-profile-page.ts
│   ├── login-page.ts
│   ├── order-details-page.ts
│   ├── orders-page.ts
│   ├── profile-page.ts
│   ├── register-page.ts
│   ├── reviews-page.ts
│   └── wishlist-page.ts
│
├── services/
│   ├── auth.service.ts
│   ├── order.service.ts
│   ├── profile.service.ts
│   ├── review.service.ts
│   └── wishlist.service.ts
│
├── styles/
│   ├── design-tokens.ts
│   └── global-styles.ts
│
├── utils/
├── assets/
└── tests/
```

---

## 12. Persistence

The project currently uses browser storage because no backend is implemented.

### LocalStorage

Used for:

- Mock user accounts
- Profile information
- Saved addresses
- Order history
- Wishlist items
- Product reviews

Example keys include:

```text
elan_wishlist
elan:reviews:<userId>
```

Other services use their own namespaced storage keys.

### SessionStorage

Used for:

- Current authenticated session

### Defensive Storage Handling

Storage reads are protected with:

- `try/catch`
- Runtime value validation
- Fallback data
- Recovery from corrupted values

The application should not crash when LocalStorage data is missing or malformed.

---

## 13. Mock Authentication Disclaimer

The current authentication system is for academic demonstration purposes only.

It uses:

- LocalStorage
- SessionStorage
- Client-side SHA-256 mock hashing

This implementation must not be used as a production authentication system.

A production version should use:

- A secure backend
- Server-side password hashing
- Secure sessions or access tokens
- Authorization checks
- Protected APIs
- Secure cookie policies

No secrets are stored in Vite environment variables.

---

## 14. Custom Events

The application communicates with the future Shell and other microfrontends through browser `CustomEvent` objects.

Cross-boundary events use:

```ts
{
  bubbles: true,
  composed: true
}
```

This allows events to escape Shadow DOM boundaries and reach the Shell.

### Authentication Events

| Event | Description |
|---|---|
| `elan:user-logged-in` | User logged in |
| `elan:user-registered` | User registered |
| `elan:user-logged-out` | User logged out |
| `elan:profile-updated` | Profile data changed |

### Navigation Event

| Event | Description |
|---|---|
| `elan:navigate` | Requests navigation from the Shell |

### Order Events

| Event | Description |
|---|---|
| `elan:order-completed` | A checkout microfrontend completed an order |
| `elan:order-history-updated` | Account order history changed |

### Wishlist Events

| Event | Direction |
|---|---|
| `elan:wishlist-item-added` | Catalog → Account |
| `elan:wishlist-item-removed` | Account or Catalog → Other applications |
| `elan:wishlist-updated` | Account → Shell or Catalog |
| `elan:add-to-cart` | Account → Cart |

### Review Event

| Event | Direction |
|---|---|
| `elan:review-submitted` | Account → Shell or Catalog |

Event payloads are currently provisional and will be finalized with all team members before Shell integration.

---

## 15. Event Payload Examples

### Add Product to Wishlist

```ts
window.dispatchEvent(
  new CustomEvent('elan:wishlist-item-added', {
    detail: {
      item: {
        productId: 'product-101',
        name: 'Tailored Burgundy Blazer',
        category: 'Women / Jackets',
        imageUrl: 'https://example.com/blazer.jpg',
        price: 89.99,
        originalPrice: 119.99,
        currency: 'USD',
        brand: 'ELAN',
        color: 'Burgundy',
        size: 'M',
        inStock: true,
      },
    },
    bubbles: true,
    composed: true,
  }),
);
```

### Add Wishlist Product to Cart

```ts
{
  productId: 'product-101',
  name: 'Tailored Burgundy Blazer',
  price: 89.99,
  currency: 'USD',
  imageUrl: 'https://example.com/blazer.jpg',
  quantity: 1,
  selectedColor: 'Burgundy',
  selectedSize: 'M',
  source: 'wishlist'
}
```

### Review Submitted

```ts
{
  review: {
    id: 'review-id',
    orderId: 'order-id',
    orderNumber: 'EL-10458',
    productId: 'product-101',
    productName: 'Tailored Burgundy Blazer',
    rating: 5,
    title: 'Excellent quality',
    comment: 'The material and fit are excellent.',
    status: 'published'
  },
  reviews: [],
  summary: {
    totalReviews: 1,
    averageRating: 5,
    fiveStarReviews: 1
  }
}
```
### Order Completed

```ts
{
  source: 'elan-cart-checkout',

  orderId: 'ELN-2026-1001',

  total: 160.24,

  itemCount: 2,

  currency: 'USD',

  placedAt: '2026-08-06T14:30:00.000Z'
}
```

### Order History Updated

```ts
{
  order: Order,

  orders: Order[],

  totalOrders: 5
}
```
---

## 16. Accessibility

Accessibility improvements include:

- Semantic layout elements
- Real navigation links
- `aria-current="page"`
- Skip-to-content link
- Keyboard-visible focus states
- Keyboard-accessible star rating
- Arrow-key rating navigation
- Proper image alternative text
- Labels for icon-only buttons
- `role="alert"` for errors
- `aria-live` for status messages
- Accessible confirmation dialogs
- Focus restoration after closing dialogs
- Reduced-motion support

---

## 17. Error Handling and UX

The application includes:

- Loading states
- Empty states
- Search-empty states
- Not-found states
- Image fallbacks
- Runtime data validation
- Friendly success and error messages
- Confirmation dialogs before destructive actions
- Duplicate-click protection
- Disabled buttons while operations are in progress
- No use of `window.alert()` or `window.confirm()`

---

## 18. Development Rules

The project follows these implementation rules:

- Every Lit custom element is defined once
- `HTMLElementTagNameMap` entries are not duplicated
- Material Web field handlers use `event.currentTarget`
- Errors use `catch (error: unknown)`
- Authentication remains mocked until the frontend is complete
- No backend is added inside this repository
- Web Components and Custom Events remain the integration boundary
- A build is run before completing every feature phase

---

## 19. Current Limitations

- No backend
- Mock authentication only
- No real payment gateway
- No server-side order processing
- Data is browser-specific
- Clearing browser storage removes mock data
- Shell integration depends on the remaining microfrontends

---

## 20. Future Work

Planned future work includes:

- Replace mock services with API services
- Connect secure backend authentication
- Connect real order APIs
- Synchronize wishlist with the catalog
- Connect the Cart microfrontend
- Integrate all microfrontends in a Shell application
- Deploy the final Shell
- Add internationalization at the application level
- Deploy the final Shell
- Add internationalization at the application level
