import { LitElement, html, css } from 'lit'

import '@material/web/icon/icon.js'
import '@material/web/iconbutton/icon-button.js'
import '@material/web/button/outlined-button.js'
import '@material/web/list/list.js'
import '@material/web/list/list-item.js'

import { cartStore } from '../lib/cart-store.js'

/**
 * Navigation contract shared with the catalog microfrontend.
 * Paths are identical to the catalog's react-router routes so the future shell
 * can mount both microfrontends behind the same URLs without edits here.
 */
const DESKTOP_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/products' },
]

const DRAWER_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/products' },
  { label: 'Cart', href: '/cart', current: true },
  { label: 'Wishlist', href: '/wishlist' },
  { label: 'Sign In', href: '/login' },
]

/**
 * Spacing mirrors the catalog's MUI Navbar 1:1:
 *   Container  → max-width 1280, px 20 / 48 / 64
 *   Toolbar    → py 8, gap 16, space-between, min-height 56 (xs) / 64 (>=600)
 *   brand box  → gap 8
 *   nav        → gap 16, links px 12 py 8 + 2px bottom border
 *   actions    → gap 4 (xs) / 8 (>=900)
 *   Sign In    → min-height 36, px 12 / 16 / 20, ml 4 (>=900)
 * MUI breakpoints: sm 600px, md 900px, lg 1200px.
 */
export class AppHeader extends LitElement {
  static properties = {
    cartCount: { state: true },
    drawerOpen: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      position: sticky;
      top: 0;
      z-index: 20;
      font-family: var(--p7-font-body);
    }

    header {
      background: var(--p7-color-surface);
      color: var(--p7-color-text-primary);
      border-bottom: var(--p7-border);
    }

