import { LitElement, html, css } from 'lit'

export class AppHeader extends LitElement {
    static styles = css`
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 28px;
      border-bottom: 1px solid #e8e8e8;
      background: white;
    }

    .logo {
      font-size: 28px;
      font-weight: 900;
      letter-spacing: -1px;
    }

    nav {
      display: flex;
      gap: 22px;
      font-size: 13px;
      text-transform: uppercase;
    }

    nav a {
      color: #111;
      text-decoration: none;
    }

    .actions {
      display: flex;
      gap: 14px;
      font-size: 20px;
    }

    @media (max-width: 700px) {
      nav {
        display: none;
      }

      header {
        padding: 15px 18px;
      }

      .logo {
        font-size: 24px;
      }
    }
  `

    render() {
        return html`
      <header>
        <div class="logo">PULSE7</div>

        <nav>
          <a href="#">Shop</a>
          <a href="#">Running</a>
          <a href="#">Strength</a>
          <a href="#">Outdoor</a>
          <a href="#">Recovery</a>
        </nav>

        <div class="actions">
          <span>🛒</span>
          <span>♙</span>
        </div>
      </header>
    `
    }
}

customElements.define('app-header', AppHeader)