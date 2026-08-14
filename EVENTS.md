# PULSE7 — Cross-Microfrontend Event Contract

This document is the agreement between the two independent microfrontends.
Copy it into both repos and keep it identical.

| Microfrontend | Stack | Folder | Role |
| --- | --- | --- | --- |
| **Catalog** | React + MUI | `team7-sports-catalog-react` | Home, listing, search/filters, product details |
| **Cart** | Lit + Material Web | `team7-sports-cart-lit` | Cart, shipping, payment (mock), confirmation |

Neither project imports code from the other. The only allowed channels are:

1. **`window` custom events** (the event bus)
2. **`localStorage`** under the shared key `mfe_cart_state`

> ### Single source of truth
>
> **The Cart microfrontend (Lit `src/lib/cart-store.js`) is the only writer of
> `mfe_cart_state`.**
>
> The Catalog (React) must **never** call
> `localStorage.setItem('mfe_cart_state', …)`. It only:
>
> - **emits** contract events (`cart:add`, `cart:remove`, `cart:update-qty`,
>   `cart:clear`), and
> - **reads** the resulting state from `cart:changed` (same tab) and the
>   `storage` event (other tabs) — a read-only mirror that feeds the navbar badge.
>
> Two writers on one key caused real drift (an add on top of a desynced state
> produced `2` instead of `6`). Keep exactly one writer.

Implementation lives in one file per repo, and the two files are identical:

- Catalog: `src/mfe/mfe-events.js` (+ `src/mfe/cartBridge.js` glue)
- Cart: `src/lib/mfe-events.js` (+ `src/lib/cart-store.js` state owner)

---

## 1. Events

All events are dispatched on `window` and carry their payload in `event.detail`.

### `cart:add`

Add a product to the cart (or increase an existing line).

```js
window.dispatchEvent(new CustomEvent('cart:add', {
  detail: {
    productId: 'P001',            // string, required
    name: 'AERO STRIDER PRO',     // string
    price: 189,                   // number (unit price, USD)
    image: 'https://…/shoe.jpg',  // string (URL)
    qty: 1,                       // number, integer >= 1
    size: '10.5',                 // string, OPTIONAL variant field
    color: 'Volt/Carbon',         // string, OPTIONAL variant field
  },
}));
```

| | |
| --- | --- |
| **Dispatched by** | Catalog — every "Add to cart" / "Quick add" button, via `addToCart()` in `src/utils/cart.js` |
| **Listened to by** | Cart — `cartStore.connect()` in `src/lib/cart-store.js` |
| **Effect** | Merges into the matching line, or appends a new one |

### `cart:remove`

```js
window.dispatchEvent(new CustomEvent('cart:remove', {
  detail: { productId: 'P001', size: '10.5', color: 'Volt/Carbon' },
}));
```

| | |
| --- | --- |
| **Payload** | `{ productId: string }` — `size` / `color` optional |
| **Dispatched by** | Cart (Remove button) — also available to the Catalog |
| **Listened to by** | Cart |
| **Effect** | Removes the matching line. Omitting `size`/`color` removes **every** variant of that product |

### `cart:update-qty`

```js
window.dispatchEvent(new CustomEvent('cart:update-qty', {
  detail: { productId: 'P001', qty: 3 },
}));
```

| | |
| --- | --- |
| **Payload** | `{ productId: string, qty: number }` — absolute quantity, not a delta |
| **Dispatched by** | Cart (+/− stepper) — also available to the Catalog |
| **Listened to by** | Cart |
| **Effect** | Sets the line quantity. `qty <= 0` behaves like `cart:remove` |

### `cart:clear`

```js
window.dispatchEvent(new CustomEvent('cart:clear'));
```

| | |
| --- | --- |
| **Payload** | none (`detail` is `undefined`) |
| **Dispatched by** | Cart (after an order is placed) — also available to the Catalog |
| **Listened to by** | Cart |
| **Effect** | Empties the cart and the stored state |

