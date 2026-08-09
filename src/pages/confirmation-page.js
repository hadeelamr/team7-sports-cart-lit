import { LitElement, html, css } from 'lit'
import '../components/checkout-steps.js'

export class ConfirmationPage extends LitElement {
  static properties = {
    cartProducts: { type: Array },
    shippingInfo: { type: Object },
    paymentMethod: { type: String },
    showOrderDetails: { state: true }
  }

  static styles = css`
    :host {
      display: block;
      font-family: Arial, sans-serif;
    }

    .confirmation-page {
      max-width: 1000px;
      margin: 0 auto;
    }

    .confirmation-card {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border: 1px solid #e2e2e2;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }

    .success {
      background: #efffb3;
      padding: 40px;
    }

    .check {
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #baff00;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      font-weight: bold;
      margin-bottom: 22px;
    }

    h1 {
      margin: 0 0 10px;
      text-transform: uppercase;
      font-size: 34px;
    }

    .message {
      color: #555;
      margin-bottom: 28px;
    }

    .label {
      font-size: 11px;
      color: #777;
      text-transform: uppercase;
      margin-top: 18px;
    }

    .value {
      font-weight: bold;
      margin-top: 4px;
    }

    .actions {
      display: flex;
      gap: 12px;
      margin-top: 35px;
    }

    button {
      padding: 13px 18px;
      border: 1px solid #111;
      cursor: pointer;
      font-weight: bold;
      text-transform: uppercase;
    }

    .primary {
      background: #111;
      color: white;
    }

    .secondary {
      background: transparent;
      color: #111;
    }

    .order-details {
      margin-top: 24px;
      padding-top: 18px;
      border-top: 1px solid rgba(0, 0, 0, 0.2);
    }

    .order-details h3 {
      margin-top: 0;
      text-transform: uppercase;
    }

    .order-details p {
      margin: 8px 0;
      font-size: 13px;
    }

    .summary {
      padding: 32px;
    }

    .summary h2 {
      margin-top: 0;
      text-transform: uppercase;
    }

    .summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
  font-size: 13px;
}

    .details {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid #eee;
    }

    .detail-title {
      font-size: 11px;
      color: #777;
      text-transform: uppercase;
      margin-bottom: 7px;
    }

    .total {
      display: flex;
      justify-content: space-between;
      margin-top: 25px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      font-size: 24px;
      font-weight: bold;
      text-transform: uppercase;
    }
.summary-product {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.summary-image {
  width: 52px;
  height: 52px;
  object-fit: contain;
  background: #f3f3f3;
  border: 1px solid #eee;
  flex-shrink: 0;
}

.summary-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.summary-name {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
}

.summary-qty {
  font-size: 10px;
  color: #777;
}
    @media (max-width: 700px) {
      .confirmation-card {
        grid-template-columns: 1fr;
      }

      .details {
        grid-template-columns: 1fr;
      }

      .actions {
        flex-direction: column;
      }
    }
  `

  constructor() {
    super()

    this.cartProducts = []

    this.shippingInfo = {
      deliveryMethod: 'standard',
      shippingCost: 0,
      finalTotal: 0
    }

    this.paymentMethod = 'card'
    this.showOrderDetails = false
  }

  continueShopping() {
    this.dispatchEvent(
      new CustomEvent('continue-shopping', {
        bubbles: true,
        composed: true
      })
    )
  }

  toggleOrderDetails() {
    this.showOrderDetails = !this.showOrderDetails
  }

  getPaymentLabel() {
    if (this.paymentMethod === 'paypal') {
      return 'PayPal'
    }

    if (this.paymentMethod === 'cash') {
      return 'Cash on Delivery'
    }

    return 'Credit Card'
  }

  render() {
    return html`
      <div class="confirmation-page">

        <checkout-steps
          .currentStep=${'confirmation'}>
        </checkout-steps>

        <div class="confirmation-card">

          <section class="success">
            <div class="check">✓</div>

            <h1>Order Confirmed</h1>

            <p class="message">
              Your gear is officially on the way.
            </p>

            <div class="label">
              Order Number
            </div>

            <div class="value">
              P7-20458
            </div>

            <div class="label">
              Estimated Delivery
            </div>

            <div class="value">
              3–5 Business Days
            </div>

            <div class="actions">
              <button
                class="primary"
                @click=${this.continueShopping}>
                Continue Shopping
              </button>

              <button
                class="secondary"
                @click=${this.toggleOrderDetails}>
                ${this.showOrderDetails
        ? 'Hide Order'
        : 'View Order'}
              </button>
            </div>

            ${this.showOrderDetails ? html`
              <div class="order-details">
                <h3>Order Details</h3>

                ${this.cartProducts.map(product => html`
                  <p>
                    ${product.name}
                    × ${product.quantity}
                    —
                    $${(
            product.price * product.quantity
          ).toFixed(2)}
                  </p>
                `)}

                <p>
                  <strong>Delivery:</strong>
                  ${this.shippingInfo.deliveryMethod === 'express'
          ? 'Express Delivery'
          : 'Standard Delivery'}
                </p>

                <p>
                  <strong>Payment:</strong>
                  ${this.getPaymentLabel()}
                </p>

                <p>
                  <strong>Total:</strong>
                  $${this.shippingInfo.finalTotal.toFixed(2)}
                </p>
              </div>
            ` : ''}
          </section>

          <section class="summary">
            <h2>Items (${this.cartProducts.length})</h2>

            ${this.cartProducts.map(product => html`
  <div class="summary-item">

    <div class="summary-product">
      <img
        class="summary-image"
        src=${product.image}
        alt=${product.name}
      />

      <div class="summary-info">
        <span class="summary-name">
          ${product.name}
        </span>

        <span class="summary-qty">
          Qty: ${product.quantity}
        </span>
      </div>
    </div>

    <strong>
      $${(
              product.price * product.quantity
            ).toFixed(2)}
    </strong>

  </div>
`)}

            <div class="details">

              <div>
                <div class="detail-title">
                  Delivery Method
                </div>

                <strong>
                  ${this.shippingInfo.deliveryMethod === 'express'
        ? 'Express Delivery'
        : 'Standard Delivery'}
                </strong>
              </div>

              <div>
                <div class="detail-title">
                  Payment Method
                </div>

                <strong>
                  ${this.getPaymentLabel()}
                </strong>
              </div>

            </div>

            <div class="total">
              <span>Total</span>

              <span>
                $${this.shippingInfo.finalTotal.toFixed(2)}
              </span>
            </div>
          </section>

        </div>
      </div>
    `
  }
}

customElements.define(
  'confirmation-page',
  ConfirmationPage
)