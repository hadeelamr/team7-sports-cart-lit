/**
 * PULSE7 pre-integration simulation
 * ---------------------------------
 * Pure Node.js (no browser, no shell). Replays the same event + localStorage
 * contract both microfrontends use, so we can catch merge bugs before the shell.
 *
 * Run from either repo root:
 *   node scripts/pre-integration-sim.mjs
 */

import assert from 'node:assert/strict'

// ---------------------------------------------------------------------------
// Contract helpers (must stay identical to src/lib|mfe/mfe-events.js)
// ---------------------------------------------------------------------------

const CART_EVENTS = Object.freeze({
  ADD: 'cart:add',
  REMOVE: 'cart:remove',
  UPDATE_QTY: 'cart:update-qty',
  CLEAR: 'cart:clear',
  CHANGED: 'cart:changed',
})

const CART_STORAGE_KEY = 'mfe_cart_state'
const CART_STATE_VERSION = 1

function cartLineKey(item) {
  return [item.productId, item.size ?? '', item.color ?? ''].join('|')
}

function normalizeCartItem(input) {
  if (!input || typeof input !== 'object') return null
  const productId = String(input.productId ?? input.id ?? '').trim()
  if (!productId) return null
  const price = Number(input.price)
  const qty = Math.max(1, Math.floor(Number(input.qty ?? input.quantity ?? 1)) || 1)
  const item = {
    productId,
    name: String(input.name ?? 'Unknown product'),
    price: Number.isFinite(price) ? price : 0,
    image: String(input.image ?? ''),
    qty,
  }
  if (input.size) item.size = String(input.size)
  if (input.color) item.color = String(input.color)
  return item
}

// ---------------------------------------------------------------------------
// Fake window + localStorage (same-origin shell simulation)
// ---------------------------------------------------------------------------

class MemoryStorage {
  #map = new Map()
  getItem(key) {
    return this.#map.has(key) ? this.#map.get(key) : null
  }
  setItem(key, value) {
    const old = this.#map.get(key) ?? null
    this.#map.set(key, String(value))
    // storage events only fire for OTHER documents — we still expose a hook
    // so the sim can optionally fan out when we pretend two tabs exist.
    this.onSet?.(key, old, String(value))
  }
  removeItem(key) {
    this.#map.delete(key)
  }
  clear() {
    this.#map.clear()
  }
}

class FakeWindow {
  constructor() {
    this.localStorage = new MemoryStorage()
    this.#listeners = new Map()
  }
  #listeners
  addEventListener(type, fn) {
    if (!this.#listeners.has(type)) this.#listeners.set(type, new Set())
    this.#listeners.get(type).add(fn)
  }
  removeEventListener(type, fn) {
    this.#listeners.get(type)?.delete(fn)
  }
  dispatchEvent(event) {
    const set = this.#listeners.get(event.type)
    if (!set) return true
    for (const fn of [...set]) fn(event)
    return true
  }
}

class CustomEvent {
  constructor(type, init = {}) {
    this.type = type
    this.detail = init.detail
  }
}

// ---------------------------------------------------------------------------
// Cart MFE (Lit) — state owner
// ---------------------------------------------------------------------------

function createCartStore(win) {
  let items = []
  const subscribers = new Set()

  function read() {
    try {
      const raw = win.localStorage.getItem(CART_STORAGE_KEY)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!parsed || parsed.version !== CART_STATE_VERSION || !Array.isArray(parsed.items)) {
        return null
      }
      return parsed.items.map(normalizeCartItem).filter(Boolean)
    } catch {
      return null
    }
  }

