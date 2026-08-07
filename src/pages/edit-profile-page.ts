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

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';
import '@material/web/textfield/outlined-text-field.js';

import '../components/account/account-layout';
import '../components/account/address-list';
import '../components/shared/elan-avatar';
import '../components/shared/elan-loading-state';
import '../components/shared/elan-page-container';
import '../components/shared/elan-section-header';
import '../components/shared/elan-surface-card';

import type {
  CustomerProfile,
  EditableCustomerProfile,
} from '../models/profile.model';

import {
  ProfileError,
  profileService,
} from '../services/profile.service';

import {
  type ProfileFieldName,
  type ProfileFormValues,
  type ProfileValidationErrors,
  validateProfileForm,
} from '../utils/profile-validation';

type MaterialValueField = HTMLElement & {
  value: string;
};

@customElement('elan-edit-profile-page')
export class ElanEditProfilePage extends LitElement {
  @property({
    type: String,
  })
  route = '';

  @state()
  private profile: CustomerProfile | null = null;

  @state()
  private formValues: ProfileFormValues = {
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    avatarUrl: '',
  };

  @state()
  private validationErrors:
    ProfileValidationErrors = {};

  @state()
  private isLoading = true;

  @state()
  private isSaving = false;

  @state()
  private successMessage = '';

  @state()
  private errorMessage = '';

