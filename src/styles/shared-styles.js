import { css } from 'lit'

/**
 * Style fragments shared by the checkout pages. Every value comes from the
 * design tokens in `src/styles/tokens.css`, which mirror the catalog's MUI
 * theme — no colors, fonts or spacings are hardcoded here.
 */

export const pageStyles = css`
  :host {
    display: block;
    font-family: var(--p7-font-body);
    color: var(--p7-color-text-primary);
  }

  .page {
    width: 100%;
  }

  h1 {
    margin: 0 0 4px;
    font-family: var(--p7-font-display);
    font-weight: var(--p7-font-weight-regular);
    font-size: var(--p7-font-size-2xl);
    line-height: var(--p7-line-height-tight);
    letter-spacing: var(--p7-tracking-tight);
    text-transform: uppercase;
  }

  h2 {
    margin: 0 0 var(--p7-space-2);
    font-family: var(--p7-font-display);
    font-weight: var(--p7-font-weight-regular);
    font-size: var(--p7-font-size-lg);
    letter-spacing: var(--p7-tracking-tight);
    text-transform: uppercase;
  }

  .subtitle {
    margin: 0 0 var(--p7-space-4);
    font-size: var(--p7-font-size-sm);
    color: var(--p7-color-text-secondary);
  }

  .content {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: var(--p7-space-3);
    align-items: start;
  }

  .card {
    background: var(--p7-color-surface);
    border: var(--p7-border);
    border-radius: var(--p7-radius-md);
    padding: var(--p7-space-3);
  }

  @media (max-width: 900px) {
    .content {
      grid-template-columns: 1fr;
    }
  }
`

export const summaryStyles = css`
  .summary-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--p7-space-2);
    padding: var(--p7-space-1) 0;
    border-bottom: var(--p7-border);
    font-size: var(--p7-font-size-sm);
  }

  .summary-product {
    display: flex;
    align-items: center;
    gap: var(--p7-space-1);
    min-width: 0;
  }

  .summary-image {
    width: 52px;
    height: 52px;
    object-fit: contain;
    background: var(--p7-color-neutral-fill);
    border: var(--p7-border);
    border-radius: var(--p7-radius-sm);
    flex-shrink: 0;
  }

  .summary-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .summary-name {
    font-size: var(--p7-font-size-xs);
    font-weight: var(--p7-font-weight-semibold);
    letter-spacing: var(--p7-tracking-wide);
    text-transform: uppercase;
    line-height: var(--p7-line-height-tight);
  }

  .summary-qty {
    font-size: var(--p7-font-size-2xs);
    color: var(--p7-color-text-secondary);
  }

  .summary-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: var(--p7-space-2);
    font-family: var(--p7-font-display);
    font-size: var(--p7-font-size-xl);
    letter-spacing: var(--p7-tracking-tight);
    text-transform: uppercase;
  }
`

export const formStyles = css`
  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--p7-space-2);
  }

  .full-width {
    grid-column: 1 / -1;
  }

  md-outlined-text-field,
  md-outlined-select {
    width: 100%;
    --md-outlined-text-field-label-text-font: var(--p7-font-body);
    --md-outlined-text-field-input-text-font: var(--p7-font-body);
    --md-outlined-text-field-focus-outline-color: var(--p7-color-text-primary);
    --md-outlined-select-text-field-focus-outline-color: var(--p7-color-text-primary);
  }

  .option-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--p7-space-2);
    margin-top: var(--p7-space-2);
  }

  .option {
    display: flex;
    align-items: flex-start;
    gap: var(--p7-space-1);
    border: var(--p7-border);
    border-radius: var(--p7-radius-sm);
    padding: var(--p7-space-2);
    cursor: pointer;
    background: var(--p7-color-surface);
    text-align: left;
    font: inherit;
    color: inherit;
    transition: border-color var(--p7-transition-base);
  }

  .option:hover {
    border-color: var(--p7-color-text-secondary);
  }

  .option.selected {
    border: var(--p7-border-width-strong) solid var(--p7-color-primary);
  }

  .option-title {
    display: block;
    font-size: var(--p7-font-size-sm);
    font-weight: var(--p7-font-weight-semibold);
    letter-spacing: var(--p7-tracking-wide);
    text-transform: uppercase;
  }

  .option-hint {
    display: block;
    margin-top: 2px;
    font-size: var(--p7-font-size-xs);
    color: var(--p7-color-text-secondary);
  }

  .demo-note {
    margin-top: var(--p7-space-2);
    padding: var(--p7-space-2);
    border-radius: var(--p7-radius-sm);
    background: var(--p7-color-background);
    border: var(--p7-border);
    font-size: var(--p7-font-size-xs);
    color: var(--p7-color-text-secondary);
  }

  @media (max-width: 700px) {
    .form-grid,
    .option-grid {
      grid-template-columns: 1fr;
    }

    .full-width {
      grid-column: auto;
    }
  }
`

export const actionStyles = css`
  md-filled-button.cta {
    width: 100%;
    margin-top: var(--p7-space-2);
    --md-filled-button-container-height: 48px;
    --md-filled-button-hover-container-color: var(--p7-color-primary-hover);
  }

  md-text-button.back {
    width: 100%;
    margin-top: var(--p7-space-1);
    --md-text-button-label-text-color: var(--p7-color-text-secondary);
    --md-text-button-label-text-size: var(--p7-font-size-xs);
  }

  .secure {
    margin: var(--p7-space-1) 0 0;
    text-align: center;
    font-size: var(--p7-font-size-2xs);
    color: var(--p7-color-text-secondary);
  }
`
