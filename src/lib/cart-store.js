/**
 * Cart state owner for the Cart & Checkout microfrontend.
 *
 * Responsibilities:
 *  1. Hold the cart in memory and mirror it to localStorage (`mfe_cart_state`)
 *     using the schema shared with the Catalog microfrontend.
 *  2. Listen to the window event bus so the catalog can mutate the cart
 *     without importing anything from this project.
 *  3. Notify local subscribers (Lit components) whenever the cart changes.
 *
 * Persisted schema (v1):
 * {
 *   "version": 1,
 *   "updatedAt": "2026-08-14T12:00:00.000Z",
 *   "items": [
 *     { "productId": "P001", "name": "AERO STRIDER PRO", "price": 240,
 *       "image": "https://…", "qty": 1, "size": "10.5", "color": "Volt/Carbon" }
 *   ]
 * }
 * `size` and `color` are optional variant fields.
 */

import {
  CART_EVENTS,
  CART_STATE_VERSION,
  CART_STORAGE_KEY,
  cartLineKey,
  emitCartChanged,
  normalizeCartItem,
  onCartEvents,
} from './mfe-events.js'

import { seedCartItems } from '../data/products.js'

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

function readStoredItems() {
  if (!hasStorage()) {
    return null
  }

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)

    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw)

    // Unknown/older schema versions are discarded rather than guessed at.
    if (!parsed || parsed.version !== CART_STATE_VERSION || !Array.isArray(parsed.items)) {
      return null
    }

    return parsed.items.map(normalizeCartItem).filter(Boolean)
  } catch {
    return null
  }
}

function writeStoredItems(items) {
  if (!hasStorage()) {
    return
  }

  try {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        version: CART_STATE_VERSION,
        updatedAt: new Date().toISOString(),
        items,
      })
    )
  } catch {
    // Quota or private-mode failures must not break the checkout flow.
  }
}

class CartStore {
  #items = []

  #subscribers = new Set()

  #detachBus = null

  constructor() {
    const stored = readStoredItems()

    if (stored) {
      this.#items = stored
    } else if (import.meta.env.DEV) {
      // Local demo only — never ship a pre-filled cart to production visitors.
      this.#items = seedCartItems.map(normalizeCartItem).filter(Boolean)
      writeStoredItems(this.#items)
    } else {
      this.#items = []
    }
  }

  get items() {
    return this.#items
  }

  get count() {
    return this.#items.reduce((sum, item) => sum + item.qty, 0)
  }

  get subtotal() {
    return this.#items.reduce((sum, item) => sum + item.price * item.qty, 0)
  }

  get summary() {
    return { items: this.#items, count: this.count, subtotal: this.subtotal }
  }

  /** @param {(summary: {items: Array, count: number, subtotal: number}) => void} listener */
  subscribe(listener) {
    this.#subscribers.add(listener)
    listener(this.summary)

    return () => this.#subscribers.delete(listener)
  }

  /**
   * Attaches the window event listeners. Called once by the app shell element.
   * Repeated calls are ignored so hot reloads don't stack listeners.
   */
  connect() {
    if (this.#detachBus) {
      return this.#detachBus
    }

    const detachEvents = onCartEvents({
      add: detail => this.add(detail),
      remove: detail => this.remove(detail),
      updateQty: detail => this.updateQty(detail),
      clear: () => this.clear(),
    })

    // Keeps duplicate tabs (and, later, sibling MFEs in the shell) in sync.
    const onStorage = event => {
      if (event.key !== CART_STORAGE_KEY) {
        return
      }

      const items = readStoredItems()

      if (items) {
        this.#items = items
        this.#notify({ persist: false, broadcast: false })
      }
    }

    window.addEventListener('storage', onStorage)

    this.#detachBus = () => {
      detachEvents()
      window.removeEventListener('storage', onStorage)
      this.#detachBus = null
    }

    return this.#detachBus
  }

  disconnect() {
    this.#detachBus?.()
  }

  add(payload) {
    const incoming = normalizeCartItem(payload)

    if (!incoming) {
      return
    }

    const key = cartLineKey(incoming)
    const existing = this.#items.find(item => cartLineKey(item) === key)

    this.#items = existing
      ? this.#items.map(item =>
          cartLineKey(item) === key ? { ...item, qty: item.qty + incoming.qty } : item
        )
      : [...this.#items, incoming]

    this.#notify()
  }

  remove(payload) {
    const productId = String(payload?.productId ?? '')

    if (!productId) {
      return
    }

    this.#items = this.#items.filter(item => !this.#matches(item, payload))
    this.#notify()
  }

  updateQty(payload) {
    const qty = Math.floor(Number(payload?.qty))

    if (!Number.isFinite(qty)) {
      return
    }

    if (qty <= 0) {
      this.remove(payload)
      return
    }

    this.#items = this.#items.map(item =>
      this.#matches(item, payload) ? { ...item, qty } : item
    )

    this.#notify()
  }

  clear() {
    this.#items = []
    this.#notify()
  }

  /**
   * Matches a stored line against an event payload.
   * When the payload omits size/color it targets every variant of the product.
   */
  #matches(item, payload) {
    if (item.productId !== String(payload.productId)) {
      return false
    }

    if (payload.size && item.size !== String(payload.size)) {
      return false
    }

    if (payload.color && item.color !== String(payload.color)) {
      return false
    }

    return true
  }

  #notify({ persist = true, broadcast = true } = {}) {
    if (persist) {
      writeStoredItems(this.#items)
    }

    const summary = this.summary

    this.#subscribers.forEach(listener => listener(summary))

    if (broadcast) {
      emitCartChanged(summary)
    }
  }
}

/** Single shared instance for this microfrontend. */
export const cartStore = new CartStore()

export { CART_EVENTS, CART_STORAGE_KEY }
