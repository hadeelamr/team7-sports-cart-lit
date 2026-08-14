import { LitElement, html, css } from 'lit'

import '@material/web/icon/icon.js'
import '@material/web/iconbutton/icon-button.js'
import '@material/web/button/text-button.js'

/**
 * One cart line. Purely presentational: it reports intent through the local
 * `quantity-change` / `remove-item` events and lets the shell translate them
 * into the shared `cart:*` bus events.
 */
export class CartItem extends LitElement {
  static properties = {
    productId: { type: String },
    name: { type: String },
    price: { type: Number },
    qty: { type: Number },
    size: { type: String },
    color: { type: String },
    image: { type: String },
  }

  static styles = css`
    :host {
      display: block;
      font-family: var(--p7-font-body);
    }

    .item {
      display: grid;
      grid-template-columns: 110px 1fr auto;
      gap: var(--p7-space-2);
      align-items: center;
      padding: var(--p7-space-2) 0;
      border-bottom: var(--p7-border);
    }

    .product-image {
      width: 110px;
      height: 90px;
      object-fit: contain;
      background: var(--p7-color-neutral-fill);
      border-radius: var(--p7-radius-sm);
    }

    .name {
      margin: 0 0 4px;
      font-family: var(--p7-font-display);
      font-weight: var(--p7-font-weight-regular);
      font-size: var(--p7-font-size-lg);
      letter-spacing: var(--p7-tracking-tight);
      text-transform: uppercase;
      color: var(--p7-color-text-primary);
    }

    .meta {
      margin: 0 0 var(--p7-space-2);
      font-size: var(--p7-font-size-xs);
      letter-spacing: var(--p7-tracking-wide);
      text-transform: uppercase;
      color: var(--p7-color-text-secondary);
    }

    .quantity {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border: var(--p7-border);
      border-radius: var(--p7-radius-sm);
      padding: 2px;
    }

    .quantity md-icon-button {
      --md-icon-button-icon-size: 18px;
      --md-icon-button-state-layer-width: 32px;
      --md-icon-button-state-layer-height: 32px;
      --md-icon-button-hover-state-layer-color: var(--p7-color-primary);
      --md-icon-button-hover-state-layer-opacity: 0.6;
      color: var(--p7-color-text-primary);
    }

    .quantity-value {
      min-width: 24px;
      text-align: center;
      font-size: var(--p7-font-size-sm);
      font-weight: var(--p7-font-weight-semibold);
    }

    .price-area {
      align-self: stretch;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-end;
      gap: var(--p7-space-1);
    }

    .price {
      font-size: var(--p7-font-size-md);
      font-weight: var(--p7-font-weight-bold);
    }

    md-text-button.remove {
      --md-text-button-label-text-color: var(--p7-color-text-secondary);
      --md-text-button-label-text-size: var(--p7-font-size-xs);
      --md-text-button-hover-label-text-color: var(--p7-color-error);
      --md-text-button-hover-state-layer-color: var(--p7-color-error);
    }

    @media (max-width: 650px) {
      .item {
        grid-template-columns: 82px 1fr;
      }

      .product-image {
        width: 82px;
        height: 82px;
      }

      .price-area {
        grid-column: 2;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }

      .name {
        font-size: var(--p7-font-size-md);
      }
    }
  `

  constructor() {
    super()
    this.productId = ''
    this.name = ''
    this.price = 0
    this.qty = 1
    this.size = ''
    this.color = ''
    this.image = ''
  }

  #emit(name, detail) {
    this.dispatchEvent(
      new CustomEvent(name, {
        detail: { productId: this.productId, size: this.size, color: this.color, ...detail },
        bubbles: true,
        composed: true,
      })
    )
  }

  increaseQuantity() {
    this.#emit('quantity-change', { qty: this.qty + 1 })
  }

  decreaseQuantity() {
    if (this.qty > 1) {
      this.#emit('quantity-change', { qty: this.qty - 1 })
    }
  }

  removeItem() {
    this.#emit('remove-item', {})
  }

  render() {
    return html`
      <div class="item" part="item">
        <img class="product-image" src=${this.image} alt=${this.name} />

        <div>
          <h3 class="name">${this.name}</h3>

          <p class="meta">
            ${this.size ? html`Size: ${this.size}` : ''}
            ${this.size && this.color ? html`&nbsp;&nbsp;·&nbsp;&nbsp;` : ''}
            ${this.color ? html`Color: ${this.color}` : ''}
          </p>

          <div class="quantity">
            <md-icon-button
              aria-label="Decrease quantity"
              ?disabled=${this.qty <= 1}
              @click=${this.decreaseQuantity}
            >
              <md-icon>remove</md-icon>
            </md-icon-button>

            <span class="quantity-value">${this.qty}</span>

            <md-icon-button aria-label="Increase quantity" @click=${this.increaseQuantity}>
              <md-icon>add</md-icon>
            </md-icon-button>
          </div>
        </div>

        <div class="price-area">
          <span class="price">$${(this.price * this.qty).toFixed(2)}</span>

          <md-text-button class="remove" @click=${this.removeItem}>Remove</md-text-button>
        </div>
      </div>
    `
  }
}

customElements.define('cart-item', CartItem)