  function write(next) {
    try {
      win.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          version: CART_STATE_VERSION,
          updatedAt: new Date().toISOString(),
          items: next,
        }),
      )
    } catch {
      /* ignore */
    }
  }

  function summary() {
    return {
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    }
  }

  function notify({ persist = true, broadcast = true } = {}) {
    if (persist) write(items)
    const s = summary()
    subscribers.forEach((fn) => fn(s))
    if (broadcast) {
      win.dispatchEvent(new CustomEvent(CART_EVENTS.CHANGED, { detail: s }))
    }
  }

  function matches(item, payload) {
    if (item.productId !== String(payload.productId)) return false
    if (payload.size && item.size !== String(payload.size)) return false
    if (payload.color && item.color !== String(payload.color)) return false
    return true
  }

  function add(payload) {
    const incoming = normalizeCartItem(payload)
    if (!incoming) return
    const key = cartLineKey(incoming)
    const existing = items.find((i) => cartLineKey(i) === key)
    items = existing
      ? items.map((i) => (cartLineKey(i) === key ? { ...i, qty: i.qty + incoming.qty } : i))
      : [...items, incoming]
    notify()
  }

  function remove(payload) {
    const productId = String(payload?.productId ?? '')
    if (!productId) return
    items = items.filter((i) => !matches(i, payload))
    notify()
  }

  function updateQty(payload) {
    const qty = Math.floor(Number(payload?.qty))
    if (!Number.isFinite(qty)) return
    if (qty <= 0) return remove(payload)
    items = items.map((i) => (matches(i, payload) ? { ...i, qty } : i))
    notify()
  }

  function clear() {
    items = []
    notify()
  }

  // seed empty (shell start) — skip Lit seed products for clean sim
  items = read() ?? []
  if (items.length === 0) write(items)

  const onAdd = (e) => add(e.detail)
  const onRemove = (e) => remove(e.detail)
  const onUpdate = (e) => updateQty(e.detail)
  const onClear = () => clear()
  win.addEventListener(CART_EVENTS.ADD, onAdd)
  win.addEventListener(CART_EVENTS.REMOVE, onRemove)
  win.addEventListener(CART_EVENTS.UPDATE_QTY, onUpdate)
  win.addEventListener(CART_EVENTS.CLEAR, onClear)

  win.addEventListener('storage', (e) => {
    if (e.key !== CART_STORAGE_KEY) return
    const next = read()
    if (next) {
      items = next
      notify({ persist: false, broadcast: false })
    }
  })

  return {
    get summary() {
      return summary()
    },
    subscribe(fn) {
      subscribers.add(fn)
      fn(summary())
      return () => subscribers.delete(fn)
    },
  }
}

// ---------------------------------------------------------------------------
// Catalog MFE (React) — current publishAddToCart behavior (writes + emits)
// ---------------------------------------------------------------------------

/** Catalog publishAddToCart(): emit only; the cart microfrontend owns storage. */
function catalogPublishAddToCart_FIXED(win, product, options = {}) {
  const payload = normalizeCartItem({
    productId: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    qty: options.quantity ?? 1,
    size: options.selectedSize ?? '',
    color: options.selectedColor ?? '',
  })
  if (!payload) return null
  win.dispatchEvent(new CustomEvent(CART_EVENTS.ADD, { detail: payload }))
  return payload
}

/**
 * React connectSharedCart(): read-only mirror.
 * Updates its snapshot from `cart:changed` and from the cross-tab `storage`
 * event. It must never write CART_STORAGE_KEY.
 */
function catalogListenChanged(win) {
  let badge = 0
  let lastSummary = null

  function readMirror() {
    try {
      const raw = win.localStorage.getItem(CART_STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      if (!parsed || parsed.version !== CART_STATE_VERSION || !Array.isArray(parsed.items)) {
        return []
      }
      return parsed.items.map(normalizeCartItem).filter(Boolean)
    } catch {
      return []
    }
  }

  win.addEventListener(CART_EVENTS.CHANGED, (e) => {
    if (!e.detail || !Array.isArray(e.detail.items)) return
    lastSummary = e.detail
    badge = e.detail.count ?? 0
  })

  win.addEventListener('storage', (e) => {
    if (e.key !== CART_STORAGE_KEY) return
    const items = readMirror()
    lastSummary = {
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.qty, 0),
    }
    badge = lastSummary.count
  })

  return {
    get badge() {
      return badge
    },
    get lastSummary() {
      return lastSummary
    },
  }
}

// ---------------------------------------------------------------------------
// Scenarios
// ---------------------------------------------------------------------------

const productA = {
  id: 'P001',
  name: 'AERO STRIDER PRO',
  price: 189,
  image: 'https://example.com/a.jpg',
}
const productB = {
  id: 'P002',
  name: 'P7-VOID JACKET',
  price: 185,
  image: 'https://example.com/b.jpg',
}

function readState(win) {
  const raw = win.localStorage.getItem(CART_STORAGE_KEY)
  return raw ? JSON.parse(raw) : null
}

function section(title) {
  console.log(`\n══ ${title} ══`)
}

function ok(label) {
  console.log(`  ✓ ${label}`)
}

function fail(label, err) {
  console.log(`  ✗ ${label}`)
  console.log(`    ${err.message}`)
}

function run(name, fn) {
  try {
    fn()
    ok(name)
    return true
  } catch (err) {
    fail(name, err)
    return false
  }
}

let passed = 0
let failed = 0

function check(name, fn) {
  if (run(name, fn)) passed += 1
  else failed += 1
}

