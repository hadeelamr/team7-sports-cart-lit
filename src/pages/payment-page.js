import { LitElement, html, css } from 'lit'
import '../components/checkout-steps.js'

export class PaymentPage extends LitElement {
    static properties = {
        cartProducts: { type: Array },
        shippingInfo: { type: Object },
        paymentMethod: { state: true }
    }

    static styles = css`
    :host {
      display: block;
      font-family: Arial, sans-serif;
    }

    .payment-page {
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

    .payment-card,
    .summary {
      border: 1px solid #e2e2e2;
      padding: 24px;
      border-radius: 8px;
      background: white;
    }

    h2 {
      font-size: 18px;
      text-transform: uppercase;
      margin-top: 0;
    }

    .methods {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 20px;
    }

    .method {
      border: 1px solid #ddd;
      padding: 16px 10px;
      text-align: center;
      cursor: pointer;
      font-weight: bold;
    }

    .method.selected {
      border: 2px solid #baff00;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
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

    input {
      padding: 12px;
      border: 1px solid #d5d5d5;
      font: inherit;
    }

    .demo-note {
      margin-top: 18px;
      background: #f3f3f3;
      padding: 12px;
      font-size: 12px;
      color: #666;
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

    .place-order {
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
      .methods,
      .form-grid {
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
        this.shippingInfo = {
            deliveryMethod: 'standard',
            shippingCost: 0,
            finalTotal: 0
        }
        this.paymentMethod = 'card'
    }

    selectPayment(method) {
        this.paymentMethod = method
    }

    goBack() {
        this.dispatchEvent(
            new CustomEvent('back-to-shipping', {
                bubbles: true,
                composed: true
            })
        )
    }

    placeOrder() {
        this.dispatchEvent(
            new CustomEvent('place-order', {
                detail: {
                    paymentMethod: this.paymentMethod
                },
                bubbles: true,
                composed: true
            })
        )
    }

    renderPaymentFields() {
        if (this.paymentMethod === 'paypal') {
            return html`
        <div class="demo-note">
          PayPal selected. This is a demo payment only.
        </div>
      `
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
        <div class="field full-width">
          <label>Cardholder Name</label>
          <input
            type="text"
            placeholder="Cardholder name"
          >
        </div>

        <div class="field full-width">
          <label>Card Number</label>
          <input
            type="text"
            placeholder="Card number"
          >
        </div>

        <div class="field">
          <label>Expiry Date</label>
          <input
            type="text"
            placeholder="MM/YY"
          >
        </div>

        <div class="field">
          <label>CVV</label>
          <input
            type="text"
            placeholder="CVV"
          >
        </div>
      </div>

      <div class="demo-note">
        This is a demo payment. No real transaction will be processed.
      </div>
    `
    }

    render() {
        return html`
      <div class="payment-page">

<checkout-steps .currentStep=${'payment'}></checkout-steps>
        <h1>Secure Payment</h1>

        <p class="subtitle">
          Choose your payment method and place your order.
        </p>

        <div class="content">

          <div class="payment-card">
            <h2>Payment Method</h2>

            <div class="methods">
              <div
                class="method ${this.paymentMethod === 'card'
                ? 'selected'
                : ''}"
                @click=${() => this.selectPayment('card')}
              >
                Credit Card
              </div>

              <div
                class="method ${this.paymentMethod === 'paypal'
                ? 'selected'
                : ''}"
                @click=${() => this.selectPayment('paypal')}
              >
                PayPal
              </div>

              <div
                class="method ${this.paymentMethod === 'cash'
                ? 'selected'
                : ''}"
                @click=${() => this.selectPayment('cash')}
              >
                Cash on Delivery
              </div>
            </div>

            ${this.renderPaymentFields()}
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
                ${this.shippingInfo.shippingCost === 0
                ? 'Free'
                : `$${this.shippingInfo.shippingCost.toFixed(2)}`}
              </strong>
            </div>

            <div class="summary-total">
              <span>Total</span>
              <span>
                $${this.shippingInfo.finalTotal.toFixed(2)}
              </span>
            </div>

            <button
              class="place-order"
              @click=${this.placeOrder}
            >
              Place Order →
            </button>

            <span
              class="back"
              @click=${this.goBack}
            >
              ← Back to Shipping
            </span>
          </div>

        </div>
      </div>
    `
    }
}

customElements.define('payment-page', PaymentPage)