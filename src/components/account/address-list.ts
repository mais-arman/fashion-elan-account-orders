import {
  LitElement,
  css,
  html,
  nothing,
} from 'lit';

import {
  customElement,
  property,
  query,
  state,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/dialog/dialog.js';
import '@material/web/icon/icon.js';

import type {
  Address,
  AddressInput,
} from '../../models/address.model';

import {
  ProfileError,
  profileService,
} from '../../services/profile.service';

import '../shared/elan-empty-state';
import '../shared/elan-section-header';
import './address-card';
import './address-form-dialog';

type AddressFormDialogElement =
  HTMLElement & {
    open: (address?: Address | null) => void;
  };

type MaterialDialogElement = HTMLElement & {
  show: () => void;
  close: () => void;
};

type AddressFormSubmittedDetail = {
  mode: 'create' | 'edit';
  addressId: string | null;
  input: AddressInput;
};

type AddressRequestedDetail = {
  address: Address;
  addressId: string;
};

@customElement('elan-address-list')
export class ElanAddressList extends LitElement {
  @property({ attribute: false })
  addresses: Address[] = [];

  @state()
  private message = '';

  @state()
  private errorMessage = '';

  @state()
  private pendingDeleteAddress:
    | Address
    | null = null;

  @query('elan-address-form-dialog')
  private formDialog:
    | AddressFormDialogElement
    | undefined;

  @query('#delete-dialog')
  private deleteDialog:
    | MaterialDialogElement
    | undefined;

  static styles = css`
    :host {
      display: block;
    }

    .addresses-header {
      margin-bottom: 22px;
    }

    .addresses-grid {
      display: grid;
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .message {
      margin-bottom: 18px;
      padding: 14px 16px;
      border-radius: 12px;
      font-size: 0.88rem;
      line-height: 1.5;
    }

    .message.success {
      background: rgb(42 112 72 / 10%);
      color: #25643e;
    }

    .message.error {
      background: rgb(186 26 26 / 9%);
      color:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    md-filled-button,
    md-text-button {
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-color-on-primary: #ffffff;
      --md-sys-shape-corner-full: 12px;
    }

    #delete-dialog {
      --md-dialog-container-shape: 20px;
      --md-dialog-container-color:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      max-width: min(460px, calc(100vw - 32px));
    }

    .delete-copy {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      line-height: 1.6;
    }

    .delete-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }

    .danger-button {
      --md-sys-color-primary:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    @media (max-width: 760px) {
      .addresses-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `;

  private openCreateDialog(): void {
    this.clearMessages();
    this.formDialog?.open(null);
  }

  private handleEditRequested(
    event: CustomEvent<AddressRequestedDetail>,
  ): void {
    event.stopPropagation();
    this.clearMessages();
    this.formDialog?.open(event.detail.address);
  }

  private handleDeleteRequested(
    event: CustomEvent<AddressRequestedDetail>,
  ): void {
    event.stopPropagation();

    this.clearMessages();
    this.pendingDeleteAddress =
      event.detail.address;

    this.deleteDialog?.show();
  }

  private handleDefaultRequested(
    event: CustomEvent<AddressRequestedDetail>,
  ): void {
    event.stopPropagation();

    try {
      profileService.setDefaultAddress(
        event.detail.addressId,
      );

      this.message =
        'Default address updated successfully.';

      this.errorMessage = '';
      this.refreshAddresses();
    } catch (error: unknown) {
      this.handleError(
        error,
        'Unable to update the default address.',
      );
    }
  }

  private handleFormSubmitted(
    event: CustomEvent<AddressFormSubmittedDetail>,
  ): void {
    event.stopPropagation();

    const { mode, addressId, input } =
      event.detail;

    try {
      if (mode === 'edit' && addressId) {
        profileService.updateAddress(
          addressId,
          input,
        );

        this.message =
          'Address updated successfully.';
      } else {
        profileService.addAddress(input);

        this.message =
          'Address added successfully.';
      }

      this.errorMessage = '';
      this.refreshAddresses();
    } catch (error: unknown) {
      this.handleError(
        error,
        mode === 'edit'
          ? 'Unable to update the address.'
          : 'Unable to add the address.',
      );
    }
  }

  private confirmDelete(): void {
    const address =
      this.pendingDeleteAddress;

    if (!address) {
      return;
    }

    try {
      profileService.removeAddress(
        address.id,
      );

      this.message =
        'Address removed successfully.';

      this.errorMessage = '';
      this.pendingDeleteAddress = null;
      this.deleteDialog?.close();
      this.refreshAddresses();
    } catch (error: unknown) {
      this.handleError(
        error,
        'Unable to remove the address.',
      );
    }
  }

  private cancelDelete(): void {
    this.pendingDeleteAddress = null;
    this.deleteDialog?.close();
  }

  private refreshAddresses(): void {
    const profile = profileService.getProfile();

    this.addresses = [...profile.addresses];

    this.dispatchEvent(
      new CustomEvent('elan:profile-updated', {
        detail: {
          profile,
          updatedFields: ['addresses'],
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private clearMessages(): void {
    this.message = '';
    this.errorMessage = '';
  }

  private handleError(
    error: unknown,
    fallbackMessage: string,
  ): void {
    this.message = '';

    this.errorMessage =
      error instanceof ProfileError
        ? error.message
        : fallbackMessage;
  }

  render() {
    return html`
      <section aria-label="Saved addresses">
        <div class="addresses-header">
          <elan-section-header
            heading="Saved addresses"
            description="Manage the addresses you use for deliveries and checkout."
            eyebrow="Delivery"
            .headingLevel=${2}
          >
            <md-filled-button
              slot="actions"
              @click=${this.openCreateDialog}
            >
              <md-icon slot="icon">
                add_location_alt
              </md-icon>

              Add address
            </md-filled-button>
          </elan-section-header>
        </div>

        ${this.message
          ? html`
              <div
                class="message success"
                role="status"
                aria-live="polite"
              >
                ${this.message}
              </div>
            `
          : nothing}

        ${this.errorMessage
          ? html`
              <div
                class="message error"
                role="alert"
              >
                ${this.errorMessage}
              </div>
            `
          : nothing}

        ${this.addresses.length === 0
          ? html`
              <elan-empty-state
                icon="location_off"
                heading="No saved addresses"
                description="Add your first delivery address to make checkout faster."
                compact
              >
                <md-filled-button
                  slot="actions"
                  @click=${this.openCreateDialog}
                >
                  <md-icon slot="icon">
                    add
                  </md-icon>

                  Add your first address
                </md-filled-button>
              </elan-empty-state>
            `
          : html`
              <div class="addresses-grid">
                ${this.addresses.map(
                  (address) => html`
                    <elan-address-card
                      .address=${address}
                      @elan:address-edit-requested=${
                        this.handleEditRequested
                      }
                      @elan:address-delete-requested=${
                        this.handleDeleteRequested
                      }
                      @elan:address-default-requested=${
                        this.handleDefaultRequested
                      }
                    ></elan-address-card>
                  `,
                )}
              </div>
            `}
      </section>

      <elan-address-form-dialog
        @elan:address-form-submitted=${
          this.handleFormSubmitted
        }
      ></elan-address-form-dialog>

      <md-dialog id="delete-dialog">
        <div slot="headline">
          Delete address?
        </div>

        <div slot="content">
          <p class="delete-copy">
            Are you sure you want to remove
            <strong>
              ${this.pendingDeleteAddress?.label ??
              'this address'}
            </strong>?
            This action cannot be undone.
          </p>
        </div>

        <div slot="actions" class="delete-actions">
          <md-text-button
            @click=${this.cancelDelete}
          >
            Cancel
          </md-text-button>

          <md-filled-button
            class="danger-button"
            @click=${this.confirmDelete}
          >
            Delete address
          </md-filled-button>
        </div>
      </md-dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-address-list': ElanAddressList;
  }
}