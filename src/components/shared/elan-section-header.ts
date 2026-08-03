import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('elan-section-header')
export class ElanSectionHeader extends LitElement {
  @property({ type: String })
  heading = '';

  @property({ type: String })
  description = '';

  @property({ type: String })
  eyebrow = '';

  @property({ type: Number })
  headingLevel: 1 | 2 | 3 | 4 = 2;

  static styles = css`
    :host {
      display: block;
    }

    .section-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 24px;
    }

    .content {
      min-width: 0;
    }

    .eyebrow {
      margin: 0 0 6px;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 1.4;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .heading {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-family:
        var(
          --elan-font-family,
          var(--font-family, 'Roboto', sans-serif)
        );
      font-size: clamp(1.5rem, 2vw, 2rem);
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    .description {
      max-width: 680px;
      margin: 8px 0 0;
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
      flex-shrink: 0;
      align-items: center;
      gap: 8px;
    }

    .actions:empty {
      display: none;
    }

    @media (max-width: 640px) {
      .section-header {
        flex-direction: column;
        gap: 16px;
      }

      .actions {
        width: 100%;
      }
    }
  `;

  private renderHeading() {
    switch (this.headingLevel) {
      case 1:
        return html`<h1 class="heading">${this.heading}</h1>`;
      case 3:
        return html`<h3 class="heading">${this.heading}</h3>`;
      case 4:
        return html`<h4 class="heading">${this.heading}</h4>`;
      case 2:
      default:
        return html`<h2 class="heading">${this.heading}</h2>`;
    }
  }

  render() {
    return html`
      <div class="section-header">
        <div class="content">
          ${this.eyebrow
            ? html`<p class="eyebrow">${this.eyebrow}</p>`
            : null}

          ${this.renderHeading()}

          ${this.description
            ? html`
                <p class="description">
                  ${this.description}
                </p>
              `
            : null}
        </div>

        <div class="actions">
          <slot name="actions"></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-section-header': ElanSectionHeader;
  }
}