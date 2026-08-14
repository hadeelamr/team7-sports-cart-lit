import { LitElement, html, css } from 'lit'

const STEPS = [
  { id: 'cart', label: 'Cart' },
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment', label: 'Payment' },
  { id: 'confirmation', label: 'Confirmation' },
]

export class CheckoutSteps extends LitElement {
  static properties = {
    currentStep: { type: String },
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
      font-family: var(--p7-font-body);
    }

    .steps {
      max-width: 900px;
      margin: 0 auto var(--p7-space-4);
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
      width: 26px;
      height: 26px;
      border-radius: var(--p7-radius-full);
      background: var(--p7-color-inverse-surface);
      color: var(--p7-color-on-inverse);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--p7-font-size-xs);
      font-weight: var(--p7-font-weight-bold);
    }

    .step.active .circle,
    .step.completed .circle {
      background: var(--p7-color-primary);
      color: var(--p7-color-on-primary);
    }

    .label {
      margin-top: var(--p7-space-1);
      font-size: var(--p7-font-size-2xs);
      font-weight: var(--p7-font-weight-semibold);
      letter-spacing: var(--p7-tracking-wide);
      text-transform: uppercase;
      color: var(--p7-color-text-secondary);
    }

    .step.active .label {
      color: var(--p7-color-text-primary);
    }

    .line {
      height: 2px;
      width: 150px;
      margin-top: 12px;
      background: var(--p7-color-border);
    }

    .line.filled {
      background: var(--p7-color-primary);
    }

    @media (max-width: 650px) {
      .line {
        width: 45px;
      }

      .step {
        min-width: 55px;
      }
    }
  `

  constructor() {
    super()
    this.currentStep = 'cart'
  }

  get currentIndex() {
    const index = STEPS.findIndex(step => step.id === this.currentStep)

    return index === -1 ? 0 : index
  }

  render() {
    return html`
      <div class="steps">
        ${STEPS.map((step, index) => {
          const isCompleted = index < this.currentIndex
          const isActive = index === this.currentIndex

          return html`
            ${index > 0
              ? html`<div class="line ${index <= this.currentIndex ? 'filled' : ''}"></div>`
              : ''}

            <div class="step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
              <div class="circle">${isCompleted ? '✓' : index + 1}</div>
              <span class="label">${step.label}</span>
            </div>
          `
        })}
      </div>
    `
  }
}

customElements.define('checkout-steps', CheckoutSteps)
