import { LitElement, html, css } from 'lit'

import './pages/cart-page.js'
import './pages/shipping-page.js'
import './pages/payment-page.js'
import './pages/confirmation-page.js'

import './components/app-header.js'
import './components/app-footer.js'

import { cartStore } from './lib/cart-store.js'
import { emitCartClear, emitCartRemove, emitCartUpdateQty } from './lib/mfe-events.js'

/**
 * Shell of the Cart & Checkout microfrontend.
 *
 * Cart mutations never touch component state directly: the UI dispatches the
 * shared `cart:*` window events, the store applies them and pushes the new
 * state back down. The catalog microfrontend plugs into the exact same path.
 */
export class MyElement extends LitElement {
  static properties = {
    cartItems: { state: true },
    orderItems: { state: true },
    currentPage: { state: true },
    shippingInfo: { state: true },
    paymentMethod: { state: true },
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      font-family: var(--p7-font-body);
      background: var(--p7-color-background);
      color: var(--p7-color-text-primary);
    }

    main {
      flex: 1;
      width: 100%;
      max-width: var(--p7-container-max);
      margin: 0 auto;
      padding: var(--p7-space-4) var(--p7-container-pad-x);
    }

    @media (min-width: 900px) {
      main {
        padding: var(--p7-space-5) var(--p7-container-pad-x-md);
      }
    }

    @media (min-width: 1200px) {
      main {
        padding: var(--p7-space-5) var(--p7-container-pad-x-lg);
      }
    }
  `

  constructor() {
    super()

    this.currentPage = 'cart'
    this.cartItems = cartStore.items
    this.orderItems = []

    this.shippingInfo = {
      deliveryMethod: 'standard',
      shippingCost: 0,
      finalTotal: 0,
    }

    this.paymentMethod = 'card'
  }

  connectedCallback() {
    super.connectedCallback()

    cartStore.connect()

    this.unsubscribeCart = cartStore.subscribe(({ items }) => {
      this.cartItems = items
    })
  }

  disconnectedCallback() {
    this.unsubscribeCart?.()
    super.disconnectedCallback()
  }

  get total() {
    return this.cartItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  }

  handleQuantityChange(event) {
    const { productId, qty, size, color } = event.detail

    emitCartUpdateQty(productId, qty, { size, color })
  }

  handleRemoveItem(event) {
    const { productId, size, color } = event.detail

    emitCartRemove(productId, { size, color })
  }

  goToShipping() {
    this.currentPage = 'shipping'
  }

  handleGoToPayment(event) {
    this.shippingInfo = event.detail
    this.currentPage = 'payment'
  }

  handlePlaceOrder(event) {
    this.paymentMethod = event.detail.paymentMethod

    // Snapshot the order before emptying the cart so the confirmation page
    // still has something to show.
    this.orderItems = this.cartItems.map(item => ({ ...item }))
    this.currentPage = 'confirmation'

    emitCartClear()
  }

  renderPage() {
    if (this.currentPage === 'shipping') {
      return html`
        <shipping-page
          .cartItems=${this.cartItems}
          .total=${this.total}
          @back-to-cart=${() => {
            this.currentPage = 'cart'
          }}
          @go-to-payment=${this.handleGoToPayment}
        ></shipping-page>
      `
    }

    if (this.currentPage === 'payment') {
      return html`
        <payment-page
          .cartItems=${this.cartItems}
          .shippingInfo=${this.shippingInfo}
          @back-to-shipping=${() => {
            this.currentPage = 'shipping'
          }}
          @place-order=${this.handlePlaceOrder}
        ></payment-page>
      `
    }

    if (this.currentPage === 'confirmation') {
      return html`
        <confirmation-page
          .cartItems=${this.orderItems}
          .shippingInfo=${this.shippingInfo}
          .paymentMethod=${this.paymentMethod}
          @continue-shopping=${() => {
            this.currentPage = 'cart'
          }}
        ></confirmation-page>
      `
    }

    return html`
      <cart-page
        .cartItems=${this.cartItems}
        .total=${this.total}
        @quantity-change=${this.handleQuantityChange}
        @remove-item=${this.handleRemoveItem}
        @go-to-shipping=${this.goToShipping}
      ></cart-page>
    `
  }

  render() {
    return html`
      <app-header></app-header>

      <main>${this.renderPage()}</main>

      <app-footer></app-footer>
    `
  }
}

customElements.define('my-element', MyElement)
