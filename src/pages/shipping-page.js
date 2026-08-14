import { LitElement, html, css } from 'lit'

import '../components/checkout-steps.js'

import '@material/web/button/filled-button.js'
import '@material/web/button/text-button.js'
import '@material/web/textfield/outlined-text-field.js'
import '@material/web/select/outlined-select.js'
import '@material/web/select/select-option.js'
import '@material/web/radio/radio.js'
import '@material/web/icon/icon.js'

import {
  actionStyles,
  formStyles,
  pageStyles,
  summaryStyles,
} from '../styles/shared-styles.js'

const DELIVERY_OPTIONS = [
  { id: 'standard', title: 'Standard Delivery', hint: '3–5 days · Free', cost: 0 },
  { id: 'express', title: 'Express Delivery', hint: '1–2 days · $15.00', cost: 15 },
]

export class ShippingPage extends LitElement {
  static properties = {
    cartItems: { type: Array },
    total: { type: Number },
    deliveryMethod: { state: true },
  }

  static styles = [
    pageStyles,
    summaryStyles,
    formStyles,
    actionStyles,
    css`
      .delivery-title {
        margin-top: var(--p7-space-3);
      }
    `,
  ]

  constructor() {
    super()
    this.cartItems = []
    this.total = 0
    this.deliveryMethod = 'standard'
  }

  get shippingCost() {
    return DELIVERY_OPTIONS.find(option => option.id === this.deliveryMethod)?.cost ?? 0
  }

  get finalTotal() {
    return this.total + this.shippingCost
  }

  selectDelivery(method) {
    this.deliveryMethod = method
  }

  goToPayment() {
    this.dispatchEvent(
      new CustomEvent('go-to-payment', {
        detail: {
          deliveryMethod: this.deliveryMethod,
          shippingCost: this.shippingCost,
          finalTotal: this.finalTotal,
        },
        bubbles: true,
        composed: true,
      })
    )
  }

  goBack() {
    this.dispatchEvent(new CustomEvent('back-to-cart', { bubbles: true, composed: true }))
  }

  render() {
    return html`
      <div class="page">
        <checkout-steps currentStep="shipping"></checkout-steps>

        <h1>Shipping Details</h1>
        <p class="subtitle">Enter your delivery information to continue.</p>

        <div class="content">
          <div>
            <div class="card">
              <div class="form-grid">
                <md-outlined-text-field
                  class="full-width"
                  label="Full Name"
                  autocomplete="name"
                ></md-outlined-text-field>

                <md-outlined-text-field
                  label="Email"
                  type="email"
                  autocomplete="email"
                ></md-outlined-text-field>

                <md-outlined-text-field
                  label="Phone Number"
                  type="tel"
                  autocomplete="tel"
                ></md-outlined-text-field>

                <md-outlined-select label="Country" value="Palestine">
                  <md-select-option value="Palestine">
                    <div slot="headline">Palestine</div>
                  </md-select-option>

                  <md-select-option value="Jordan">
                    <div slot="headline">Jordan</div>
                  </md-select-option>
                </md-outlined-select>

                <md-outlined-text-field label="City"></md-outlined-text-field>

                <md-outlined-text-field label="Postal Code"></md-outlined-text-field>

                <md-outlined-text-field
                  class="full-width"
                  label="Street Address"
                  autocomplete="street-address"
                ></md-outlined-text-field>
              </div>
            </div>

            <h2 class="delivery-title">Select Delivery Method</h2>

            <div class="option-grid">
              ${DELIVERY_OPTIONS.map(
                option => html`
                  <button
                    type="button"
                    class="option ${this.deliveryMethod === option.id ? 'selected' : ''}"
                    @click=${() => this.selectDelivery(option.id)}
                  >
                    <md-radio
                      name="delivery"
                      value=${option.id}
                      ?checked=${this.deliveryMethod === option.id}
                      tabindex="-1"
                    ></md-radio>

                    <span>
                      <span class="option-title">${option.title}</span>
                      <span class="option-hint">${option.hint}</span>
                    </span>
                  </button>
                `
              )}
            </div>
          </div>

          <aside class="card">
            <h2>Order Summary</h2>

            ${this.cartItems.map(
              item => html`
                <div class="summary-item">
                  <div class="summary-product">
                    <img class="summary-image" src=${item.image} alt=${item.name} />

                    <div class="summary-info">
                      <span class="summary-name">${item.name}</span>
                      <span class="summary-qty">Qty: ${item.qty}</span>
                    </div>
                  </div>

                  <strong>$${(item.price * item.qty).toFixed(2)}</strong>
                </div>
              `
            )}

            <div class="summary-item">
              <span>Shipping</span>

              <strong>
                ${this.shippingCost === 0 ? 'Free' : `$${this.shippingCost.toFixed(2)}`}
              </strong>
            </div>

            <div class="summary-total">
              <span>Total</span>
              <span>$${this.finalTotal.toFixed(2)}</span>
            </div>

            <md-filled-button class="cta" @click=${this.goToPayment}>
              Continue to Payment
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>

            <md-text-button class="back" @click=${this.goBack}>Back to Cart</md-text-button>
          </aside>
        </div>
      </div>
    `
  }
}

customElements.define('shipping-page', ShippingPage)
