import { LitElement, html, css } from 'lit'
import '../components/checkout-steps.js'

export class ShippingPage extends LitElement {
    static properties = {
        cartProducts: { type: Array },
        total: { type: Number },
        deliveryMethod: { state: true }
    }

    static styles = css`
    :host {
      display: block;
      font-family: Arial, sans-serif;
    }

    .shipping-page {
      max-width: 1000px;
      margin: 0 auto;
    }


    h1 {
      margin-bottom: 5px;
      text-transform: uppercase;
    }

    .subtitle {
      color: #666;
      margin-top: 0;
      margin-bottom: 30px;
    }

    .content {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 30px;
    }

    .form-card,
    .summary {
      border: 1px solid #e2e2e2;
      padding: 24px;
      border-radius: 8px;
      background: white;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .full-width {
      grid-column: 1 / -1;
    }

    label {
      font-size: 12px;
      font-weight: bold;
    }

    input,
    select {
      padding: 12px;
      border: 1px solid #d5d5d5;
      font: inherit;
    }

    h2 {
      font-size: 18px;
      text-transform: uppercase;
      margin-top: 0;
    }

    .delivery-title {
      margin-top: 28px;
    }

    .delivery-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-top: 15px;
    }

    .delivery {
      border: 1px solid #ddd;
      padding: 18px;
      cursor: pointer;
      transition: 0.2s ease;
    }

    .delivery.selected {
      border: 2px solid #baff00;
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

    .summary-total {
      display: flex;
      justify-content: space-between;
      margin-top: 20px;
      font-size: 20px;
      font-weight: bold;
    }

    .continue-button {
      width: 100%;
      border: none;
      background: #baff00;
      color: #111;
      padding: 14px;
      margin-top: 22px;
      font-weight: bold;
      cursor: pointer;
      text-transform: uppercase;
    }

    .back {
      display: block;
      text-align: center;
      margin-top: 14px;
      font-size: 12px;
      cursor: pointer;
      text-decoration: underline;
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
      .content,
      .form-grid,
      .delivery-options {
        grid-template-columns: 1fr;
      }

      .full-width {
        grid-column: auto;
      }

    }
  `

    constructor() {
        super()
        this.cartProducts = []
        this.total = 0
        this.deliveryMethod = 'standard'
    }

    selectDelivery(method) {
        this.deliveryMethod = method
    }

    get shippingCost() {
        return this.deliveryMethod === 'express' ? 15 : 0
    }

    get finalTotal() {
        return this.total + this.shippingCost
    }

    goToPayment() {
        this.dispatchEvent(
            new CustomEvent('go-to-payment', {
                detail: {
                    deliveryMethod: this.deliveryMethod,
                    shippingCost: this.shippingCost,
                    finalTotal: this.finalTotal
                },
                bubbles: true,
                composed: true
            })
        )
    }

    goBack() {
        this.dispatchEvent(
            new CustomEvent('back-to-cart', {
                bubbles: true,
                composed: true
            })
        )
    }

    render() {
        return html`
      <div class="shipping-page">

<checkout-steps .currentStep=${'shipping'}></checkout-steps>
        <h1>Shipping Details</h1>

        <p class="subtitle">
          Enter your delivery information to continue.
        </p>

        <div class="content">

          <div>
            <div class="form-card">
              <div class="form-grid">

                <div class="field">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                  >
                </div>

                <div class="field">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                  >
                </div>

                <div class="field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                  >
                </div>

                <div class="field">
                  <label>Country</label>
                  <select>
                    <option>Palestine</option>
                    <option>Jordan</option>
                  </select>
                </div>

                <div class="field">
                  <label>City</label>
                  <input
                    type="text"
                    placeholder="City"
                  >
                </div>

                <div class="field">
                  <label>Postal Code</label>
                  <input
                    type="text"
                    placeholder="Postal Code"
                  >
                </div>

                <div class="field full-width">
                  <label>Street Address</label>
                  <input
                    type="text"
                    placeholder="Enter your street address"
                  >
                </div>

              </div>
            </div>

            <h2 class="delivery-title">
              Select Delivery Method
            </h2>

            <div class="delivery-options">

              <div
                class="delivery ${this.deliveryMethod === 'standard'
                ? 'selected'
                : ''
            }"
                @click=${() => this.selectDelivery('standard')}
              >
                <strong>
                  ${this.deliveryMethod === 'standard'
                ? '◉'
                : '○'}
                  Standard Delivery
                </strong>

                <br>

                3–5 Days, Free
              </div>

              <div
                class="delivery ${this.deliveryMethod === 'express'
                ? 'selected'
                : ''
            }"
                @click=${() => this.selectDelivery('express')}
              >
                <strong>
                  ${this.deliveryMethod === 'express'
                ? '◉'
                : '○'}
                  Express Delivery
                </strong>

                <br>

                1–2 Days, $15.00
              </div>

            </div>
          </div>

          <div class="summary">

            <h2>Order Summary</h2>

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

            <div class="summary-item">
              <span>Shipping</span>

              <strong>
                ${this.shippingCost === 0
                ? 'Free'
                : `$${this.shippingCost.toFixed(2)}`}
              </strong>
            </div>

            <div class="summary-total">
              <span>Total</span>

              <span>
                $${this.finalTotal.toFixed(2)}
              </span>
            </div>

            <button
              class="continue-button"
              @click=${this.goToPayment}
            >
              Continue to Payment →
            </button>

            <span
              class="back"
              @click=${this.goBack}
            >
              ← Back to Cart
            </span>

          </div>

        </div>
      </div>
    `
    }
}

customElements.define('shipping-page', ShippingPage)