    .container {
      box-sizing: border-box;
      max-width: var(--p7-container-max);
      min-height: 56px;
      margin: 0 auto;
      padding: var(--p7-space-1) var(--p7-container-pad-x);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--p7-space-2);
    }

    .brand-group {
      display: flex;
      align-items: center;
      gap: var(--p7-space-1);
      min-width: 0;
    }

    .brand {
      font-family: var(--p7-font-display);
      font-weight: var(--p7-font-weight-regular);
      font-style: italic;
      font-size: var(--p7-brand-size-sm);
      line-height: 1;
      letter-spacing: var(--p7-tracking-tight);
      text-transform: uppercase;
      text-decoration: none;
      color: var(--p7-color-text-primary);
    }

    nav {
      display: none;
      align-items: center;
      gap: var(--p7-space-2);
    }

    nav a {
      padding: var(--p7-space-1) 12px;
      font-size: var(--p7-font-size-sm);
      font-weight: var(--p7-font-weight-semibold);
      line-height: var(--p7-line-height-normal);
      letter-spacing: var(--p7-tracking-wide);
      text-transform: uppercase;
      text-decoration: none;
      color: var(--p7-color-text-secondary);
      border-bottom: 2px solid transparent;
      transition: color var(--p7-transition-base), border-color var(--p7-transition-base);
    }

    nav a:hover {
      color: var(--p7-color-text-primary);
    }

    nav a[aria-current='page'] {
      color: var(--p7-color-text-primary);
      font-weight: var(--p7-font-weight-bold);
      border-bottom-color: var(--p7-color-primary);
    }

    .actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    md-icon-button {
      --md-icon-button-hover-state-layer-color: var(--p7-color-primary);
      --md-icon-button-hover-state-layer-opacity: 0.6;
      color: var(--p7-color-text-primary);
    }

    .desktop-only {
      display: none;
    }

    .cart-slot {
      position: relative;
      display: inline-flex;
    }

    /* Same "you are here" affordance the catalog uses on its nav links. */
    .cart-slot::after {
      content: '';
      position: absolute;
      left: 6px;
      right: 6px;
      bottom: 0;
      height: 2px;
      background: var(--p7-color-primary);
    }

    .badge {
      position: absolute;
      top: 2px;
      right: 0;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      border-radius: var(--p7-radius-full);
      background: var(--p7-color-primary);
      color: var(--p7-color-on-primary);
      font-size: var(--p7-font-size-2xs);
      font-weight: var(--p7-font-weight-bold);
      line-height: 18px;
      text-align: center;
      pointer-events: none;
    }

    md-outlined-button.sign-in {
      white-space: nowrap;
      --md-outlined-button-container-height: 36px;
      --md-outlined-button-leading-space: 12px;
      --md-outlined-button-trailing-space: 12px;
      --md-outlined-button-label-text-size: var(--p7-font-size-2xs);
      --md-outlined-button-hover-state-layer-color: var(--p7-color-primary);
      --md-outlined-button-hover-state-layer-opacity: 1;
      --md-outlined-button-hover-label-text-color: var(--p7-color-on-primary);
    }

    /* ------------------------------------------------------------ Drawer */
    .scrim {
      position: fixed;
      inset: 0;
      background: var(--p7-color-scrim);
      opacity: 0;
      visibility: hidden;
      transition: opacity var(--p7-transition-base), visibility var(--p7-transition-base);
    }

    .scrim.open {
      opacity: 1;
      visibility: visible;
    }

    .drawer {
      box-sizing: border-box;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: var(--p7-drawer-width);
      max-width: 85vw;
      padding: var(--p7-space-2) 0;
      background: var(--p7-color-surface);
      text-align: center;
      transform: translateX(-100%);
      transition: transform var(--p7-transition-base);
      overflow-y: auto;
    }

    .drawer.open {
      transform: translateX(0);
    }

    .drawer .brand {
      display: block;
      margin-bottom: var(--p7-space-2);
      font-size: var(--p7-brand-size-md);
    }

    md-list {
      --md-list-container-color: transparent;
      padding: var(--p7-space-1) 0;
    }

    md-list-item {
      --md-list-item-label-text-font: var(--p7-font-body);
      --md-list-item-label-text-size: var(--p7-font-size-sm);
      --md-list-item-label-text-weight: var(--p7-font-weight-semibold);
      --md-list-item-label-text-color: var(--p7-color-text-primary);
      --md-list-item-leading-space: var(--p7-space-2);
      --md-list-item-trailing-space: var(--p7-space-2);
      --md-list-item-one-line-container-height: 48px;
      letter-spacing: var(--p7-tracking-wide);
      text-transform: uppercase;
    }

    md-list-item[data-current] {
      --md-list-item-label-text-color: var(--p7-color-text-primary);
      box-shadow: inset 3px 0 0 0 var(--p7-color-primary);
    }

    @media (min-width: 600px) {
      .container {
        min-height: 64px;
      }

      md-outlined-button.sign-in {
        --md-outlined-button-leading-space: var(--p7-space-2);
        --md-outlined-button-trailing-space: var(--p7-space-2);
        --md-outlined-button-label-text-size: var(--p7-font-size-xs);
      }
    }

    @media (min-width: 900px) {
      .container {
        padding: var(--p7-space-1) var(--p7-container-pad-x-md);
      }

      .brand {
        font-size: var(--p7-brand-size-lg);
      }

      nav {
        display: flex;
      }

      .desktop-only {
        display: inline-flex;
      }

      .actions {
        gap: var(--p7-space-1);
      }

      md-outlined-button.sign-in {
        margin-left: 4px;
        --md-outlined-button-leading-space: var(--p7-space-2-5);
        --md-outlined-button-trailing-space: var(--p7-space-2-5);
      }

      .menu-button,
      .scrim,
      .drawer {
        display: none;
      }
    }

    @media (min-width: 1200px) {
      .container {
        padding: var(--p7-space-1) var(--p7-container-pad-x-lg);
      }
    }
  `

  constructor() {
    super()
    this.cartCount = 0
    this.drawerOpen = false
  }

  connectedCallback() {
    super.connectedCallback()

    this.unsubscribeCart = cartStore.subscribe(({ count }) => {
      this.cartCount = count
    })
  }

  disconnectedCallback() {
    this.unsubscribeCart?.()
    super.disconnectedCallback()
  }

  toggleDrawer(open) {
    this.drawerOpen = open
  }

  render() {
    return html`
      <header>
        <div class="container">
          <div class="brand-group">
            <md-icon-button
              class="menu-button"
              aria-label="Open navigation menu"
              @click=${() => this.toggleDrawer(true)}
            >
              <md-icon>menu</md-icon>
            </md-icon-button>

            <a class="brand" href="/">PULSE7</a>
          </div>

          <nav aria-label="Main navigation">
            ${DESKTOP_LINKS.map(link => html`<a href=${link.href}>${link.label}</a>`)}
          </nav>

          <div class="actions">
            <md-icon-button class="desktop-only" href="/products" aria-label="Search products">
              <md-icon>search</md-icon>
            </md-icon-button>

            <md-icon-button class="desktop-only" href="/wishlist" aria-label="Wishlist">
              <md-icon>favorite</md-icon>
            </md-icon-button>

            <span class="cart-slot">
              <md-icon-button href="/cart" aria-label="Shopping cart" aria-current="page">
                <md-icon>shopping_cart</md-icon>
              </md-icon-button>

              ${this.cartCount > 0
                ? html`<span class="badge">${this.cartCount > 99 ? '99+' : this.cartCount}</span>`
                : ''}
            </span>

            <md-outlined-button class="sign-in" href="/login">Sign In</md-outlined-button>
          </div>
        </div>
      </header>

      <div
        class="scrim ${this.drawerOpen ? 'open' : ''}"
        @click=${() => this.toggleDrawer(false)}
      ></div>

      <aside
        class="drawer ${this.drawerOpen ? 'open' : ''}"
        aria-hidden=${!this.drawerOpen}
        @click=${() => this.toggleDrawer(false)}
      >
        <a class="brand" href="/">PULSE7</a>

        <md-list>
          ${DRAWER_LINKS.map(
            link => html`
              <md-list-item type="link" href=${link.href} ?data-current=${!!link.current}>
                ${link.label}
              </md-list-item>
            `
          )}
        </md-list>
      </aside>
    `
  }
}

customElements.define('app-header', AppHeader)
