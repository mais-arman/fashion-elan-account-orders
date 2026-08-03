import { LitElement, css, html } from 'lit';
import {
  customElement,
  state,
} from 'lit/decorators.js';

import '@material/web/button/filled-button.js';
import '@material/web/button/outlined-button.js';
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
  validatePassword,
} from '../utils/validation';

type MaterialValueField = HTMLElement & {
  value: string;
};

@customElement('elan-login-page')
export class ElanLoginPage extends LitElement {
  @state()
  private email = '';

  @state()
  private password = '';

  @state()
  private emailError = '';

  @state()
  private passwordError = '';

  @state()
  private formError = '';

  @state()
  private informationMessage = '';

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
        margin-bottom: var(--elan-space-4);
        color: var(--elan-color-text-muted);
      }

      .social-actions,
      .form,
      .field-group {
        display: grid;
      }

      .social-actions {
        gap: 12px;
      }

      .form {
        gap: var(--elan-space-2);
      }

      .field-group {
        gap: 6px;
      }

      .social-button,
      .submit-button {
        width: 100%;
        height: 52px;
      }

      .social-button {
        --md-outlined-button-container-shape:
          var(--elan-radius-input);
        --md-outlined-button-outline-color:
          var(--elan-color-outline);
        --md-outlined-button-label-text-color:
          var(--elan-color-text);
      }

      .social-mark {
        display: inline-grid;
        width: 22px;
        height: 22px;
        margin-right: 10px;
        place-items: center;
        color: #ffffff;
        border-radius: 50%;
        font-weight: 700;
      }

      .google-mark {
        background: #4285f4;
      }

      .apple-mark {
        background: #211a1d;
      }

      .divider {
        display: grid;
        align-items: center;
        margin: var(--elan-space-4) 0;
        grid-template-columns: 1fr auto 1fr;
        gap: var(--elan-space-2);
        color: var(--elan-color-text-muted);
        font-size: var(--elan-font-size-sm);
      }

      .divider::before,
      .divider::after {
        height: 1px;
        content: '';
        background: var(--elan-color-divider);
      }

      .field-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--elan-space-2);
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

      .forgot-button,
      .link-button {
        --md-text-button-label-text-color:
          var(--elan-color-primary);
      }

      .submit-button {
        margin-top: 4px;

        --md-filled-button-container-color:
          var(--elan-color-primary);
        --md-filled-button-label-text-color:
          #ffffff;
        --md-filled-button-container-shape:
          var(--elan-radius-pill);
      }

      .message-box {
        padding: 12px 14px;
        margin: 0;
        border-radius: var(--elan-radius-sm);
        font-size: var(--elan-font-size-sm);
      }

      .error-box {
        color: var(--elan-color-error);
        background: #fff0f0;
      }

      .information-box {
        color: var(--elan-color-info);
        background: #edf5ff;
      }

      .signup-text {
        margin-top: var(--elan-space-3);
        color: var(--elan-color-text-muted);
        text-align: center;
        font-size: var(--elan-font-size-sm);
      }
    `,
  ];

  render() {
    return html`
      <elan-auth-shell>
        <section aria-labelledby="login-heading">
          <h1 id="login-heading" class="heading">
            Welcome back
          </h1>

          <p class="subtitle">
            Sign in to continue shopping.
          </p>

          <div class="social-actions">
            <md-outlined-button
              class="social-button"
              type="button"
              @click=${this.handleSocialLogin}
            >
              <span
                class="social-mark google-mark"
                aria-hidden="true"
              >
                G
              </span>

              Continue with Google
            </md-outlined-button>

            <md-outlined-button
              class="social-button"
              type="button"
              @click=${this.handleSocialLogin}
            >
              <span
                class="social-mark apple-mark"
                aria-hidden="true"
              >
                A
              </span>

              Continue with Apple
            </md-outlined-button>
          </div>

          <div class="divider">
            <span>or continue with email</span>
          </div>

          <form
            class="form"
            novalidate
            @submit=${this.handleSubmit}
          >
            <div class="field-group">
              <label
                class="field-label"
                for="login-email"
              >
                Email address
              </label>

              <md-outlined-text-field
                id="login-email"
                type="email"
                autocomplete="email"
                placeholder="you@email.com"
                .value=${this.email}
                ?error=${Boolean(this.emailError)}
                .errorText=${this.emailError}
                @input=${this.handleEmailInput}
                @blur=${this.validateEmailField}
              ></md-outlined-text-field>
            </div>

            <div class="field-group">
              <div class="field-header">
                <label
                  class="field-label"
                  for="login-password"
                >
                  Password
                </label>

                <md-text-button
                  class="forgot-button"
                  type="button"
                  @click=${this.handleForgotPassword}
                >
                  Forgot password?
                </md-text-button>
              </div>

              <md-outlined-text-field
                id="login-password"
                type=${this.showPassword
                  ? 'text'
                  : 'password'}
                autocomplete="current-password"
                placeholder="Enter your password"
                .value=${this.password}
                ?error=${Boolean(this.passwordError)}
                .errorText=${this.passwordError}
                @input=${this.handlePasswordInput}
                @blur=${this.validatePasswordField}
              >
                <md-icon-button
                  slot="trailing-icon"
                  type="button"
                  aria-label=${this.showPassword
                    ? 'Hide password'
                    : 'Show password'}
                  @click=${this.togglePasswordVisibility}
                >
                  <md-icon>
                    ${this.showPassword
                      ? 'visibility_off'
                      : 'visibility'}
                  </md-icon>
                </md-icon-button>
              </md-outlined-text-field>
            </div>

            ${this.formError
              ? html`
                  <p
                    class="message-box error-box"
                    role="alert"
                  >
                    ${this.formError}
                  </p>
                `
              : null}

            ${this.informationMessage
              ? html`
                  <p
                    class="message-box information-box"
                    role="status"
                  >
                    ${this.informationMessage}
                  </p>
                `
              : null}

            <md-filled-button
              class="submit-button"
              type="submit"
              ?disabled=${this.isSubmitting}
            >
              ${this.isSubmitting
                ? 'Signing in...'
                : 'Sign in'}
            </md-filled-button>
          </form>

          <p class="signup-text">
            Don’t have an account?

            <md-text-button
              class="link-button"
              type="button"
              @click=${this.navigateToRegister}
            >
              Sign up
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
    this.formError = '';
  };

  private validateEmailField = (): void => {
    this.emailError =
      validateEmail(this.email).message;
  };

  private validatePasswordField = (): void => {
    this.passwordError =
      validatePassword(this.password).message;
  };

  private togglePasswordVisibility = (): void => {
    this.showPassword = !this.showPassword;
  };

  private handleSocialLogin = (): void => {
    this.formError = '';

    this.informationMessage =
      'Social login is not enabled in the mock authentication stage.';
  };

  private handleForgotPassword = (): void => {
    this.formError = '';

    this.informationMessage =
      'Password recovery will be connected with the authentication backend.';
  };

  private navigateToRegister = (): void => {
    requestNavigation(ROUTES.REGISTER);
  };

  private handleSubmit = async (
    event: SubmitEvent,
  ): Promise<void> => {
    event.preventDefault();

    this.formError = '';
    this.informationMessage = '';

    const emailValidation =
      validateEmail(this.email);

    const passwordValidation =
      validatePassword(this.password);

    this.emailError = emailValidation.message;
    this.passwordError =
      passwordValidation.message;

    if (
      !emailValidation.valid ||
      !passwordValidation.valid
    ) {
      return;
    }

    this.isSubmitting = true;

    try {
      const user = await authService.login({
        email: this.email,
        password: this.password,
      });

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
          : 'Something went wrong. Please try again.';
    } finally {
      this.isSubmitting = false;
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-login-page': ElanLoginPage;
  }
}