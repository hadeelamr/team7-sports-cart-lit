import { LitElement, html, css } from 'lit'

import { products } from './data/products.js'

import './pages/cart-page.js'
import './pages/shipping-page.js'
import './pages/payment-page.js'
import './pages/confirmation-page.js'

import './components/app-header.js'
import './components/app-footer.js'

export class MyElement extends LitElement {
  static properties = {
    cartProducts: { state: true },
    currentPage: { state: true },
    shippingInfo: { state: true },
    paymentMethod: { state: true }
  }

  static styles = css`
    :host {
      display: block;
      font-family: Arial, sans-serif;
      background: #f7f7f7;
      min-height: 100vh;
    }
  `

  constructor() {
    super()

    this.currentPage = 'cart'

    this.cartProducts = products.map(product => ({
      ...product
    }))

    this.shippingInfo = {
      deliveryMethod: 'standard',
      shippingCost: 0,
      finalTotal: 0
    }

    this.paymentMethod = 'card'
  }

  handleQuantityChange(event) {
    const { id, quantity } = event.detail

    this.cartProducts = this.cartProducts.map(product =>
      product.id === id
        ? { ...product, quantity }
        : product
    )
  }

  handleRemoveItem(event) {
    const { id } = event.detail

    this.cartProducts = this.cartProducts.filter(
      product => product.id !== id
    )
  }

  get total() {
    return this.cartProducts.reduce(
      (sum, product) =>
        sum + product.price * product.quantity,
      0
    )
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
    this.currentPage = 'confirmation'
  }

  renderPage() {
    if (this.currentPage === 'shipping') {
      return html`
        <shipping-page
          .cartProducts=${this.cartProducts}
          .total=${this.total}
          @back-to-cart=${() => {
          this.currentPage = 'cart'
        }}
          @go-to-payment=${this.handleGoToPayment}>
        </shipping-page>
      `
    }

    if (this.currentPage === 'payment') {
      return html`
        <payment-page
          .cartProducts=${this.cartProducts}
          .shippingInfo=${this.shippingInfo}
          @back-to-shipping=${() => {
          this.currentPage = 'shipping'
        }}
          @place-order=${this.handlePlaceOrder}>
        </payment-page>
      `
    }

    if (this.currentPage === 'confirmation') {
      return html`
        <confirmation-page
          .cartProducts=${this.cartProducts}
          .shippingInfo=${this.shippingInfo}
          .paymentMethod=${this.paymentMethod}
          @continue-shopping=${() => {
          this.currentPage = 'cart'
        }}>
        </confirmation-page>
      `
    }

    return html`
      <cart-page
        .cartProducts=${this.cartProducts}
        .total=${this.total}
        @quantity-change=${this.handleQuantityChange}
        @remove-item=${this.handleRemoveItem}
        @go-to-shipping=${this.goToShipping}>
      </cart-page>
    `
  }

  render() {
    return html`
      <app-header></app-header>

      ${this.renderPage()}

      <app-footer></app-footer>
    `
  }
}

customElements.define('my-element', MyElement)