  static styles = css`
    :host {
      display: block;
      min-height: 100%;
      background:
        var(
          --elan-color-background,
          var(--color-background, #fff9f6)
        );
      color:
        var(
          --elan-color-text,
          var(--color-text, #211a1d)
        );
      box-sizing: border-box;
    }

    .page-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-layout {
      display: grid;
      grid-template-columns:
        minmax(0, 1fr) 240px;
      align-items: start;
      gap: 32px;
      margin-top: 28px;
    }

    .form-fields {
      display: grid;
      grid-template-columns:
        repeat(2, minmax(0, 1fr));
      gap: 20px;
    }

    .full-width {
      grid-column: 1 / -1;
    }

    md-outlined-text-field {
      width: 100%;
      --md-outlined-text-field-container-shape:
        12px;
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

    .avatar-panel {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 24px;
      border: 1px solid rgb(33 26 29 / 8%);
      border-radius: 16px;
      background: rgb(255 249 246 / 60%);
      text-align: center;
    }

    .avatar-title {
      margin: 0;
      font-size: 0.95rem;
      font-weight: 700;
    }

    .avatar-description {
      margin: 0;
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.8rem;
      line-height: 1.5;
    }

    .email-notice {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 16px;
      border-radius: 12px;
      background: rgb(123 30 58 / 7%);
      color:
        var(
          --elan-color-text-muted,
          var(--color-text-muted, #6f6267)
        );
      font-size: 0.88rem;
      line-height: 1.5;
    }

    .email-notice md-icon {
      flex-shrink: 0;
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
    }

    .message {
      margin-top: 20px;
      padding: 14px 16px;
      border-radius: 12px;
      font-size: 0.9rem;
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

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid rgb(33 26 29 / 8%);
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

    @media (max-width: 860px) {
      .form-layout {
        grid-template-columns: minmax(0, 1fr);
      }

      .avatar-panel {
        grid-row: 1;
      }
    }

    @media (max-width: 620px) {
      .form-fields {
        grid-template-columns: minmax(0, 1fr);
      }

      .full-width {
        grid-column: auto;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      md-filled-button,
      md-text-button {
        width: 100%;
      }
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this.loadProfile();
  }

  private loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const profile =
        profileService.getProfile();

      this.profile = profile;

      this.formValues = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        dateOfBirth: profile.dateOfBirth,
        avatarUrl: profile.avatarUrl,
      };
    } catch (error: unknown) {
      this.errorMessage =
        error instanceof ProfileError
          ? error.message
          : 'Unable to load your profile.';
    } finally {
      this.isLoading = false;
    }
  }

  private getFieldValue(
    event: Event,
  ): string {
    const field =
      event.currentTarget as
        | MaterialValueField
        | null;

    return field?.value ?? '';
  }

  private updateField(
    fieldName: ProfileFieldName,
    event: Event,
  ): void {
    const value =
      this.getFieldValue(event);

    this.formValues = {
      ...this.formValues,
      [fieldName]: value,
    };

    if (
      this.validationErrors[fieldName]
    ) {
      const updatedErrors = {
        ...this.validationErrors,
      };

      delete updatedErrors[fieldName];

      this.validationErrors =
        updatedErrors;
    }

    this.successMessage = '';
    this.errorMessage = '';
  }

  private handleSubmit(
    event: SubmitEvent,
  ): void {
    event.preventDefault();

    if (this.isSaving) {
      return;
    }

    const validationResult =
      validateProfileForm(
        this.formValues,
      );

    this.validationErrors =
      validationResult.errors;

    if (!validationResult.isValid) {
      this.errorMessage =
        'Please correct the highlighted fields.';

      return;
    }

    this.isSaving = true;
    this.successMessage = '';
    this.errorMessage = '';

    try {
      const input:
        EditableCustomerProfile = {
          firstName:
            this.formValues.firstName.trim(),
          lastName:
            this.formValues.lastName.trim(),
          phone:
            this.formValues.phone.trim(),
          dateOfBirth:
            this.formValues.dateOfBirth.trim(),
          avatarUrl:
            this.formValues.avatarUrl.trim(),
        };

      const result =
        profileService.updateProfile(input);

      this.profile = result.profile;

      this.successMessage =
        result.updatedFields.length > 0
          ? 'Your profile has been updated successfully.'
          : 'No profile changes were detected.';

      this.dispatchEvent(
        new CustomEvent(
          'elan:profile-updated',
          {
            detail: {
              profile: result.profile,
              updatedFields:
                result.updatedFields,
            },
            bubbles: true,
            composed: true,
          },
        ),
      );
    } catch (error: unknown) {
      this.errorMessage =
        error instanceof ProfileError
          ? error.message
          : 'Unable to update your profile.';
    } finally {
      this.isSaving = false;
    }
  }

  private handleAddressProfileUpdated(
    event: CustomEvent<{
      profile: CustomerProfile;
      updatedFields: string[];
    }>,
  ): void {
    event.stopPropagation();

    this.profile =
      event.detail.profile;

    this.dispatchEvent(
      new CustomEvent(
        'elan:profile-updated',
        {
          detail: event.detail,
          bubbles: true,
          composed: true,
        },
      ),
    );
  }

  private get currentPath(): string {
    const providedRoute =
      this.route.trim();

    if (providedRoute) {
      return providedRoute;
    }

    return window.location.pathname;
  }

  private get accountBasePath(): string {
    return this.currentPath.startsWith(
      '/account',
    )
      ? '/account'
      : '';
  }

  private navigateToProfile(): void {
    this.dispatchEvent(
      new CustomEvent('elan:navigate', {
        detail: {
          path:
            `${this.accountBasePath}/profile`,
          replace: false,
          source: 'elan-account',
        },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  }

  private get displayName(): string {
    const fullName = [
      this.formValues.firstName,
      this.formValues.lastName,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    return fullName || 'ELAN Customer';
  }

  render() {
    if (this.isLoading) {
      return html`
        <elan-page-container size="wide">
          <elan-loading-state
            label="Loading your profile..."
          ></elan-loading-state>
        </elan-page-container>
      `;
    }

    return html`
      <elan-page-container size="wide">
        <elan-account-layout
          .currentPath=${this.currentPath}
          .basePath=${this.accountBasePath}
          .userName=${this.displayName}
          .userEmail=${
            this.profile?.email ?? ''
          }
          .avatarUrl=${
            this.formValues.avatarUrl
          }
        >
          <div class="page-content">
            <elan-surface-card
              padding="large"
              ariaLabel="Edit profile form"
            >
              <elan-section-header
                heading="Edit profile"
                description="Keep your personal information accurate and up to date."
                eyebrow="Account settings"
                .headingLevel=${1}
              ></elan-section-header>

              <form
                novalidate
                @submit=${this.handleSubmit}
              >
                <div class="form-layout">
                  <div class="form-fields">
                    <md-outlined-text-field
                      label="First name"
                      required
                      autocomplete="given-name"
                      .value=${
                        this.formValues
                          .firstName
                      }
                      .error=${Boolean(
                        this.validationErrors
                          .firstName,
                      )}
                      .errorText=${
                        this.validationErrors
                          .firstName ?? ''
                      }
                      @input=${
                        (event: Event) =>
                          this.updateField(
                            'firstName',
                            event,
                          )
                      }
                    ></md-outlined-text-field>

                    <md-outlined-text-field
                      label="Last name"
                      required
                      autocomplete="family-name"
                      .value=${
                        this.formValues
                          .lastName
                      }
                      .error=${Boolean(
                        this.validationErrors
                          .lastName,
                      )}
                      .errorText=${
                        this.validationErrors
                          .lastName ?? ''
                      }
                      @input=${
                        (event: Event) =>
                          this.updateField(
                            'lastName',
                            event,
                          )
                      }
                    ></md-outlined-text-field>

