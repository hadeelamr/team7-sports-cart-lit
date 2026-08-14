import { LitElement, html, css } from 'lit'

import '@material/web/divider/divider.js'

/**
 * Mirrors the catalog microfrontend's Footer: same columns, same links,
 * same copy. Keep in sync with `src/components/layout/Footer.jsx` over there.
 */
const FOOTER_COLUMNS = [
  {
    title: 'Explore',
    links: [
      { label: 'Shop All', href: '/products' },
      { label: 'Performance Gear', href: '/products' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Order Tracking', href: '/orders' },
      { label: 'Shipping & Returns', href: '/support' },
    ],
  },
  {
    title: 'Connect',
    links: [{ label: 'Contact Support', href: '/support' }],
  },
]

export class AppFooter extends LitElement {
  static styles = css`
    :host {
      display: block;
      font-family: var(--p7-font-body);
    }

    footer {
      margin-top: var(--p7-space-6);
      padding: var(--p7-space-6) 0;
      background: var(--p7-color-inverse-surface);
      color: var(--p7-color-on-inverse);
    }

    .container {
      max-width: var(--p7-container-max);
      margin: 0 auto;
      padding: 0 var(--p7-container-pad-x);
    }

    .columns {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--p7-space-4);
    }

    .brand {
      font-family: var(--p7-font-display);
      font-weight: var(--p7-font-weight-regular);
      font-size: var(--p7-brand-size-md);
      line-height: var(--p7-line-height-tight);
      letter-spacing: var(--p7-tracking-tight);
      text-transform: uppercase;
      margin: 0 0 var(--p7-space-1);
    }

    .tagline {
      margin: 0;
      max-width: 32ch;
      font-size: var(--p7-font-size-sm);
      line-height: var(--p7-line-height-normal);
      color: var(--p7-color-on-inverse-muted);
    }

    .column-title {
      margin: 0 0 var(--p7-space-2);
      font-size: var(--p7-font-size-sm);
      font-weight: var(--p7-font-weight-semibold);
      letter-spacing: var(--p7-tracking-wide);
      text-transform: uppercase;
      color: var(--p7-color-primary);
    }

    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: var(--p7-space-1);
    }

    a {
      font-size: var(--p7-font-size-md);
      text-decoration: none;
      color: var(--p7-color-on-inverse-muted);
      transition: color var(--p7-transition-fast);
    }

    a:hover {
      color: var(--p7-color-primary);
    }

    md-divider {
      margin: var(--p7-space-4) 0;
      --md-divider-color: var(--p7-color-divider-inverse);
    }

    .copyright {
      margin: 0;
      font-size: var(--p7-font-size-sm);
      color: var(--p7-color-on-inverse-subtle);
    }

    @media (min-width: 900px) {
      footer {
        margin-top: var(--p7-space-10);
        padding: var(--p7-space-10) 0;
      }

      .container {
        padding: 0 var(--p7-container-pad-x-md);
      }

      .columns {
        grid-template-columns: 2fr 1fr 1fr 1fr;
        gap: var(--p7-space-3);
      }
    }

    @media (min-width: 1200px) {
      .container {
        padding: 0 var(--p7-container-pad-x-lg);
      }
    }
  `

  render() {
    return html`
      <footer>
        <div class="container">
          <div class="columns">
            <div>
              <p class="brand">PULSE7</p>

              <p class="tagline">
                High-performance sporting gear built for every move.
              </p>
            </div>

            ${FOOTER_COLUMNS.map(
              column => html`
                <div>
                  <h3 class="column-title">${column.title}</h3>

                  <ul>
                    ${column.links.map(
                      link => html`<li><a href=${link.href}>${link.label}</a></li>`
                    )}
                  </ul>
                </div>
              `
            )}
          </div>

          <md-divider></md-divider>

          <p class="copyright">© 2026 PULSE7. All rights reserved.</p>
        </div>
      </footer>
    `
  }
}

customElements.define('app-footer', AppFooter)