// --- 1. Contract shape parity ---
section('1. Contract constants')
check('event names match expected set', () => {
  assert.deepEqual(Object.values(CART_EVENTS), [
    'cart:add',
    'cart:remove',
    'cart:update-qty',
    'cart:clear',
    'cart:changed',
  ])
})
check('storage key is mfe_cart_state', () => {
  assert.equal(CART_STORAGE_KEY, 'mfe_cart_state')
})
check('version is 1', () => {
  assert.equal(CART_STATE_VERSION, 1)
})
check('line identity includes size/color', () => {
  assert.equal(cartLineKey({ productId: 'P001', size: '10', color: 'Black' }), 'P001|10|Black')
  assert.equal(cartLineKey({ productId: 'P001' }), 'P001||')
})
check('normalize accepts id alias and quantity alias', () => {
  const n = normalizeCartItem({ id: 'X1', name: 'T', price: '10', quantity: 2 })
  assert.equal(n.productId, 'X1')
  assert.equal(n.qty, 2)
  assert.equal(n.price, 10)
})
check('normalize rejects empty / corrupt input', () => {
  assert.equal(normalizeCartItem(null), null)
  assert.equal(normalizeCartItem({ name: 'no-id' }), null)
  assert.equal(normalizeCartItem('x'), null)
})

// --- 2. Happy path with FIXED catalog (emit only) ---
section('2. Shell simulation — FIXED catalog (emit-only)')
{
  const win = new FakeWindow()
  const cart = createCartStore(win)
  const badge = catalogListenChanged(win)

  check('add product A qty 1', () => {
    catalogPublishAddToCart_FIXED(win, productA, { quantity: 1, selectedSize: '10.5', selectedColor: 'Volt' })
    assert.equal(cart.summary.count, 1)
    assert.equal(cart.summary.items[0].productId, 'P001')
    assert.equal(badge.badge, 1)
  })

  check('add same line again merges qty → 2', () => {
    catalogPublishAddToCart_FIXED(win, productA, { quantity: 1, selectedSize: '10.5', selectedColor: 'Volt' })
    assert.equal(cart.summary.count, 2)
    assert.equal(cart.summary.items.length, 1)
    assert.equal(badge.badge, 2)
  })

  check('different size creates second line', () => {
    catalogPublishAddToCart_FIXED(win, productA, { quantity: 1, selectedSize: '11', selectedColor: 'Volt' })
    assert.equal(cart.summary.items.length, 2)
    assert.equal(cart.summary.count, 3)
  })

  check('add product B', () => {
    catalogPublishAddToCart_FIXED(win, productB, { quantity: 2 })
    assert.equal(cart.summary.count, 5)
  })

  check('update-qty sets absolute qty', () => {
    win.dispatchEvent(
      new CustomEvent(CART_EVENTS.UPDATE_QTY, {
        detail: { productId: 'P002', qty: 1 },
      }),
    )
    const b = cart.summary.items.find((i) => i.productId === 'P002')
    assert.equal(b.qty, 1)
    assert.equal(badge.badge, 4)
  })

  check('remove one variant only', () => {
    win.dispatchEvent(
      new CustomEvent(CART_EVENTS.REMOVE, {
        detail: { productId: 'P001', size: '11', color: 'Volt' },
      }),
    )
    assert.equal(cart.summary.items.filter((i) => i.productId === 'P001').length, 1)
  })

  check('schema on disk matches contract', () => {
    const state = readState(win)
    assert.equal(state.version, 1)
    assert.ok(typeof state.updatedAt === 'string')
    assert.ok(Array.isArray(state.items))
    for (const item of state.items) {
      assert.ok(item.productId)
      assert.ok(typeof item.name === 'string')
      assert.ok(typeof item.price === 'number')
      assert.ok(typeof item.image === 'string')
      assert.ok(typeof item.qty === 'number')
    }
  })

  check('clear empties cart + storage + badge', () => {
    win.dispatchEvent(new CustomEvent(CART_EVENTS.CLEAR))
    assert.equal(cart.summary.count, 0)
    assert.equal(badge.badge, 0)
    assert.deepEqual(readState(win).items, [])
  })
}

