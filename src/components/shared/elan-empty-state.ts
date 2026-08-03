import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('elan-empty-state')
export class ElanEmptyState extends LitElement {
  @property({ type: String })
  icon = 'inbox';

  @property({ type: String })
  heading = 'Nothing here yet';

  @property({ type: String })
  description = '';

  @property({ type: Boolean, reflect: true })
  compact = false;

  static styles = css`
    :host {
      display: block;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 320px;
      padding: 48px 24px;
      text-align: center;
      box-sizing: border-box;
    }

    :host([compact]) .empty-state {
      min-height: 220px;
      padding: 32px 20px;
    }

    .icon-container {
      display: grid;
      width: 72px;
      height: 72px;
      margin-bottom: 20px;
      place-items: center;
      border-radius: 50%;
      background:
        var(
          --elan-color-primary-container,
          rgb(123 30 58 / 10%)
        );
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .material-symbols-rounded {
      font-size: 34px;
      line-height: 1;
      font-variation-settings:
        'FILL' 0,
        'wght' 400,
        'GRAD' 0,
        'opsz' 40;
    }

    h2 {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 1.25rem;
      font-weight: 700;
      line-height: 1.35;
    }

    p {
      max-width: 480px;
      margin: 10px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.95rem;
      line-height: 1.6;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-top: 24px;
    }

    .actions:empty {
      display: none;
    }

    @media (max-width: 480px) {
      .empty-state {
        min-height: 280px;
        padding: 40px 16px;
      }

      .actions {
        width: 100%;
      }
    }
  `;

  render() {
    return html`
      <section
        class="empty-state"
        aria-labelledby="empty-state-heading"
      >
        <div class="icon-container" aria-hidden="true">
          <span class="material-symbols-rounded">
            ${this.icon}
          </span>
        </div>

        <h2 id="empty-state-heading">
          ${this.heading}
        </h2>

        ${this.description
          ? html`<p>${this.description}</p>`
          : null}

        <div class="actions">
          <slot name="actions"></slot>
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-empty-state': ElanEmptyState;
  }
}