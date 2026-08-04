import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
  state,
} from 'lit/decorators.js';

import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';

import type {
  Address,
} from '../../models/address.model';

import '../shared/elan-confirm-dialog';
import '../shared/elan-status-chip';

@customElement('elan-address-card')
export class ElanAddressCard extends LitElement {
  @property({ attribute: false })
  address: Address | null = null;

  @property({ type: Boolean })
  busy = false;

  @state()
  private deleteDialogOpen = false;

  static styles = css`
    :host {
      display: block;
    }

    * {
      box-sizing: border-box;
    }

    .address-card {
      position: relative;
      display: flex;
      height: 100%;
      flex-direction: column;
      gap: 18px;
      border: 1px solid
        rgb(33 26 29 / 10%);
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          var(
            --color-surface,
            #ffffff
          )
        );
      padding: 20px;
    }

    .address-card.default {
      border-color:
        rgb(123 30 58 / 32%);
      box-shadow:
        0 8px 24px
        rgb(123 30 58 / 8%);
    }

    .address-card.busy {
      pointer-events: none;
      opacity: 0.68;
    }

    .card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .title-group {
      display: flex;
      min-width: 0;
      align-items: flex-start;
      gap: 12px;
    }

    .icon-container {
      display: grid;
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      place-items: center;
      border-radius: 12px;
      background:
        rgb(123 30 58 / 9%);
      color:
        var(
          --elan-color-primary,
          var(
            --color-primary,
            #7b1e3a
          )
        );
    }

    .icon-container md-icon {
      font-size: 22px;
    }

    .address-heading {
      min-width: 0;
    }

    .address-label {
      margin: 0;
      overflow: hidden;
      color:
        var(
          --elan-color-text,
          var(
            --color-text,
            #211a1d
          )
        );
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.35;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .address-type {
      margin: 4px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(
            --color-text-muted,
            #6f6267
          )
        );
      font-size: 0.8rem;
      line-height: 1.4;
      text-transform: capitalize;
    }

    .actions-menu {
      display: flex;
      flex-shrink: 0;
      gap: 2px;
    }

    md-icon-button {
      --md-icon-button-icon-color:
        var(
          --elan-color-text-muted,
          var(
            --color-text-muted,
            #6f6267
          )
        );

      --md-icon-button-hover-icon-color:
        var(
          --elan-color-primary,
          var(
            --color-primary,
            #7b1e3a
          )
        );
    }

    .delete-button {
      --md-icon-button-hover-icon-color:
        var(
          --elan-color-error,
          #ba1a1a
        );

      --md-icon-button-pressed-icon-color:
        var(
          --elan-color-error,
          #ba1a1a
        );
    }

    .recipient {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(
            --color-text,
            #211a1d
          )
        );
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.45;
    }

    .address-lines {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(
            --color-text-muted,
            #6f6267
          )
        );
      font-size: 0.88rem;
      line-height: 1.65;
    }

    .phone {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(
            --color-text-muted,
            #6f6267
          )
        );
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .phone md-icon {
      color:
        var(
          --elan-color-primary,
          var(
            --color-primary,
            #7b1e3a
          )
        );
      font-size: 18px;
    }

    .notes {
      margin: 0;
      border-radius: 10px;
      background:
        rgb(111 98 103 / 7%);
      padding: 12px;
      color:
        var(
          --elan-color-text-muted,
          var(
            --color-text-muted,
            #6f6267
          )
        );
      font-size: 0.8rem;
      line-height: 1.5;
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: auto;
      border-top: 1px solid
        rgb(33 26 29 / 7%);
      padding-top: 14px;
    }

    md-text-button {
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(
            --color-primary,
            #7b1e3a
          )
        );

      --md-sys-shape-corner-full:
        10px;
    }

    @media (max-width: 480px) {
      .address-card {
        padding: 16px;
      }

      .card-footer {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `;

