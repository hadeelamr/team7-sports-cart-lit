import { LitElement, html, css } from 'lit'

import '../components/checkout-steps.js'

import '@material/web/button/filled-button.js'
import '@material/web/button/text-button.js'
import '@material/web/textfield/outlined-text-field.js'
import '@material/web/radio/radio.js'
import '@material/web/icon/icon.js'

import {
  actionStyles,
  formStyles,
  pageStyles,
  summaryStyles,
} from '../styles/shared-styles.js'

const PAYMENT_METHODS = [
  { id: 'card', title: 'Credit Card', icon: 'credit_card' },
  { id: 'paypal', title: 'PayPal', icon: 'account_balance_wallet' },
  { id: 'cash', title: 'Cash on Delivery', icon: 'local_shipping' },
]

export class PaymentPage extends LitElement {
  static properties = {
    cartItems: { type: Array },
    shippingInfo: { type: Object },
    paymentMethod: { state: true },
  }

  static styles = [
    pageStyles,
    summaryStyles,
    formStyles,
    actionStyles,
    css`
      .methods {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--p7-space-1);
        margin-bottom: var(--p7-space-3);
      }

      .method {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        border: var(--p7-border);
        border-radius: var(--p7-radius-sm);
        padding: var(--p7-space-2) var(--p7-space-1);
        background: var(--p7-color-surface);
        cursor: pointer;
        font: inherit;
        color: inherit;
        font-size: var(--p7-font-size-xs);
        font-weight: var(--p7-font-weight-semibold);
        letter-spacing: var(--p7-tracking-wide);
        text-transform: uppercase;
        text-align: center;
        transition: border-color var(--p7-transition-base);
      }

      .method:hover {
        border-color: var(--p7-color-text-secondary);
      }

      .method.selected {
        border: var(--p7-border-width-strong) solid var(--p7-color-primary);
      }

      @media (max-width: 700px) {
        .methods {
          grid-template-columns: 1fr;
        }

        .method {
          flex-direction: row;
          justify-content: center;
        }
      }
    `,
  ]

  constructor() {
    super()
    this.cartItems = []
    this.shippingInfo = { deliveryMethod: 'standard', shippingCost: 0, finalTotal: 0 }
    this.paymentMethod = 'card'
  }

  selectPayment(method) {
    this.paymentMethod = method
  }

  goBack() {
    this.dispatchEvent(new CustomEvent('back-to-shipping', { bubbles: true, composed: true }))
  }

  placeOrder() {
    this.dispatchEvent(
      new CustomEvent('place-order', {
        detail: { paymentMethod: this.paymentMethod },
        bubbles: true,
        composed: true,
      })
    )
  }

  renderPaymentFields() {
    if (this.paymentMethod === 'paypal') {
      return html`<div class="demo-note">PayPal selected. This is a demo payment only.</div>`
    }

    if (this.paymentMethod === 'cash') {
      return html`
        <div class="demo-note">
          Cash on Delivery selected. Payment will be collected on delivery.
        </div>
      `
    }

    return html`
      <div class="form-grid">
        <md-outlined-text-field
          class="full-width"
          label="Cardholder Name"
        ></md-outlined-text-field>

        <md-outlined-text-field
          class="full-width"
          label="Card Number"
          placeholder="4242 4242 4242 4242"
        ></md-outlined-text-field>

        <md-outlined-text-field label="Expiry Date" placeholder="MM/YY"></md-outlined-text-field>

        <md-outlined-text-field label="CVV" placeholder="123"></md-outlined-text-field>
      </div>

      <div class="demo-note">
        This is a demo payment. No real transaction will be processed.
      </div>
    `
  }

  render() {
    return html`
      <div class="page">
        <checkout-steps currentStep="payment"></checkout-steps>

        <h1>Secure Payment</h1>
        <p class="subtitle">Choose your payment method and place your order.</p>

        <div class="content">
          <div class="card">
            <h2>Payment Method</h2>

            <div class="methods">
              ${PAYMENT_METHODS.map(
                method => html`
                  <button
                    type="button"
                    class="method ${this.paymentMethod === method.id ? 'selected' : ''}"
                    @click=${() => this.selectPayment(method.id)}
                  >
                    <md-icon>${method.icon}</md-icon>
                    ${method.title}
                  </button>
                `
              )}
            </div>

            ${this.renderPaymentFields()}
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
                ${this.shippingInfo.shippingCost === 0
                  ? 'Free'
                  : `$${this.shippingInfo.shippingCost.toFixed(2)}`}
              </strong>
            </div>

            <div class="summary-total">
              <span>Total</span>
              <span>$${this.shippingInfo.finalTotal.toFixed(2)}</span>
            </div>

            <md-filled-button class="cta" @click=${this.placeOrder}>
              Place Order
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>

            <md-text-button class="back" @click=${this.goBack}>Back to Shipping</md-text-button>
          </aside>
        </div>
      </div>
    `
  }
}

customElements.define('payment-page', PaymentPage)
