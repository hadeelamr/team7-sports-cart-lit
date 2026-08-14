import aeroStrider from '../assets/aero-strider.jpg'
import p7Jacket from '../assets/p7-jacket.jpg'
import resistanceBands from '../assets/resistance-bands.jpg'

/**
 * Mock cart contents used in local DEV only (`import.meta.env.DEV`).
 * Production builds start with an empty cart when `mfe_cart_state` is missing.
 *
 * Shape matches the shared cart item contract (see src/lib/mfe-events.js):
 * { productId, name, price, image, qty, size?, color? }
 *
 * Product ids and prices mirror the catalog microfrontend's products.json so a
 * `cart:add` for P001 merges into the existing line instead of duplicating it.
 */
export const seedCartItems = [
  {
    productId: 'P001',
    name: 'AERO STRIDER PRO',
    price: 189,
    image: aeroStrider,
    qty: 1,
    size: '10.5',
    color: 'Volt/Carbon',
  },
  {
    productId: 'P002',
    name: 'P7-VOID JACKET',
    price: 185,
    image: p7Jacket,
    qty: 1,
    size: 'M',
    color: 'Onyx',
  },
  {
    productId: 'P006',
    name: 'POWER-FLEX RESISTANCE BANDS',
    price: 45,
    image: resistanceBands,
    qty: 2,
    size: 'Heavy',
    color: 'Cobalt/Black',
  },
]