  render() {
    if (!this.address) {
      return nothing;
    }

    const address =
      this.address;

    return html`
      <article
        class=${`address-card ${
          address.isDefault
            ? 'default'
            : ''
        } ${
          this.busy
            ? 'busy'
            : ''
        }`}
        aria-label=${`${address.label} address`}
        aria-busy=${String(this.busy)}
      >
        <div class="card-header">
          <div class="title-group">
            <div
              class="icon-container"
              aria-hidden="true"
            >
              <md-icon>
                ${this.icon}
              </md-icon>
            </div>

            <div class="address-heading">
              <h3 class="address-label">
                ${address.label}
              </h3>

              <p class="address-type">
                ${address.type}
                address
              </p>
            </div>
          </div>

          <div
            class="actions-menu"
            aria-label="Address actions"
          >
            <md-icon-button
              aria-label=${`Edit ${address.label}`}
              title=${`Edit ${address.label}`}
              ?disabled=${this.busy}
              @click=${this.handleEdit}
            >
              <md-icon>
                edit
              </md-icon>
            </md-icon-button>

            <md-icon-button
              class="delete-button"
              aria-label=${`Delete ${address.label}`}
              title=${`Delete ${address.label}`}
              ?disabled=${this.busy}
              @click=${this.requestDelete}
            >
              <md-icon>
                delete
              </md-icon>
            </md-icon-button>
          </div>
        </div>

        <div>
          <p class="recipient">
            ${address.recipientName}
          </p>

          <p class="address-lines">
            ${address.street}

            ${address.building
              ? html`
                  <br />
                  ${address.building}
                `
              : nothing}

            <br />

            ${address.city},
            ${address.country}

            ${address.postalCode
              ? html`
                  ${address.postalCode}
                `
              : nothing}
          </p>
        </div>

        ${address.phone
          ? html`
              <p class="phone">
                <md-icon
                  aria-hidden="true"
                >
                  call
                </md-icon>

                <span>
                  ${address.phone}
                </span>
              </p>
            `
          : nothing}

        ${address.notes
          ? html`
              <p class="notes">
                ${address.notes}
              </p>
            `
          : nothing}

        <footer class="card-footer">
          ${address.isDefault
            ? html`
                <elan-status-chip
                  label="Default address"
                  tone="success"
                  icon="check_circle"
                ></elan-status-chip>
              `
            : html`
                <md-text-button
                  ?disabled=${this.busy}
                  @click=${this.handleSetDefault}
                >
                  Set as default
                </md-text-button>
              `}
        </footer>
      </article>

      <elan-confirm-dialog
        .open=${this.deleteDialogOpen}
        heading="Delete address?"
        description=${`“${address.label}” will be permanently removed from your saved addresses.`}
        confirmLabel="Delete address"
        cancelLabel="Keep address"
        action="delete-address"
        tone="danger"
        .busy=${this.busy}
        @elan:confirm=${this.confirmDelete}
        @elan:cancel=${this.cancelDelete}
      ></elan-confirm-dialog>
    `;
  }

  private get icon(): string {
    switch (
      this.address?.type
    ) {
      case 'work':
        return 'business';

      case 'other':
        return 'location_on';

      case 'home':
      default:
        return 'home';
    }
  }

  private dispatchAddressEvent(
    eventName:
      | 'elan:address-edit-requested'
      | 'elan:address-delete-requested'
      | 'elan:address-default-requested',
  ): void {
    if (
      !this.address ||
      this.busy
    ) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent(
        eventName,
        {
          detail: {
            address:
              this.address,

            addressId:
              this.address.id,
          },

          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private handleEdit(): void {
    this.dispatchAddressEvent(
      'elan:address-edit-requested',
    );
  }

  private requestDelete(): void {
    if (this.busy) {
      return;
    }

    this.deleteDialogOpen = true;
  }

  private confirmDelete(): void {
    this.deleteDialogOpen = false;

    this.dispatchAddressEvent(
      'elan:address-delete-requested',
    );
  }

  private cancelDelete(): void {
    this.deleteDialogOpen = false;
  }

  private handleSetDefault(): void {
    this.dispatchAddressEvent(
      'elan:address-default-requested',
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-address-card':
      ElanAddressCard;
  }
}