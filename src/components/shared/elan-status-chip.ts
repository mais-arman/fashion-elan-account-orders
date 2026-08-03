import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type ElanStatusChipTone =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

@customElement('elan-status-chip')
export class ElanStatusChip extends LitElement {
  @property({ type: String })
  label = '';

  @property({ type: String, reflect: true })
  tone: ElanStatusChipTone = 'neutral';

  @property({ type: String })
  icon = '';

  static styles = css`
    :host {
      display: inline-flex;
      vertical-align: middle;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 28px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      box-sizing: border-box;
    }

    :host([tone='neutral']) .chip {
      background: rgb(111 98 103 / 12%);
      color: #5e5357;
    }

    :host([tone='info']) .chip {
      background: rgb(35 91 160 / 12%);
      color: #245b9e;
    }

    :host([tone='success']) .chip {
      background: rgb(42 112 72 / 12%);
      color: #25643e;
    }

    :host([tone='warning']) .chip {
      background: rgb(164 104 0 / 14%);
      color: #845400;
    }

    :host([tone='error']) .chip {
      background: rgb(186 26 26 / 12%);
      color:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    .material-symbols-rounded {
      font-size: 16px;
      line-height: 1;
      font-variation-settings:
        'FILL' 1,
        'wght' 500,
        'GRAD' 0,
        'opsz' 20;
    }
  `;

  render() {
    return html`
      <span class="chip" role="status">
        ${this.icon
          ? html`
              <span
                class="material-symbols-rounded"
                aria-hidden="true"
              >
                ${this.icon}
              </span>
            `
          : null}

        <span>${this.label}</span>
      </span>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-status-chip': ElanStatusChip;
  }
}