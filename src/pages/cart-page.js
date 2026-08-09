import { LitElement, html, css } from 'lit'
import '../components/cart-item.js'
import '../components/checkout-steps.js'
import '@material/web/button/filled-button.js'

export class CartPage extends LitElement {
    static properties = {
        cartProducts: { type: Array },
        total: { type: Number }
    }

    static styles = css`
    :host {
      display: block;
      font-family: Arial, sans-serif;
    }

    .cart-page {
      max-width: 1100px;
      margin: 35px auto;
      padding: 0 20px;
    }

    .title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
    }

    h1 {
      margin: 0;
      font-size: 36px;
      text-transform: uppercase;
    }

    .continue-shopping {
      font-size: 12px;
      color: #555;
      cursor: pointer;
      text-decoration: none;
    }

    .layout {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 28px;
      align-items: start;
    }

    .items {
      background: white;
      padding: 0 22px;
      border: 1px solid #e5e5e5;
    }

    .summary {
      background: white;
      border: 1px solid #e5e5e5;
      padding: 24px;
    }

    .summary h2 {
      margin-top: 0;
      padding-bottom: 15px;
      border-bottom: 1px solid #eee;
      text-transform: uppercase;
      font-size: 20px;
    }

    .summary-row {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      padding: 10px 0;
      font-size: 13px;
    }

    .discount-title {
      margin-top: 18px;
      margin-bottom: 8px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .discount {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
    }

    .discount input {
      padding: 10px;
      border: 1px solid #ddd;
      min-width: 0;
    }

    .apply {
      border: none;
      background: transparent;
      cursor: pointer;
      font-weight: bold;
      text-transform: uppercase;
    }

    .divider {
      border-top: 1px solid #eee;
      margin: 20px 0;
    }

    .total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 23px;
      font-weight: 900;
      text-transform: uppercase;
    }

    md-filled-button {
      width: 100%;
      margin-top: 22px;

      --md-filled-button-container-color: #baff00;
      --md-filled-button-label-text-color: #111;
      --md-filled-button-container-shape: 0px;
    }

    .secure {
      margin-top: 12px;
      text-align: center;
      color: #777;
      font-size: 10px;
    }

    .empty {
      padding: 50px 20px;
      text-align: center;
    }

    @media (max-width: 750px) {
      .layout {
        grid-template-columns: 1fr;
      }

      .title-row {
        align-items: flex-start;
        gap: 15px;
      }

      h1 {
        font-size: 28px;
      }

      .items {
        padding: 0 15px;
      }
    }
  `

    constructor() {
        super()
        this.cartProducts = []
        this.total = 0
    }

    goToShipping() {
        this.dispatchEvent(
            new CustomEvent('go-to-shipping', {
                bubbles: true,
                composed: true
            })
        )
    }

    handleQuantityChange(event) {
        this.dispatchEvent(
            new CustomEvent('quantity-change', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        )
    }

    handleRemoveItem(event) {
        this.dispatchEvent(
            new CustomEvent('remove-item', {
                detail: event.detail,
                bubbles: true,
                composed: true
            })
        )
    }

    render() {
        return html`
      <main class="cart-page">

        <checkout-steps
          .currentStep=${'cart'}>
        </checkout-steps>

        <div class="title-row">
          <h1>Your Cart</h1>

          <span class="continue-shopping">
            ← Continue Shopping
          </span>
        </div>

        <div class="layout">

          <section class="items">
            ${this.cartProducts.length === 0
                ? html`
                  <div class="empty">
                    <h2>Your cart is empty</h2>
                    <p>Add products to continue shopping.</p>
                  </div>
                `
                : this.cartProducts.map(product => html`
                  <cart-item
                    .productId=${product.id}
                    name=${product.name}
                    price=${product.price}
                    quantity=${product.quantity}
                    size=${product.size}
                    color=${product.color}
                    image=${product.image}
                    @quantity-change=${this.handleQuantityChange}
                    @remove-item=${this.handleRemoveItem}>
                  </cart-item>
                `)}
          </section>

          <aside class="summary">
            <h2>Order Summary</h2>

            <div class="summary-row">
              <span>
                Subtotal
                (${this.cartProducts.reduce(
                    (count, product) =>
                        count + product.quantity,
                    0
                )} items)
              </span>

              <strong>
                $${this.total.toFixed(2)}
              </strong>
            </div>

            <div class="summary-row">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>

            <div class="discount-title">
              Discount Code
            </div>

            <div class="discount">
              <input
                type="text"
                placeholder="Discount code"
              >

              <button class="apply">
                Apply
              </button>
            </div>

            <div class="divider"></div>

            <div class="total">
              <span>Total</span>
              <span>$${this.total.toFixed(2)}</span>
            </div>

            <md-filled-button
              ?disabled=${this.cartProducts.length === 0}
              @click=${this.goToShipping}>
              Checkout →
            </md-filled-button>

            <div class="secure">
              Secure checkout powered by PULSE7.
              No real payment is processed.
            </div>
          </aside>

        </div>
      </main>
    `
    }
}

customElements.define('cart-page', CartPage)