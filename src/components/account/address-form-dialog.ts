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
import '@material/web/checkbox/checkbox.js';
import '@material/web/dialog/dialog.js';
import '@material/web/icon/icon.js';
import '@material/web/select/outlined-select.js';
import '@material/web/select/select-option.js';
import '@material/web/textfield/outlined-text-field.js';

import type {
  Address,
  AddressInput,
  AddressType,
} from '../../models/address.model';

type MaterialValueField = HTMLElement & {
  value: string;
};

type MaterialCheckedField = HTMLElement & {
  checked: boolean;
};

type MaterialDialogElement = HTMLElement & {
  show: () => void;
  close: () => void;
};

type AddressFormField =
  | 'label'
  | 'type'
  | 'recipientName'
  | 'phone'
  | 'country'
  | 'city'
  | 'street'
  | 'building'
  | 'postalCode'
  | 'notes';

type AddressFormErrors = Partial<
  Record<AddressFormField, string>
>;

const EMPTY_ADDRESS: AddressInput = {
  label: '',
  type: 'home',
  recipientName: '',
  phone: '',
  country: '',
  city: '',
  street: '',
  building: '',
  postalCode: '',
  notes: '',
  isDefault: false,
};

@customElement('elan-address-form-dialog')
export class ElanAddressFormDialog extends LitElement {
  @property({ attribute: false })
  address: Address | null = null;

  @state()
  private values: AddressInput = {
    ...EMPTY_ADDRESS,
  };

  @state()
  private errors: AddressFormErrors = {};

  @state()
  private isSaving = false;

  @query('md-dialog')
  private dialogElement:
    | MaterialDialogElement
    | undefined;

  static styles = css`
    md-dialog {
      --md-dialog-container-shape: 20px;
      --md-dialog-container-color:
        var(
          --elan-color-surface,
          var(--color-surface, #ffffff)
        );
      --md-dialog-headline-color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      --md-dialog-supporting-text-color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      max-width: min(760px, calc(100vw - 32px));
    }

    .dialog-header {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    .dialog-icon {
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

    .dialog-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      line-height: 1.3;
    }

    .dialog-description {
      margin: 5px 0 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.86rem;
      line-height: 1.5;
    }

    form {
      padding-block: 4px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }

    .full-width {
      grid-column: 1 / -1;
    }

    md-outlined-text-field,
    md-outlined-select {
      width: 100%;
      --md-outlined-text-field-container-shape: 12px;
      --md-outlined-select-text-field-container-shape: 12px;
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      --md-sys-color-error:
        var(
          --elan-color-error,
          var(--color-error, #ba1a1a)
        );
    }

    .default-option {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
      border-radius: 12px;
      background: rgb(123 30 58 / 6%);
    }

    md-checkbox {
      flex-shrink: 0;
      --md-sys-color-primary:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .default-copy {
      cursor: pointer;
    }

    .default-title {
      display: block;
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      font-size: 0.9rem;
      font-weight: 600;
      line-height: 1.4;
    }

    .default-description {
      display: block;
      margin-top: 3px;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.78rem;
      line-height: 1.45;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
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

    @media (max-width: 620px) {
      .form-grid {
        grid-template-columns: minmax(0, 1fr);
      }

      .full-width {
        grid-column: auto;
      }

      .dialog-actions {
        flex-direction: column-reverse;
      }

      md-filled-button,
      md-text-button {
        width: 100%;
      }
    }
  `;

  open(address: Address | null = null): void {
    this.address = address;

    this.values = address
      ? {
          label: address.label,
          type: address.type,
          recipientName: address.recipientName,
          phone: address.phone,
          country: address.country,
          city: address.city,
          street: address.street,
          building: address.building,
          postalCode: address.postalCode,
          notes: address.notes,
          isDefault: address.isDefault,
        }
      : {
          ...EMPTY_ADDRESS,
        };

    this.errors = {};
    this.isSaving = false;

    void this.updateComplete.then(() => {
      this.dialogElement?.show();
    });
  }

