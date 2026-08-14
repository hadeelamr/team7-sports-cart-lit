import { LitElement, html, css } from 'lit'

import '../components/checkout-steps.js'

import '@material/web/button/filled-button.js'
import '@material/web/button/outlined-button.js'
import '@material/web/icon/icon.js'

import { pageStyles, summaryStyles } from '../styles/shared-styles.js'

const PAYMENT_LABELS = {
  card: 'Credit Card',
  paypal: 'PayPal',
  cash: 'Cash on Delivery',
}

export class ConfirmationPage extends LitElement {
  static properties = {
    cartItems: { type: Array },
    shippingInfo: { type: Object },
    paymentMethod: { type: String },
    showOrderDetails: { state: true },
  }

  static styles = [
    pageStyles,
    summaryStyles,
    css`
      .confirmation-card {
        display: grid;
        grid-template-columns: 1fr 1fr;
        border: var(--p7-border);
        border-radius: var(--p7-radius-md);
        background: var(--p7-color-surface);
        overflow: hidden;
      }

      .success {
        background: var(--p7-color-primary-soft);
        padding: var(--p7-space-5);
      }

      .check {
        width: 44px;
        height: 44px;
        border-radius: var(--p7-radius-full);
        background: var(--p7-color-primary);
        color: var(--p7-color-on-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: var(--p7-space-3);
      }

      h1 {
        font-size: var(--p7-font-size-3xl);
      }

      .message {
        margin: 0 0 var(--p7-space-3);
        font-size: var(--p7-font-size-sm);
        color: var(--p7-color-text-secondary);
      }

      .label {
        margin: var(--p7-space-2) 0 2px;
        font-size: var(--p7-font-size-2xs);
        font-weight: var(--p7-font-weight-semibold);
        letter-spacing: var(--p7-tracking-wide);
        text-transform: uppercase;
        color: var(--p7-color-text-secondary);
      }

      .value {
        margin: 0;
        font-size: var(--p7-font-size-md);
        font-weight: var(--p7-font-weight-bold);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--p7-space-1);
        margin-top: var(--p7-space-4);
      }

      md-filled-button {
        --md-filled-button-container-color: var(--p7-color-inverse-surface);
        --md-filled-button-label-text-color: var(--p7-color-on-inverse);
      }

      .order-details {
        margin-top: var(--p7-space-3);
        padding-top: var(--p7-space-2);
        border-top: 1px solid var(--p7-color-scrim);
      }

      .order-details h3 {
        margin: 0 0 var(--p7-space-1);
        font-family: var(--p7-font-display);
        font-weight: var(--p7-font-weight-regular);
        font-size: var(--p7-font-size-md);
        letter-spacing: var(--p7-tracking-tight);
        text-transform: uppercase;
      }

      .order-details p {
        margin: 4px 0;
        font-size: var(--p7-font-size-xs);
      }

      .summary {
        padding: var(--p7-space-4);
      }

      .details {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--p7-space-3);
        margin-top: var(--p7-space-3);
        padding-top: var(--p7-space-2);
        border-top: var(--p7-border);
      }

      .detail-title {
        margin: 0 0 4px;
        font-size: var(--p7-font-size-2xs);
        font-weight: var(--p7-font-weight-semibold);
        letter-spacing: var(--p7-tracking-wide);
        text-transform: uppercase;
        color: var(--p7-color-text-secondary);
      }

      .summary-total {
        padding-top: var(--p7-space-2);
        border-top: var(--p7-border);
      }

      @media (max-width: 900px) {
        .confirmation-card,
        .details {
          grid-template-columns: 1fr;
        }

        h1 {
          font-size: var(--p7-font-size-2xl);
        }
      }
    `,
  ]

  constructor() {
    super()

    this.cartItems = []
    this.shippingInfo = { deliveryMethod: 'standard', shippingCost: 0, finalTotal: 0 }
    this.paymentMethod = 'card'
    this.showOrderDetails = false
  }

  get deliveryLabel() {
    return this.shippingInfo.deliveryMethod === 'express'
      ? 'Express Delivery'
      : 'Standard Delivery'
  }

  get estimatedDelivery() {
    return this.shippingInfo.deliveryMethod === 'express'
      ? '1–2 Business Days'
      : '3–5 Business Days'
  }

  get paymentLabel() {
    return PAYMENT_LABELS[this.paymentMethod] ?? PAYMENT_LABELS.card
  }

  continueShopping() {
    this.dispatchEvent(new CustomEvent('continue-shopping', { bubbles: true, composed: true }))
  }

  toggleOrderDetails() {
    this.showOrderDetails = !this.showOrderDetails
  }

  render() {
    return html`
      <div class="page">
        <checkout-steps currentStep="confirmation"></checkout-steps>

        <div class="confirmation-card">
          <section class="success">
            <div class="check"><md-icon>check</md-icon></div>

            <h1>Order Confirmed</h1>
            <p class="message">Your gear is officially on the way.</p>

            <p class="label">Order Number</p>
            <p class="value">P7-20458</p>

            <p class="label">Estimated Delivery</p>
            <p class="value">${this.estimatedDelivery}</p>

            <div class="actions">
              <md-filled-button @click=${this.continueShopping}>
                Continue Shopping
              </md-filled-button>

              <md-outlined-button @click=${this.toggleOrderDetails}>
                ${this.showOrderDetails ? 'Hide Order' : 'View Order'}
              </md-outlined-button>
            </div>

            ${this.showOrderDetails
              ? html`
                  <div class="order-details">
                    <h3>Order Details</h3>

                    ${this.cartItems.map(
                      item => html`
                        <p>
                          ${item.name} × ${item.qty} — $${(item.price * item.qty).toFixed(2)}
                        </p>
                      `
                    )}

                    <p><strong>Delivery:</strong> ${this.deliveryLabel}</p>
                    <p><strong>Payment:</strong> ${this.paymentLabel}</p>
                    <p><strong>Total:</strong> $${this.shippingInfo.finalTotal.toFixed(2)}</p>
                  </div>
                `
              : ''}
          </section>

          <section class="summary">
            <h2>Items (${this.cartItems.length})</h2>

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

            <div class="details">
              <div>
                <p class="detail-title">Delivery Method</p>
                <strong>${this.deliveryLabel}</strong>
              </div>

              <div>
                <p class="detail-title">Payment Method</p>
                <strong>${this.paymentLabel}</strong>
              </div>
            </div>

            <div class="summary-total">
              <span>Total</span>
              <span>$${this.shippingInfo.finalTotal.toFixed(2)}</span>
            </div>
          </section>
        </div>
      </div>
    `
  }
}

customElements.define('confirmation-page', ConfirmationPage)
