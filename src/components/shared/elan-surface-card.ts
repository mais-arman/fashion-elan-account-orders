import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type ElanSurfaceCardPadding =
  | 'none'
  | 'small'
  | 'medium'
  | 'large';

@customElement('elan-surface-card')
export class ElanSurfaceCard extends LitElement {
  @property({ type: String, reflect: true })
  padding: ElanSurfaceCardPadding = 'medium';

  @property({ type: Boolean, reflect: true })
  bordered = false;

  @property({ type: Boolean, reflect: true })
  interactive = false;

  @property({ type: String })
  ariaLabel = '';

  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
    }

    .card {
      overflow: hidden;
      background:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      border-radius:
        var(
          --elan-card-radius,
          var(--card-radius, 16px)
        );
      box-shadow:
        var(
          --elan-shadow-soft,
          0 8px 24px rgb(33 26 29 / 8%)
        );
      box-sizing: border-box;
    }

    :host([bordered]) .card {
      border: 1px solid rgb(123 30 58 / 12%);
      box-shadow: none;
    }

    :host([interactive]) .card {
      transition:
        transform 160ms ease,
        box-shadow 160ms ease;
    }

    :host([interactive]) .card:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 30px rgb(33 26 29 / 12%);
    }

    .header:empty,
    .footer:empty {
      display: none;
    }

    .header {
      border-bottom: 1px solid rgb(33 26 29 / 8%);
    }

    .footer {
      border-top: 1px solid rgb(33 26 29 / 8%);
    }

    .content {
      box-sizing: border-box;
    }

    :host([padding='none']) .content {
      padding: 0;
    }

    :host([padding='small']) .content {
      padding: 16px;
    }

    :host([padding='medium']) .content {
      padding: 24px;
    }

    :host([padding='large']) .content {
      padding: 32px;
    }

    @media (max-width: 600px) {
      :host([padding='large']) .content {
        padding: 24px;
      }

      :host([padding='medium']) .content {
        padding: 20px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host([interactive]) .card {
        transition: none;
      }

      :host([interactive]) .card:hover {
        transform: none;
      }
    }
  `;

  render() {
    return html`
      <section
        class="card"
        aria-label=${this.ariaLabel || 'Content section'}
      >
        <div class="header">
          <slot name="header"></slot>
        </div>

        <div class="content">
          <slot></slot>
        </div>

        <div class="footer">
          <slot name="footer"></slot>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-surface-card': ElanSurfaceCard;
  }
}