  close(): void {
    this.dialogElement?.close();
  }

  private getFieldValue(event: Event): string {
    const field =
      event.currentTarget as MaterialValueField | null;

    return field?.value ?? '';
  }

  private updateField(
    field: AddressFormField,
    event: Event,
  ): void {
    const value = this.getFieldValue(event);

    this.values = {
      ...this.values,
      [field]: value,
    };

    if (this.errors[field]) {
      const updatedErrors = {
        ...this.errors,
      };

      delete updatedErrors[field];
      this.errors = updatedErrors;
    }
  }

  private updateType(event: Event): void {
    const value = this.getFieldValue(
      event,
    ) as AddressType;

    this.values = {
      ...this.values,
      type: value,
    };
  }

  private updateDefault(event: Event): void {
    const field =
      event.currentTarget as
        | MaterialCheckedField
        | null;

    this.values = {
      ...this.values,
      isDefault: field?.checked ?? false,
    };
  }

  private validate(): boolean {
    const errors: AddressFormErrors = {};

    if (!this.values.label.trim()) {
      errors.label = 'Address label is required.';
    }

    if (!this.values.recipientName.trim()) {
      errors.recipientName =
        'Recipient name is required.';
    }

    if (!this.values.country.trim()) {
      errors.country = 'Country is required.';
    }

    if (!this.values.city.trim()) {
      errors.city = 'City is required.';
    }

    if (!this.values.street.trim()) {
      errors.street =
        'Street address is required.';
    }

    const phone = this.values.phone.trim();

    if (
      phone &&
      !/^\+?[0-9\s\-()]{7,20}$/.test(phone)
    ) {
      errors.phone =
        'Enter a valid phone number.';
    }

    this.errors = errors;

    return Object.keys(errors).length === 0;
  }

  private handleSubmit(
    event: SubmitEvent,
  ): void {
    event.preventDefault();

    if (this.isSaving || !this.validate()) {
      return;
    }

    this.isSaving = true;

    const normalizedInput: AddressInput = {
      label: this.values.label.trim(),
      type: this.values.type,
      recipientName:
        this.values.recipientName.trim(),
      phone: this.values.phone.trim(),
      country: this.values.country.trim(),
      city: this.values.city.trim(),
      street: this.values.street.trim(),
      building: this.values.building.trim(),
      postalCode:
        this.values.postalCode.trim(),
      notes: this.values.notes.trim(),
      isDefault: this.values.isDefault,
    };

    this.dispatchEvent(
      new CustomEvent('elan:address-form-submitted', {
        detail: {
          mode: this.address ? 'edit' : 'create',
          addressId: this.address?.id ?? null,
          input: normalizedInput,
        },
        bubbles: true,
        composed: true,
      }),
    );

    this.isSaving = false;
    this.close();
  }

  private handleCancel(): void {
    this.close();
  }