### `cart:changed` (broadcast)

Emitted by the Cart **after** every mutation so other microfrontends can refresh
badges without reading `localStorage` themselves.

```js
// detail
{ items: CartItem[], count: number, subtotal: number }
```

| | |
| --- | --- |
| **Dispatched by** | Cart (state owner) |
| **Listened to by** | Catalog — `connectSharedCart()` updates its read-only snapshot, which feeds the navbar badge |

---

## 2. Shared state — `localStorage`

**Key:** `mfe_cart_state`

```json
{
  "version": 1,
  "updatedAt": "2026-08-14T12:00:00.000Z",
  "items": [
    {
      "productId": "P001",
      "name": "AERO STRIDER PRO",
      "price": 189,
      "image": "https://…/shoe.jpg",
      "qty": 1,
      "size": "10.5",
      "color": "Volt/Carbon"
    }
  ]
}
```

Rules:

- `version` is `1`. A reader that finds a different version **discards** the
  state instead of guessing — bump it only on a breaking schema change.
- A **cart line** is identified by `productId|size|color`. Two sizes of the same
  shoe are two lines.
- `price` is the **unit** price. Line total is `price * qty`; never store totals.
- Optional fields (`size`, `color`) are omitted when empty, never `null`.
- Both sides use `normalizeCartItem()` on read, so unknown extra fields from a
  future version are dropped rather than propagated.
- The **Cart microfrontend is the single writer**. `cart-store.js` is the only
  place in either repo allowed to call `setItem('mfe_cart_state', …)`.
- The Catalog is a **read-only mirror**: `cartBridge.js` reads this key but never
  writes it. Its snapshot is refreshed by `cart:changed` and by `storage`.
- Both repos listen to the `storage` event, so cross-tab sync works in both
  directions.
- **Seed data (3 mock products) runs only in local DEV**
  (`import.meta.env.DEV`). Production builds always start with an empty cart.

**Consequence when the catalog runs standalone (no cart microfrontend mounted):**
nothing applies `cart:add`, so `mfe_cart_state` stays empty and the navbar badge
stays at 0. This is intentional — correctness of the merged app beats a
standalone convenience that reintroduces a second writer.

---

## 3. Legacy event (catalog-internal)

The catalog still dispatches its original `ADD_TO_CART` event and keeps its own
`pulse7-cart` key for the `/shop` page badge. That is **internal** to the catalog
and is not part of this contract — `cart:add` is now fired alongside it. When the
shell lands, `ADD_TO_CART` and `pulse7-cart` can be deleted without touching the
cart microfrontend.

The catalog's **main navbar badge** already uses the contract: it reads `count`
from `cart:changed`. Only the `/shop` page badge is still on the legacy source.

---

## 4. Shell integration checklist

- [ ] Mount both microfrontends; no import between them is required.
- [ ] Nothing to configure — the bus is `window`, available to both.
- [ ] Route the catalog's `/cart` link to the cart microfrontend.
- [ ] Optional: have the shell own the header/footer and remove the duplicated
      `<app-header>` / `<Navbar>` from the children. Both are already visually
      identical and driven by the same token values.
- [ ] **Seed data (DEV only):** when `mfe_cart_state` is missing, the cart
      microfrontend seeds 3 mock products (`src/data/products.js`) **only if
      `import.meta.env.DEV` is true**. In production the cart always starts empty
      (`items: []`). Clear `localStorage` once if an old seeded state is left over
      from a previous local run.

## 5. Quick manual test

Run the cart microfrontend (`npm run dev`) and paste this in the console:

```js
window.dispatchEvent(new CustomEvent('cart:add', {
  detail: { productId: 'P009', name: 'TEST ITEM', price: 25, image: '', qty: 2 },
}));
```

The cart list, the totals and the navbar badge all update, and `mfe_cart_state`
in `localStorage` reflects the new line.
