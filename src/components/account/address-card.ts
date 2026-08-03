import { LitElement, css, html } from 'lit';
import {
  customElement,
  property,
} from 'lit/decorators.js';

import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';

import type { Address } from '../../models/address.model';

import '../shared/elan-status-chip';

@customElement('elan-address-card')
export class ElanAddressCard extends LitElement {
  @property({ attribute: false })
  address: Address | null = null;

  static styles = css`
    :host {
      display: block;
    }

    .address-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 18px;
      height: 100%;
      padding: 20px;
      border: 1px solid rgb(33 26 29 / 10%);
      border-radius: 16px;
      background:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      box-sizing: border-box;
    }

    .address-card.default {
      border-color: rgb(123 30 58 / 32%);
      box-shadow: 0 8px 24px rgb(123 30 58 / 8%);
    }

    .card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .title-group {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      min-width: 0;
    }

    .icon-container {
      display: grid;
      flex-shrink: 0;
      width: 42px;
      height: 42px;
      place-items: center;
      border-radius: 12px;
      background: rgb(123 30 58 / 9%);
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .icon-container md-icon {
      font-size: 22px;
    }

    .address-heading {
      min-width: 0;
    }

    .address-label {
      overflow: hidden;
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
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
          var(--color-text-muted, #6f6267)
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
          var(--color-text-muted, #6f6267)
        );
      --md-icon-button-hover-icon-color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .recipient {
      margin: 0;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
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
          var(--color-text-muted, #6f6267)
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
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .phone md-icon {
      font-size: 18px;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .notes {
      margin: 0;
      padding: 12px;
      border-radius: 10px;
      background: rgb(111 98 103 / 7%);
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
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
      padding-top: 14px;
      border-top: 1px solid rgb(33 26 29 / 7%);
    }

    md-text-button {
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-shape-corner-full: 10px;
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

  private get icon(): string {
    switch (this.address?.type) {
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
    if (!this.address) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent(eventName, {
        detail: {
          address: this.address,
          addressId: this.address.id,
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private handleEdit(): void {
    this.dispatchAddressEvent(
      'elan:address-edit-requested',
    );
  }

  private handleDelete(): void {
    this.dispatchAddressEvent(
      'elan:address-delete-requested',
    );
  }

  private handleSetDefault(): void {
    this.dispatchAddressEvent(
      'elan:address-default-requested',
    );
  }

  render() {
    if (!this.address) {
      return html``;
    }

    const address = this.address;

    return html`
      <article
        class=${`address-card${
          address.isDefault ? ' default' : ''
        }`}
        aria-label=${`${address.label} address`}
      >
        <div class="card-header">
          <div class="title-group">
            <div
              class="icon-container"
              aria-hidden="true"
            >
              <md-icon>${this.icon}</md-icon>
            </div>

            <div class="address-heading">
              <h3 class="address-label">
                ${address.label}
              </h3>

              <p class="address-type">
                ${address.type} address
              </p>
            </div>
          </div>

          <div
            class="actions-menu"
            aria-label="Address actions"
          >
            <md-icon-button
              aria-label=${`Edit ${address.label}`}
              @click=${this.handleEdit}
            >
              <md-icon>edit</md-icon>
            </md-icon-button>

            <md-icon-button
              aria-label=${`Delete ${address.label}`}
              @click=${this.handleDelete}
            >
              <md-icon>delete</md-icon>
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
              ? html`<br />${address.building}`
              : ''}

            <br />

            ${address.city},
            ${address.country}

            ${address.postalCode
              ? html` ${address.postalCode}`
              : ''}
          </p>
        </div>

        ${address.phone
          ? html`
              <p class="phone">
                <md-icon aria-hidden="true">
                  call
                </md-icon>

                <span>${address.phone}</span>
              </p>
            `
          : ''}

        ${address.notes
          ? html`
              <p class="notes">
                ${address.notes}
              </p>
            `
          : ''}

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
                  @click=${this.handleSetDefault}
                >
                  Set as default
                </md-text-button>
              `}
        </footer>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-address-card': ElanAddressCard;
  }
}