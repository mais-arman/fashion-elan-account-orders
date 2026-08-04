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

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';

export interface ConfirmDialogConfirmedDetail {
  action: string;
}

export interface ConfirmDialogCancelledDetail {
  action: string;
}

@customElement('elan-confirm-dialog')
export class ElanConfirmDialog extends LitElement {
  @property({
    type: Boolean,
    reflect: true,
  })
  open = false;

  @property({ type: String })
  heading = 'Confirm action';

  @property({ type: String })
  description =
    'Are you sure you want to continue?';

  @property({ type: String })
  confirmLabel = 'Confirm';

  @property({ type: String })
  cancelLabel = 'Cancel';

  @property({ type: String })
  action = '';

  @property({ type: String })
  tone: 'danger' | 'primary' = 'danger';

  @property({ type: Boolean })
  busy = false;

  private previouslyFocusedElement:
    HTMLElement | null = null;

  static styles = css`
    :host {
      display: contents;
    }

    * {
      box-sizing: border-box;
    }

    .backdrop {
      position: fixed;
      z-index: 1000;
      inset: 0;
      display: grid;
      place-items: center;
      overflow-y: auto;
      background: rgb(33 26 29 / 42%);
      padding: 24px;
      backdrop-filter: blur(3px);
    }

    .dialog {
      width: min(100%, 460px);
      border: 1px solid
        var(
          --elan-color-divider,
          rgb(33 26 29 / 12%)
        );
      border-radius: 20px;
      background:
        var(
          --elan-color-surface,
          #ffffff
        );
      padding: 24px;
      box-shadow:
        0 20px 50px
        rgb(33 26 29 / 22%);
    }

    .icon {
      display: grid;
      width: 48px;
      height: 48px;
      place-items: center;
      border-radius: 14px;
      background:
        rgb(186 26 26 / 9%);
      color:
        var(
          --elan-color-error,
          #ba1a1a
        );
      font-size: 25px;
      font-weight: 800;
    }

    .icon.primary {
      background:
        rgb(123 30 58 / 9%);
      color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    .heading {
      margin: 18px 0 0;
      color:
        var(
          --elan-color-text,
          #211a1d
        );
      font-size: 1.25rem;
      font-weight: 750;
      line-height: 1.35;
    }

    .description {
      margin: 8px 0 0;
      color:
        var(
          --elan-color-text-muted,
          #6f6267
        );
      font-size: 0.92rem;
      line-height: 1.65;
    }

    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 24px;
    }

    .confirm-button {
      --md-filled-button-container-shape:
        12px;

      --md-filled-button-container-color:
        var(
          --elan-color-error,
          #ba1a1a
        );

      --md-filled-button-label-text-color:
        #ffffff;
    }

    .confirm-button.primary {
      --md-filled-button-container-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    .cancel-button {
      --md-text-button-label-text-color:
        var(
          --elan-color-primary,
          #7b1e3a
        );
    }

    @media (max-width: 480px) {
      .backdrop {
        align-items: end;
        padding: 12px;
      }

      .dialog {
        border-radius: 20px 20px 14px 14px;
        padding: 20px;
      }

      .actions {
        flex-direction: column-reverse;
      }

      .actions > * {
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .backdrop {
        backdrop-filter: none;
      }
    }
  `;

  protected updated(
    changedProperties: Map<PropertyKey, unknown>,
  ): void {
    if (
      changedProperties.has('open') &&
      this.open
    ) {
      this.previouslyFocusedElement =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      queueMicrotask(() => {
        const confirmButton =
          this.renderRoot.querySelector<HTMLElement>(
            '.confirm-button',
          );

        confirmButton?.focus();
      });

      document.addEventListener(
        'keydown',
        this.handleDocumentKeyDown,
      );
    }

    if (
      changedProperties.has('open') &&
      !this.open
    ) {
      document.removeEventListener(
        'keydown',
        this.handleDocumentKeyDown,
      );

      this.previouslyFocusedElement?.focus();
      this.previouslyFocusedElement = null;
    }
  }

  disconnectedCallback(): void {
    document.removeEventListener(
      'keydown',
      this.handleDocumentKeyDown,
    );

    super.disconnectedCallback();
  }

  render() {
    if (!this.open) {
      return nothing;
    }

    return html`
      <div
        class="backdrop"
        @mousedown=${this.handleBackdropMouseDown}
      >
        <section
          class="dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-heading"
          aria-describedby="confirm-dialog-description"
          @mousedown=${(
            event: MouseEvent,
          ) => event.stopPropagation()}
        >
          <div
            class=${`icon ${
              this.tone === 'primary'
                ? 'primary'
                : ''
            }`}
            aria-hidden="true"
          >
            ${this.tone === 'danger'
              ? '!'
              : '?'}
          </div>

          <h2
            id="confirm-dialog-heading"
            class="heading"
          >
            ${this.heading}
          </h2>

          <p
            id="confirm-dialog-description"
            class="description"
          >
            ${this.description}
          </p>

          <div class="actions">
            <md-text-button
              class="cancel-button"
              ?disabled=${this.busy}
              @click=${this.cancel}
            >
              ${this.cancelLabel}
            </md-text-button>

            <md-filled-button
              class=${`confirm-button ${
                this.tone === 'primary'
                  ? 'primary'
                  : ''
              }`}
              ?disabled=${this.busy}
              @click=${this.confirm}
            >
              ${this.busy
                ? 'Please wait...'
                : this.confirmLabel}
            </md-filled-button>
          </div>
        </section>
      </div>
    `;
  }

  private confirm(): void {
    if (this.busy) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<ConfirmDialogConfirmedDetail>(
        'elan:confirm',
        {
          detail: {
            action: this.action,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private cancel(): void {
    if (this.busy) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<ConfirmDialogCancelledDetail>(
        'elan:cancel',
        {
          detail: {
            action: this.action,
          },
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleBackdropMouseDown(): void {
    this.cancel();
  }

  private handleDocumentKeyDown = (
    event: KeyboardEvent,
  ): void => {
    if (!this.open) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.cancel();
    }

    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>(
        'button, md-text-button, md-filled-button, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(
      (element) =>
        !element.hasAttribute('disabled'),
    );

    if (focusableElements.length === 0) {
      return;
    }

    const firstElement =
      focusableElements[0];

    const lastElement =
      focusableElements[
        focusableElements.length - 1
      ];

    if (
      event.shiftKey &&
      document.activeElement === firstElement
    ) {
      event.preventDefault();
      lastElement.focus();
    } else if (
      !event.shiftKey &&
      document.activeElement === lastElement
    ) {
      event.preventDefault();
      firstElement.focus();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-confirm-dialog':
      ElanConfirmDialog;
  }
}