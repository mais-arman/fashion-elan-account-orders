import { LitElement, css, html } from 'lit';
import {
  customElement,
  state,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/icon/icon.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/textfield/outlined-text-field.js';

import '../components/auth/auth-shell';

import {
  requestNavigation,
} from '../app/app-router';
import { ROUTES } from '../app/routes';
import {
  dispatchAppEvent,
} from '../events/event-bus';
import {
  APP_EVENTS,
} from '../events/event-names';
import type {
  UserLoggedInDetail,
  UserRegisteredDetail,
} from '../events/event-types';
import {
  AuthError,
  authService,
} from '../services/auth.service';
import {
  globalStyles,
} from '../styles/global-styles';
import {
  validateEmail,
  validateFullName,
  validatePassword,
  validatePasswordConfirmation,
} from '../utils/validation';

type MaterialValueField = HTMLElement & {
  value: string;
};

@customElement('elan-register-page')
export class ElanRegisterPage extends LitElement {
  @state()
  private fullName = '';

  @state()
  private email = '';

  @state()
  private password = '';

  @state()
  private confirmPassword = '';

  @state()
  private fullNameError = '';

  @state()
  private emailError = '';

  @state()
  private passwordError = '';

  @state()
  private confirmationError = '';

  @state()
  private formError = '';

  @state()
  private showPassword = false;

  @state()
  private isSubmitting = false;

  static styles = [
    ...globalStyles,
    css`
      .heading {
        margin-bottom: var(--elan-space-1);
        font-size: clamp(1.8rem, 4vw, 2rem);
        line-height: 1.2;
      }

      .subtitle {
        margin-bottom: var(--elan-space-3);
        color: var(--elan-color-text-muted);
      }

      .form,
      .field-group {
        display: grid;
      }

      .form {
        gap: 14px;
      }

      .field-group {
        gap: 6px;
      }

      .field-label {
        font-size: var(--elan-font-size-sm);
        font-weight: 500;
      }

      md-outlined-text-field {
        width: 100%;

        --md-outlined-text-field-container-shape:
          var(--elan-radius-input);
        --md-outlined-text-field-focus-outline-color:
          var(--elan-color-primary);
        --md-outlined-text-field-focus-label-text-color:
          var(--elan-color-primary);
      }

      .password-help {
        margin: -4px 0 2px;
        color: var(--elan-color-text-muted);
        font-size: var(--elan-font-size-xs);
      }

      .submit-button {
        width: 100%;
        height: 52px;
        margin-top: 6px;

        --md-filled-button-container-color:
          var(--elan-color-primary);
        --md-filled-button-label-text-color:
          #ffffff;
        --md-filled-button-container-shape:
          var(--elan-radius-pill);
      }

      .error-box {
        padding: 12px 14px;
        margin: 0;
        color: var(--elan-color-error);
        background: #fff0f0;
        border-radius: var(--elan-radius-sm);
        font-size: var(--elan-font-size-sm);
      }

      .signin-text {
        margin-top: var(--elan-space-3);
        color: var(--elan-color-text-muted);
        text-align: center;
        font-size: var(--elan-font-size-sm);
      }

      .link-button {
        --md-text-button-label-text-color:
          var(--elan-color-primary);
      }
    `,
  ];

  render() {
    return html`
      <elan-auth-shell>
        <section aria-labelledby="register-heading">
          <h1 id="register-heading" class="heading">
            Create your account
          </h1>

          <p class="subtitle">
            Join ELAN and keep your orders, wishlist
            and reviews in one place.
          </p>

          <form
            class="form"
            novalidate
            @submit=${this.handleSubmit}
          >
            <div class="field-group">
              <label
                class="field-label"
                for="register-name"
              >
                Full name
              </label>

              <md-outlined-text-field
                id="register-name"
                autocomplete="name"
                placeholder="Enter your full name"
                .value=${this.fullName}
                ?error=${Boolean(this.fullNameError)}
                .errorText=${this.fullNameError}
                @input=${this.handleNameInput}
              ></md-outlined-text-field>
            </div>

            <div class="field-group">
              <label
                class="field-label"
                for="register-email"
              >
                Email address
              </label>

              <md-outlined-text-field
                id="register-email"
                type="email"
                autocomplete="email"
                placeholder="you@email.com"
                .value=${this.email}
                ?error=${Boolean(this.emailError)}
                .errorText=${this.emailError}
                @input=${this.handleEmailInput}
              ></md-outlined-text-field>
            </div>

            <div class="field-group">
              <label
                class="field-label"
                for="register-password"
              >
                Password
              </label>

              <md-outlined-text-field
                id="register-password"
                type=${this.showPassword
                  ? 'text'
                  : 'password'}
                autocomplete="new-password"
                placeholder="Create a password"
                .value=${this.password}
                ?error=${Boolean(this.passwordError)}
                .errorText=${this.passwordError}
                @input=${this.handlePasswordInput}
              >
                <md-icon-button
                  slot="trailing-icon"
                  type="button"
                  aria-label=${this.showPassword
                    ? 'Hide passwords'
                    : 'Show passwords'}
                  @click=${this.togglePasswordVisibility}
                >
                  <md-icon>
                    ${this.showPassword
                      ? 'visibility_off'
                      : 'visibility'}
                  </md-icon>
                </md-icon-button>
              </md-outlined-text-field>

              <p class="password-help">
                Use at least 8 characters with uppercase,
                lowercase and a number.
              </p>
            </div>

            <div class="field-group">
              <label
                class="field-label"
                for="register-confirm-password"
              >
                Confirm password
              </label>

              <md-outlined-text-field
                id="register-confirm-password"
                type=${this.showPassword
                  ? 'text'
                  : 'password'}
                autocomplete="new-password"
                placeholder="Repeat your password"
                .value=${this.confirmPassword}
                ?error=${Boolean(this.confirmationError)}
                .errorText=${this.confirmationError}
                @input=${this.handleConfirmationInput}
              ></md-outlined-text-field>
            </div>

            ${this.formError
              ? html`
                  <p class="error-box" role="alert">
                    ${this.formError}
                  </p>
                `
              : null}

            <md-filled-button
              class="submit-button"
              type="submit"
              ?disabled=${this.isSubmitting}
            >
              ${this.isSubmitting
                ? 'Creating account...'
                : 'Create account'}
            </md-filled-button>
          </form>

          <p class="signin-text">
            Already have an account?

            <md-text-button
              class="link-button"
              type="button"
              @click=${this.navigateToLogin}
            >
              Sign in
            </md-text-button>
          </p>
        </section>
      </elan-auth-shell>
    `;
  }

  private getFieldValue(event: Event): string {
    const field =
      event.currentTarget as MaterialValueField | null;

    return field?.value ?? '';
  }

  private handleNameInput = (
    event: Event,
  ): void => {
    this.fullName = this.getFieldValue(event);
    this.fullNameError = '';
    this.formError = '';
  };

  private handleEmailInput = (
    event: Event,
  ): void => {
    this.email = this.getFieldValue(event);
    this.emailError = '';
    this.formError = '';
  };

  private handlePasswordInput = (
    event: Event,
  ): void => {
    this.password = this.getFieldValue(event);
    this.passwordError = '';
    this.confirmationError = '';
    this.formError = '';
  };

  private handleConfirmationInput = (
    event: Event,
  ): void => {
    this.confirmPassword =
      this.getFieldValue(event);

    this.confirmationError = '';
    this.formError = '';
  };

  private togglePasswordVisibility = (): void => {
    this.showPassword = !this.showPassword;
  };

  private navigateToLogin = (): void => {
    requestNavigation(ROUTES.LOGIN);
  };

  private handleSubmit = async (
    event: SubmitEvent,
  ): Promise<void> => {
    event.preventDefault();

    this.formError = '';

    const nameValidation =
      validateFullName(this.fullName);

    const emailValidation =
      validateEmail(this.email);

    const passwordValidation =
      validatePassword(this.password);

    const confirmationValidation =
      validatePasswordConfirmation(
        this.password,
        this.confirmPassword,
      );

    this.fullNameError = nameValidation.message;
    this.emailError = emailValidation.message;
    this.passwordError =
      passwordValidation.message;
    this.confirmationError =
      confirmationValidation.message;

    if (
      !nameValidation.valid ||
      !emailValidation.valid ||
      !passwordValidation.valid ||
      !confirmationValidation.valid
    ) {
      return;
    }

    this.isSubmitting = true;

    try {
      const user = await authService.register({
        fullName: this.fullName,
        email: this.email,
        password: this.password,
      });

      dispatchAppEvent<UserRegisteredDetail>(
        APP_EVENTS.USER_REGISTERED,
        { user },
      );

      dispatchAppEvent<UserLoggedInDetail>(
        APP_EVENTS.USER_LOGGED_IN,
        { user },
      );

      requestNavigation(
        ROUTES.PROFILE,
        true,
      );
    } catch (error: unknown) {
      this.formError =
        error instanceof AuthError
          ? error.message
          : 'The account could not be created.';
    } finally {
      this.isSubmitting = false;
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-register-page': ElanRegisterPage;
  }
}