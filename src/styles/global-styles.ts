import { css } from 'lit';
import { designTokens } from './design-tokens';

export const globalStyles = [
  designTokens,
  css`
    :host {
      display: block;
      min-height: 100%;
      font-family: var(--elan-font-family);
      color: var(--elan-color-text);
      background: var(--elan-color-background);
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    h1,
    h2,
    h3,
    p {
      margin-top: 0;
    }

    button,
    input,
    textarea,
    select {
      font: inherit;
    }

    img {
      display: block;
      max-width: 100%;
    }

    a {
      color: inherit;
    }

    .error-message {
      margin: 0;
      color: var(--elan-color-error);
      font-size: var(--elan-font-size-sm);
    }

    .success-message {
      margin: 0;
      color: var(--elan-color-success);
      font-size: var(--elan-font-size-sm);
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
  `,
];