import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
} from 'lit/decorators.js';

@customElement('elan-empty-state')
export class ElanEmptyState extends LitElement {
  @property({ type: String })
  icon = 'inbox';

  @property({ type: String })
  heading = 'Nothing here yet';

  @property({ type: String })
  description = '';

  @property({
    type: Boolean,
    reflect: true,
  })
  compact = false;

  static styles = css`
    :host {
      display: block;
    }

    * {
      box-sizing: border-box;
    }

    .empty-state {
      display: flex;
      min-height: 320px;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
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
          var(
            --color-primary,
            #7b1e3a
          )
        );
    }

    .icon {
      display: block;
      width: 34px;
      height: 34px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    h2 {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(
            --color-text,
            #211a1d
          )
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
          var(
            --color-text-muted,
            #6f6267
          )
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
        <div
          class="icon-container"
          aria-hidden="true"
        >
          ${this.renderIcon()}
        </div>

        <h2 id="empty-state-heading">
          ${this.heading}
        </h2>

        ${this.description
          ? html`
              <p>
                ${this.description}
              </p>
            `
          : nothing}

        <div class="actions">
          <slot name="actions"></slot>
        </div>
      </section>
    `;
  }

  private renderIcon() {
    switch (this.icon) {
      case 'favorite':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <path
              d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"
            ></path>
          </svg>
        `;

      case 'search_off':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <circle
              cx="10.5"
              cy="10.5"
              r="6.5"
            ></circle>

            <path
              d="m15.5 15.5 4 4"
            ></path>

            <path
              d="M4 4l16 16"
            ></path>
          </svg>
        `;

      case 'rate_review':
      case 'reviews':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <path
              d="M4 4h16v12H8l-4 4V4Z"
            ></path>

            <path
              d="m12 7 1.2 2.4 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4L12 7Z"
            ></path>
          </svg>
        `;

      case 'shopping_bag':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <path
              d="M6 8h12l1 12H5L6 8Z"
            ></path>

            <path
              d="M9 8V6a3 3 0 0 1 6 0v2"
            ></path>
          </svg>
        `;

      case 'location_off':
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <path
              d="M20 10c0 4.5-8 11-8 11S4 14.5 4 10a8 8 0 0 1 13.2-6"
            ></path>

            <circle
              cx="12"
              cy="10"
              r="2"
            ></circle>

            <path
              d="M3 3l18 18"
            ></path>
          </svg>
        `;

      case 'inbox':
      default:
        return html`
          <svg
            class="icon"
            viewBox="0 0 24 24"
          >
            <path
              d="M4 4h16v14H4V4Z"
            ></path>

            <path
              d="M4 13h4l2 3h4l2-3h4"
            ></path>
          </svg>
        `;
    }
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-empty-state':
      ElanEmptyState;
  }
}