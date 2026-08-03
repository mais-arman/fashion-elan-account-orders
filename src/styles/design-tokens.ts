import { css } from 'lit';

export const designTokens = css`
  :host {
    /* ELAN brand */
    --elan-color-primary: #7b1e3a;
    --elan-color-primary-hover: #68182f;
    --elan-color-primary-pressed: #551327;
    --elan-color-on-primary: #ffffff;

    --elan-color-secondary: #c8a27a;
    --elan-color-secondary-hover: #b58e66;

    /* Surfaces */
    --elan-color-background: #fff9f6;
    --elan-color-surface: #ffffff;
    --elan-color-surface-soft: #fff4f2;
    --elan-color-outline: #d9c4ca;
    --elan-color-divider: #eadde1;

    /* Text */
    --elan-color-text: #211a1d;
    --elan-color-text-muted: #6f6267;
    --elan-color-placeholder: #817278;

    /* States */
    --elan-color-error: #ba1a1a;
    --elan-color-success: #2e7d32;
    --elan-color-info: #315f91;

    /* Typography */
    --elan-font-family: 'Roboto', Arial, sans-serif;

    --elan-font-size-xs: 0.75rem;
    --elan-font-size-sm: 0.875rem;
    --elan-font-size-md: 1rem;
    --elan-font-size-lg: 1.125rem;
    --elan-font-size-xl: 1.5rem;
    --elan-font-size-2xl: 2rem;
    --elan-font-size-3xl: 2.5rem;

    --elan-font-weight-regular: 400;
    --elan-font-weight-medium: 500;
    --elan-font-weight-semibold: 600;
    --elan-font-weight-bold: 700;

    /* 8px spacing system */
    --elan-space-1: 8px;
    --elan-space-2: 16px;
    --elan-space-3: 24px;
    --elan-space-4: 32px;
    --elan-space-5: 40px;
    --elan-space-6: 48px;
    --elan-space-8: 64px;

    /* Shapes */
    --elan-radius-sm: 8px;
    --elan-radius-input: 12px;
    --elan-radius-card: 16px;
    --elan-radius-pill: 999px;

    /* Shadows */
    --elan-shadow-sm: 0 2px 8px rgb(33 26 29 / 7%);
    --elan-shadow-md: 0 12px 32px rgb(33 26 29 / 12%);

    /* Layout */
    --elan-content-width: 1200px;

    /* Motion */
    --elan-transition-fast: 150ms ease;
    --elan-transition-normal: 250ms ease;

    /* Material Web system tokens */
    --md-sys-color-primary: var(--elan-color-primary);
    --md-sys-color-on-primary: var(--elan-color-on-primary);
    --md-sys-color-secondary: var(--elan-color-secondary);
    --md-sys-color-surface: var(--elan-color-surface);
    --md-sys-color-on-surface: var(--elan-color-text);
    --md-sys-color-outline: var(--elan-color-outline);
    --md-sys-color-error: var(--elan-color-error);

    --md-ref-typeface-brand: var(--elan-font-family);
    --md-ref-typeface-plain: var(--elan-font-family);
  }
`;