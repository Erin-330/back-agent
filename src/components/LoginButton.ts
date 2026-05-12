type LoginButtonOptions = {
  label?: string;
  onClick?: () => void;
};

export class LoginButton {
  private el: HTMLButtonElement;

  constructor({ label = '로그인', onClick }: LoginButtonOptions = {}) {
    this.el = document.createElement('button');
    this.el.type = 'button';
    this.el.textContent = label;
    this.applyStyles();

    if (onClick) {
      this.el.addEventListener('click', onClick);
    }
  }

  private applyStyles(): void {
    Object.assign(this.el.style, {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '10px 24px',
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      backgroundColor: '#4f46e5',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    });

    this.el.addEventListener('mouseenter', () => {
      this.el.style.backgroundColor = '#4338ca';
    });
    this.el.addEventListener('mouseleave', () => {
      this.el.style.backgroundColor = '#4f46e5';
    });
  }

  setDisabled(disabled: boolean): void {
    this.el.disabled = disabled;
    this.el.style.opacity = disabled ? '0.5' : '1';
    this.el.style.cursor = disabled ? 'not-allowed' : 'pointer';
  }

  mount(container: HTMLElement): void {
    container.appendChild(this.el);
  }

  getElement(): HTMLButtonElement {
    return this.el;
  }
}
