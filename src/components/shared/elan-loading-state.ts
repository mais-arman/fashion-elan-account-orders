import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('elan-loading-state')
export class ElanLoadingState extends LitElement {
  @property({ type: String })
  label = 'Loading';

  @property({ type: Boolean, reflect: true })
  compact = false;

  static styles = css`
    :host {
      display: block;
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 280px;
      padding: 40px 24px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      text-align: center;
      box-sizing: border-box;
    }

    :host([compact]) .loading-state {
      min-height: 160px;
      padding: 24px 16px;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgb(123 30 58 / 16%);
      border-top-color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      border-radius: 50%;
      animation: spin 800ms linear infinite;
    }

    .label {
      margin: 16px 0 0;
      font-size: 0.95rem;
      font-weight: 500;
      line-height: 1.5;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation-duration: 1600ms;
      }
    }
  `;

  render() {
    return html`
      <div
        class="loading-state"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div class="spinner" aria-hidden="true"></div>
        <p class="label">${this.label}</p>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-loading-state': ElanLoadingState;
  }
}