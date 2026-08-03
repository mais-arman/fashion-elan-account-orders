import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

export type ElanAvatarSize =
  | 'small'
  | 'medium'
  | 'large'
  | 'x-large';

@customElement('elan-avatar')
export class ElanAvatar extends LitElement {
  @property({ type: String })
  src = '';

  @property({ type: String })
  alt = '';

  @property({ type: String })
  name = '';

  @property({ type: String, reflect: true })
  size: ElanAvatarSize = 'medium';

  @state()
  private imageFailed = false;

  static styles = css`
    :host {
      display: inline-flex;
      flex-shrink: 0;
    }

    .avatar {
      display: grid;
      overflow: hidden;
      width: 48px;
      height: 48px;
      place-items: center;
      border: 2px solid rgb(123 30 58 / 10%);
      border-radius: 50%;
      background:
        linear-gradient(
          135deg,
          rgb(123 30 58 / 14%),
          rgb(200 162 122 / 24%)
        );
      color:
        var(
          --elan-color-primary,
          var(--color-primary, #7b1e3a)
        );
      font-weight: 700;
      line-height: 1;
      box-sizing: border-box;
    }

    :host([size='small']) .avatar {
      width: 36px;
      height: 36px;
      font-size: 0.78rem;
    }

    :host([size='medium']) .avatar {
      width: 48px;
      height: 48px;
      font-size: 0.95rem;
    }

    :host([size='large']) .avatar {
      width: 72px;
      height: 72px;
      font-size: 1.3rem;
    }

    :host([size='x-large']) .avatar {
      width: 104px;
      height: 104px;
      font-size: 1.8rem;
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `;

  private get initials(): string {
    const normalizedName = this.name.trim();

    if (!normalizedName) {
      return 'EL';
    }

    const parts = normalizedName
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }

    const firstInitial = parts[0]?.charAt(0) ?? '';
    const lastInitial =
      parts[parts.length - 1]?.charAt(0) ?? '';

    return `${firstInitial}${lastInitial}`.toUpperCase();
  }

  private handleImageError(): void {
    this.imageFailed = true;
  }

  protected willUpdate(
    changedProperties: Map<PropertyKey, unknown>,
  ): void {
    if (changedProperties.has('src')) {
      this.imageFailed = false;
    }
  }

  render() {
    const shouldShowImage =
      Boolean(this.src.trim()) && !this.imageFailed;

    return html`
      <div
        class="avatar"
        role="img"
        aria-label=${this.alt || this.name || 'User avatar'}
      >
        ${shouldShowImage
          ? html`
              <img
                src=${this.src}
                alt=""
                @error=${this.handleImageError}
              />
            `
          : html`
              <span aria-hidden="true">
                ${this.initials}
              </span>
            `}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'elan-avatar': ElanAvatar;
  }
}