  render() {
    const isEditing = Boolean(this.address);

    return html`
      <md-dialog>
        <div slot="headline" class="dialog-header">
          <div
            class="dialog-icon"
            aria-hidden="true"
          >
            <md-icon>
              ${isEditing
                ? 'edit_location_alt'
                : 'add_location_alt'}
            </md-icon>
          </div>

          <div>
            <h2 class="dialog-title">
              ${isEditing
                ? 'Edit address'
                : 'Add new address'}
            </h2>

            <p class="dialog-description">
              ${isEditing
                ? 'Update your delivery information.'
                : 'Save a delivery address for faster checkout.'}
            </p>
          </div>
        </div>

        <form
          id="address-form"
          slot="content"
          novalidate
          @submit=${this.handleSubmit}
        >
          <div class="form-grid">
            <md-outlined-text-field
              label="Address label"
              placeholder="Home, Work..."
              required
              .value=${this.values.label}
              .error=${Boolean(
                this.errors.label,
              )}
              .errorText=${this.errors.label ?? ''}
              @input=${(event: Event) =>
                this.updateField('label', event)}
            ></md-outlined-text-field>

            <md-outlined-select
              label="Address type"
              .value=${this.values.type}
              @change=${this.updateType}
            >
              <md-select-option value="home">
                <div slot="headline">Home</div>
              </md-select-option>

              <md-select-option value="work">
                <div slot="headline">Work</div>
              </md-select-option>

              <md-select-option value="other">
                <div slot="headline">Other</div>
              </md-select-option>
            </md-outlined-select>

            <md-outlined-text-field
              class="full-width"
              label="Recipient name"
              autocomplete="name"
              required
              .value=${this.values.recipientName}
              .error=${Boolean(
                this.errors.recipientName,
              )}
              .errorText=${
                this.errors.recipientName ?? ''
              }
              @input=${(event: Event) =>
                this.updateField(
                  'recipientName',
                  event,
                )}
            ></md-outlined-text-field>

            <md-outlined-text-field
              label="Phone number"
              type="tel"
              autocomplete="tel"
              .value=${this.values.phone}
              .error=${Boolean(
                this.errors.phone,
              )}
              .errorText=${this.errors.phone ?? ''}
              @input=${(event: Event) =>
                this.updateField('phone', event)}
            ></md-outlined-text-field>

            <md-outlined-text-field
              label="Country"
              autocomplete="country-name"
              required
              .value=${this.values.country}
              .error=${Boolean(
                this.errors.country,
              )}
              .errorText=${
                this.errors.country ?? ''
              }
              @input=${(event: Event) =>
                this.updateField('country', event)}
            ></md-outlined-text-field>

            <md-outlined-text-field
              label="City"
              autocomplete="address-level2"
              required
              .value=${this.values.city}
              .error=${Boolean(
                this.errors.city,
              )}
              .errorText=${this.errors.city ?? ''}
              @input=${(event: Event) =>
                this.updateField('city', event)}
            ></md-outlined-text-field>

            <md-outlined-text-field
              class="full-width"
              label="Street address"
              autocomplete="street-address"
              required
              .value=${this.values.street}
              .error=${Boolean(
                this.errors.street,
              )}
              .errorText=${this.errors.street ?? ''}
              @input=${(event: Event) =>
                this.updateField('street', event)}
            ></md-outlined-text-field>

            <md-outlined-text-field
              label="Building / apartment"
              autocomplete="address-line2"
              .value=${this.values.building}
              @input=${(event: Event) =>
                this.updateField(
                  'building',
                  event,
                )}
            ></md-outlined-text-field>

            <md-outlined-text-field
              label="Postal code"
              autocomplete="postal-code"
              .value=${this.values.postalCode}
              @input=${(event: Event) =>
                this.updateField(
                  'postalCode',
                  event,
                )}
            ></md-outlined-text-field>

            <md-outlined-text-field
              class="full-width"
              label="Delivery notes"
              type="textarea"
              rows="3"
              .value=${this.values.notes}
              @input=${(event: Event) =>
                this.updateField('notes', event)}
            ></md-outlined-text-field>

            <div class="default-option full-width">
              <md-checkbox
                id="default-address"
                .checked=${this.values.isDefault}
                @change=${this.updateDefault}
              ></md-checkbox>

              <label
                class="default-copy"
                for="default-address"
              >
                <span class="default-title">
                  Set as default address
                </span>

                <span class="default-description">
                  This address will be selected
                  automatically during checkout.
                </span>
              </label>
            </div>
          </div>
        </form>

        <div slot="actions" class="dialog-actions">
          <md-text-button
            type="button"
            ?disabled=${this.isSaving}
            @click=${this.handleCancel}
          >
            Cancel
          </md-text-button>

          <md-filled-button
            form="address-form"
            type="submit"
            ?disabled=${this.isSaving}
          >
            <md-icon slot="icon">
              ${isEditing ? 'save' : 'add'}
            </md-icon>

            ${isEditing
              ? 'Save address'
              : 'Add address'}
          </md-filled-button>
        </div>

        ${nothing}
      </md-dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-address-form-dialog':
      ElanAddressFormDialog;
  }
}