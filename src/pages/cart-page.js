import { LitElement, html, css } from 'lit'

import '../components/cart-item.js'
import '../components/checkout-steps.js'

import '@material/web/button/filled-button.js'
import '@material/web/button/text-button.js'
import '@material/web/textfield/outlined-text-field.js'
import '@material/web/icon/icon.js'

import { actionStyles, pageStyles, summaryStyles } from '../styles/shared-styles.js'

export class CartPage extends LitElement {
  static properties = {
    cartItems: { type: Array },
    total: { type: Number },
  }

  static styles = [
    pageStyles,
    summaryStyles,
    actionStyles,
    css`
      .title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--p7-space-2);
        margin-bottom: var(--p7-space-3);
      }

      h1 {
        font-size: var(--p7-font-size-3xl);
      }

      a.continue-shopping {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: var(--p7-font-size-xs);
        font-weight: var(--p7-font-weight-semibold);
        letter-spacing: var(--p7-tracking-wide);
        text-transform: uppercase;
        text-decoration: none;
        color: var(--p7-color-text-secondary);
        white-space: nowrap;
      }

      a.continue-shopping:hover {
        color: var(--p7-color-text-primary);
      }

      a.continue-shopping md-icon {
        --md-icon-size: 18px;
      }

      .items {
        background: var(--p7-color-surface);
        border: var(--p7-border);
        border-radius: var(--p7-radius-md);
        padding: 0 var(--p7-space-3);
      }

      .items cart-item:last-of-type::part(item) {
        border-bottom: none;
      }

      .summary-row {
        display: flex;
        justify-content: space-between;
        gap: var(--p7-space-2);
        padding: var(--p7-space-1) 0;
        font-size: var(--p7-font-size-sm);
        color: var(--p7-color-text-secondary);
      }

      .summary-row strong {
        color: var(--p7-color-text-primary);
      }

      .discount-title {
        margin: var(--p7-space-2) 0 var(--p7-space-1);
        font-size: var(--p7-font-size-2xs);
        font-weight: var(--p7-font-weight-semibold);
        letter-spacing: var(--p7-tracking-wide);
        text-transform: uppercase;
      }

      .discount {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: var(--p7-space-1);
        align-items: center;
      }

      md-outlined-text-field {
        --md-outlined-text-field-container-shape: var(--p7-radius-sm);
        --md-outlined-text-field-top-space: 8px;
        --md-outlined-text-field-bottom-space: 8px;
      }

      .divider {
        border-top: var(--p7-border);
        margin: var(--p7-space-2) 0;
      }

      .empty {
        padding: var(--p7-space-6) var(--p7-space-2);
        text-align: center;
      }

      .empty p {
        color: var(--p7-color-text-secondary);
        font-size: var(--p7-font-size-sm);
      }

      @media (max-width: 900px) {
        h1 {
          font-size: var(--p7-font-size-2xl);
        }

        .items {
          padding: 0 var(--p7-space-2);
        }
      }
    `,
  ]

  constructor() {
    super()
    this.cartItems = []
    this.total = 0
  }

  get itemCount() {
    return this.cartItems.reduce((count, item) => count + item.qty, 0)
  }

  goToShipping() {
    this.dispatchEvent(new CustomEvent('go-to-shipping', { bubbles: true, composed: true }))
  }

  render() {
    return html`
      <div class="page">
        <checkout-steps currentStep="cart"></checkout-steps>

        <div class="title-row">
          <h1>Your Cart</h1>

          <a class="continue-shopping" href="/products">
            <md-icon>arrow_back</md-icon>
            Continue Shopping
          </a>
        </div>

        <div class="content">
          <section class="items">
            ${this.cartItems.length === 0
              ? html`
                  <div class="empty">
                    <h2>Your cart is empty</h2>
                    <p>Add products from the catalog to continue.</p>
                  </div>
                `
              : this.cartItems.map(
                  item => html`
                    <cart-item
                      productId=${item.productId}
                      name=${item.name}
                      price=${item.price}
                      qty=${item.qty}
                      size=${item.size ?? ''}
                      color=${item.color ?? ''}
                      image=${item.image}
                    ></cart-item>
                  `
                )}
          </section>

          <aside class="card">
            <h2>Order Summary</h2>

            <div class="summary-row">
              <span>Subtotal (${this.itemCount} items)</span>
              <strong>$${this.total.toFixed(2)}</strong>
            </div>

            <div class="summary-row">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>

            <p class="discount-title">Discount Code</p>

            <div class="discount">
              <md-outlined-text-field label="Discount code"></md-outlined-text-field>

              <md-text-button>Apply</md-text-button>
            </div>

            <div class="divider"></div>

            <div class="summary-total">
              <span>Total</span>
              <span>$${this.total.toFixed(2)}</span>
            </div>

            <md-filled-button
              class="cta"
              ?disabled=${this.cartItems.length === 0}
              @click=${this.goToShipping}
            >
              Checkout
              <md-icon slot="icon">arrow_forward</md-icon>
            </md-filled-button>

            <p class="secure">
              Secure checkout powered by PULSE7. No real payment is processed.
            </p>
          </aside>
        </div>
      </div>
    `
  }
}

customElements.define('cart-page', CartPage)
