import { LitElement, html, css } from 'lit'

export class CartItem extends LitElement {
    static properties = {
        productId: { type: Number },
        name: { type: String },
        price: { type: Number },
        quantity: { type: Number },
        size: { type: String },
        color: { type: String },
        image: { type: String }
    }

    static styles = css`
    .item {
      display: grid;
      grid-template-columns: 110px 1fr auto;
      gap: 18px;
      align-items: center;
      padding: 18px 0;
      border-bottom: 1px solid #dedede;
    }

    .product-image {
      width: 110px;
      height: 90px;
      object-fit: contain;
      background: #f4f4f4;
      border-radius: 4px;
    }

    .name {
      margin: 0 0 5px;
      font-size: 18px;
      font-weight: 800;
      text-transform: uppercase;
    }

    .meta {
      margin: 0 0 18px;
      font-size: 11px;
      color: #777;
      text-transform: uppercase;
    }

    .bottom-row {
      display: flex;
      align-items: center;
    }

    .quantity {
      display: flex;
      align-items: center;
      gap: 13px;
    }

    .quantity button {
      border: none;
      background: transparent;
      font-size: 18px;
      cursor: pointer;
      padding: 2px 6px;
      color: #111;
    }

    .quantity-value {
      min-width: 18px;
      text-align: center;
      font-weight: 600;
    }

    .price-area {
      align-self: stretch;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-end;
      padding: 5px 0;
    }

    .price {
      font-weight: 800;
      font-size: 16px;
    }

    .remove {
      border: none;
      background: none;
      padding: 0;
      color: #888;
      font-size: 11px;
      text-decoration: underline;
      cursor: pointer;
      text-transform: uppercase;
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
        margin-top: -8px;
      }

      .name {
        font-size: 15px;
      }
    }
  `

    constructor() {
        super()
        this.productId = 0
        this.name = ''
        this.price = 0
        this.quantity = 1
        this.size = ''
        this.color = ''
        this.image = ''
    }

    increaseQuantity() {
        this.quantity++

        this.dispatchEvent(
            new CustomEvent('quantity-change', {
                detail: {
                    id: this.productId,
                    quantity: this.quantity
                },
                bubbles: true,
                composed: true
            })
        )
    }

    decreaseQuantity() {
        if (this.quantity > 1) {
            this.quantity--

            this.dispatchEvent(
                new CustomEvent('quantity-change', {
                    detail: {
                        id: this.productId,
                        quantity: this.quantity
                    },
                    bubbles: true,
                    composed: true
                })
            )
        }
    }

    removeItem() {
        this.dispatchEvent(
            new CustomEvent('remove-item', {
                detail: {
                    id: this.productId
                },
                bubbles: true,
                composed: true
            })
        )
    }

    render() {
        return html`
      <div class="item">
        <img
          class="product-image"
          src=${this.image}
          alt=${this.name}
        />

        <div>
          <h3 class="name">${this.name}</h3>

          <p class="meta">
            SIZE: ${this.size}
            &nbsp;&nbsp;
            COLOR: ${this.color}
          </p>

          <div class="bottom-row">
            <div class="quantity">
              <button @click=${this.decreaseQuantity}>−</button>

              <span class="quantity-value">
                ${this.quantity}
              </span>

              <button @click=${this.increaseQuantity}>+</button>
            </div>
          </div>
        </div>

        <div class="price-area">
          <span class="price">
            $${this.price.toFixed(2)}
          </span>

          <button
            class="remove"
            @click=${this.removeItem}>
            Remove
          </button>
        </div>
      </div>
    `
    }
}

customElements.define('cart-item', CartItem)