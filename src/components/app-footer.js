import { LitElement, html, css } from 'lit'

export class AppFooter extends LitElement {
    static styles = css`
    footer {
      margin-top: 50px;
      padding: 30px 28px;
      background: #eeeeea;
      display: grid;
      grid-template-columns: 1fr 2fr 1fr;
      align-items: start;
      gap: 20px;
      font-size: 12px;
    }

    .logo {
      font-size: 22px;
      font-weight: 900;
    }

    .links {
      display: grid;
      grid-template-columns: repeat(3, max-content);
      gap: 12px 28px;
      justify-content: center;
      text-transform: uppercase;
    }

    .links a {
      color: #555;
      text-decoration: none;
    }

    .copyright {
      text-align: right;
      color: #6b6b6b;
      text-transform: uppercase;
      line-height: 1.5;
    }

    @media (max-width: 700px) {
      footer {
        grid-template-columns: 1fr;
        text-align: center;
      }

      .links {
        grid-template-columns: 1fr 1fr;
      }

      .copyright {
        text-align: center;
      }
    }
  `

    render() {
        return html`
      <footer>
        <div class="logo">PULSE7</div>

        <div class="links">
          <a href="#">Specs</a>
          <a href="#">Materials</a>
          <a href="#">Shipping</a>
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Support</a>
        </div>

        <div class="copyright">
          © 2026 PULSE7<br>
          Engineered for elite performance.
        </div>
      </footer>
    `
    }
}

customElements.define('app-footer', AppFooter)