// --- 3. Single-writer verification (the old dual-writer bug must be gone) ---
section('3. Single-writer verification — Lit owns mfe_cart_state')
{
  const win = new FakeWindow()
  const cart = createCartStore(win)
  const badge = catalogListenChanged(win)

  // Count every write to the shared key, whoever performs it.
  let writes = 0
  win.localStorage.onSet = (key) => {
    if (key === CART_STORAGE_KEY) writes += 1
  }

  catalogPublishAddToCart_FIXED(win, productA, { quantity: 1 })
  check('one catalog add produces exactly ONE storage write', () => {
    assert.equal(writes, 1)
  })
  check('count is 1 (no double counting)', () => {
    assert.equal(cart.summary.count, 1)
    assert.equal(badge.badge, 1)
  })

  // Same desync that used to break: storage ahead of the cart's memory,
  // simulating another tab. A storage event now re-hydrates the single owner.
  win.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({
      version: CART_STATE_VERSION,
      updatedAt: new Date().toISOString(),
      items: [{ productId: 'P001', name: productA.name, price: 189, image: '', qty: 5 }],
    }),
  )
  win.dispatchEvent({ type: 'storage', key: CART_STORAGE_KEY })

  writes = 0
  catalogPublishAddToCart_FIXED(win, productA, { quantity: 1 })
  check('after cross-tab desync the add lands on 6 (was 2 with dual writers)', () => {
    assert.equal(cart.summary.count, 6)
  })
  check('still exactly ONE storage write per add', () => {
    assert.equal(writes, 1)
  })

  check('catalog mirror never writes the shared key', () => {
    writes = 0
    // A cart:changed broadcast alone must not trigger any storage write.
    win.dispatchEvent(
      new CustomEvent(CART_EVENTS.CHANGED, {
        detail: { items: [], count: 0, subtotal: 0 },
      }),
    )
    assert.equal(writes, 0)
  })

  win.localStorage.onSet = undefined
}

// --- 4. Corrupt / empty storage resilience ---
section('4. Corrupt / empty localStorage')
{
  const win = new FakeWindow()
  win.localStorage.setItem(CART_STORAGE_KEY, '{not-json')
  const cart = createCartStore(win)
  check('corrupt JSON does not throw; starts empty', () => {
    assert.equal(cart.summary.count, 0)
  })

  win.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({ version: 99, items: [{ productId: 'Z' }] }),
  )
  const win2 = new FakeWindow()
  win2.localStorage.setItem(
    CART_STORAGE_KEY,
    JSON.stringify({ version: 99, items: [{ productId: 'Z', name: 'x', price: 1, image: '', qty: 1 }] }),
  )
  const cart2 = createCartStore(win2)
  check('wrong version discarded', () => {
    assert.equal(cart2.summary.count, 0)
  })
}

// --- 5. Final acceptance test (mirrors the manual browser check) ---
section('5. Final acceptance — raw cart:add for P999')
{
  const win = new FakeWindow()
  const cart = createCartStore(win)
  const badge = catalogListenChanged(win)

  let writes = 0
  win.localStorage.onSet = (key) => {
    if (key === CART_STORAGE_KEY) writes += 1
  }

  win.dispatchEvent(
    new CustomEvent(CART_EVENTS.ADD, {
      detail: { productId: 'P999', name: 'FINAL TEST', price: 100, qty: 1 },
    }),
  )

  check('mfe_cart_state written exactly once', () => {
    assert.equal(writes, 1)
  })
  check('final count is exactly 1', () => {
    assert.equal(cart.summary.count, 1)
  })
  check('badge updated in real time from cart:changed', () => {
    assert.equal(badge.badge, 1)
    assert.equal(badge.lastSummary.count, 1)
  })
  check('stored line matches the contract shape', () => {
    const [item] = readState(win).items
    assert.deepEqual(item, {
      productId: 'P999',
      name: 'FINAL TEST',
      price: 100,
      image: '',
      qty: 1,
    })
  })

  win.localStorage.onSet = undefined
}

// --- 6. Manual console checklist (printed for humans) ---
section('6. Manual console checklist (run inside a real browser with BOTH MFEs mounted)')
console.log(`
  // Catalog tab / shell console — add from catalog side:
  window.dispatchEvent(new CustomEvent('cart:add', {
    detail: { productId:'P004', name:'HEX-SET DUMBBELLS', price:250, image:'', qty:1 }
  }));

  // Expect (after fix): Lit cart list shows 1 line, badge = previous+1
  JSON.parse(localStorage.getItem('mfe_cart_state'))

  // Update qty:
  window.dispatchEvent(new CustomEvent('cart:update-qty', {
    detail: { productId:'P004', qty:3 }
  }));

  // Remove:
  window.dispatchEvent(new CustomEvent('cart:remove', {
    detail: { productId:'P004' }
  }));

  // Clear:
  window.dispatchEvent(new CustomEvent('cart:clear'));
`)

// ---------------------------------------------------------------------------
section('RESULT')
console.log(`  passed: ${passed}`)
console.log(`  failed: ${failed}`)
console.log(
  failed === 0
    ? '  All automated checks passed — single writer confirmed, no double counting.'
    : '  Some checks failed — see ✗ lines above.',
)

process.exit(failed === 0 ? 0 : 1)
