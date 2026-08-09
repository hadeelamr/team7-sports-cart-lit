import { LitElement, html, css } from 'lit'

export class CheckoutSteps extends LitElement {
    static properties = {
        currentStep: { type: String }
    }

    static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .steps {
      max-width: 900px;
      margin: 25px auto 35px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 70px;
    }

    .circle {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #1a1a1a;
      color: white;

      display: flex;
      align-items: center;
      justify-content: center;

      font-size: 11px;
      font-weight: bold;
    }

    .step.active .circle {
      background: #baff00;
      color: #111;
    }

    .label {
      margin-top: 7px;
      font-size: 10px;
      color: #222;
    }

    .line {
      height: 2px;
      background: #d9ddc9;
      width: 150px;
      margin-top: 11px;
    }

    @media (max-width: 650px) {
      .line {
        width: 45px;
      }

      .step {
        min-width: 55px;
      }

      .label {
        font-size: 9px;
      }
    }
  `

    constructor() {
        super()
        this.currentStep = 'cart'
    }

    getStepNumber(step) {
        const steps = {
            cart: 1,
            shipping: 2,
            payment: 3,
            confirmation: 4
        }

        return steps[step]
    }

    isCompleted(step) {
        return this.getStepNumber(step) <
            this.getStepNumber(this.currentStep)
    }

    renderCircle(step, number) {
        if (this.isCompleted(step)) {
            return '✓'
        }

        return number
    }

    render() {
        return html`
      <div class="steps">

        <div class="step ${this.currentStep === 'cart' ? 'active' : ''}">
          <div class="circle">
            ${this.renderCircle('cart', 1)}
          </div>
          <span class="label">Cart</span>
        </div>

        <div class="line"></div>

        <div class="step ${this.currentStep === 'shipping' ? 'active' : ''}">
          <div class="circle">
            ${this.renderCircle('shipping', 2)}
          </div>
          <span class="label">Shipping</span>
        </div>

        <div class="line"></div>

        <div class="step ${this.currentStep === 'payment' ? 'active' : ''}">
          <div class="circle">
            ${this.renderCircle('payment', 3)}
          </div>
          <span class="label">Payment</span>
        </div>

        <div class="line"></div>

        <div class="step ${this.currentStep === 'confirmation' ? 'active' : ''}">
          <div class="circle">
            ${this.renderCircle('confirmation', 4)}
          </div>
          <span class="label">Confirmation</span>
        </div>

      </div>
    `
    }
}

customElements.define('checkout-steps', CheckoutSteps)