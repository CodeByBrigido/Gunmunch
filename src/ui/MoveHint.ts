import { t } from '../i18n';
/** First-run hint, shown only until the first touch anywhere, then removed for good. */
export class MoveHint {
  private readonly el: HTMLDivElement;
  private done = false;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'move-hint';
    this.el.textContent = t('Touch and drag anywhere to move');
    root.appendChild(this.el);
    // Capture phase on the window: no element (UI or game) can swallow the first touch.
    window.addEventListener('pointerdown', this.dismiss, { capture: true });
    window.addEventListener('touchstart', this.dismiss, { capture: true, passive: true });
  }

  readonly dismiss = (): void => {
    if (this.done) return;
    this.done = true;
    window.removeEventListener('pointerdown', this.dismiss, { capture: true });
    window.removeEventListener('touchstart', this.dismiss, { capture: true });
    this.el.classList.add('is-hidden');
    window.setTimeout(() => this.el.remove(), 450);
  };
}