                    <md-outlined-text-field
                      label="Phone number"
                      type="tel"
                      autocomplete="tel"
                      .value=${
                        this.formValues.phone
                      }
                      .error=${Boolean(
                        this.validationErrors
                          .phone,
                      )}
                      .errorText=${
                        this.validationErrors
                          .phone ?? ''
                      }
                      @input=${
                        (event: Event) =>
                          this.updateField(
                            'phone',
                            event,
                          )
                      }
                    ></md-outlined-text-field>

                    <md-outlined-text-field
                      label="Date of birth"
                      type="date"
                      .value=${
                        this.formValues
                          .dateOfBirth
                      }
                      .error=${Boolean(
                        this.validationErrors
                          .dateOfBirth,
                      )}
                      .errorText=${
                        this.validationErrors
                          .dateOfBirth ?? ''
                      }
                      @input=${
                        (event: Event) =>
                          this.updateField(
                            'dateOfBirth',
                            event,
                          )
                      }
                    ></md-outlined-text-field>

                    <md-outlined-text-field
                      class="full-width"
                      label="Profile image URL"
                      type="url"
                      autocomplete="url"
                      supporting-text="Use a public HTTP or HTTPS image URL."
                      .value=${
                        this.formValues
                          .avatarUrl
                      }
                      .error=${Boolean(
                        this.validationErrors
                          .avatarUrl,
                      )}
                      .errorText=${
                        this.validationErrors
                          .avatarUrl ?? ''
                      }
                      @input=${
                        (event: Event) =>
                          this.updateField(
                            'avatarUrl',
                            event,
                          )
                      }
                    ></md-outlined-text-field>

                    <div
                      class="email-notice full-width"
                    >
                      <md-icon
                        aria-hidden="true"
                      >
                        lock
                      </md-icon>

                      <span>
                        Your email address is
                        managed by the
                        authentication service and
                        cannot be changed from
                        this form. Current email:
                        <strong>
                          ${
                            this.profile?.email ||
                            'Not available'
                          }
                        </strong>
                      </span>
                    </div>
                  </div>

                  <aside
                    class="avatar-panel"
                    aria-label="Profile image preview"
                  >
                    <elan-avatar
                      size="x-large"
                      .src=${
                        this.formValues
                          .avatarUrl
                      }
                      .name=${
                        this.displayName
                      }
                      .alt=${`${this.displayName} profile image preview`}
                    ></elan-avatar>

                    <p class="avatar-title">
                      Profile preview
                    </p>

                    <p
                      class="avatar-description"
                    >
                      The initials will be
                      displayed when no valid
                      image is available.
                    </p>
                  </aside>
                </div>

                ${this.successMessage
                  ? html`
                      <div
                        class="message success"
                        role="status"
                        aria-live="polite"
                      >
                        ${
                          this
                            .successMessage
                        }
                      </div>
                    `
                  : nothing}

                ${this.errorMessage
                  ? html`
                      <div
                        class="message error"
                        role="alert"
                      >
                        ${
                          this.errorMessage
                        }
                      </div>
                    `
                  : nothing}

                <div class="form-actions">
                  <md-text-button
                    type="button"
                    ?disabled=${
                      this.isSaving
                    }
                    @click=${
                      this
                        .navigateToProfile
                    }
                  >
                    Cancel
                  </md-text-button>

                  <md-filled-button
                    type="submit"
                    ?disabled=${
                      this.isSaving
                    }
                  >
                    <md-icon slot="icon">
                      ${this.isSaving
                        ? 'hourglass_top'
                        : 'save'}
                    </md-icon>

                    ${this.isSaving
                      ? 'Saving...'
                      : 'Save changes'}
                  </md-filled-button>
                </div>
              </form>
            </elan-surface-card>

            ${this.profile
              ? html`
                  <elan-surface-card
                    padding="large"
                    ariaLabel="Address management"
                  >
                    <elan-address-list
                      .addresses=${
                        this.profile
                          .addresses
                      }
                      @elan:profile-updated=${
                        this
                          .handleAddressProfileUpdated
                      }
                    ></elan-address-list>
                  </elan-surface-card>
                `
              : nothing}
          </div>
        </elan-account-layout>
      </elan-page-container>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-edit-profile-page':
      ElanEditProfilePage;
  }
}