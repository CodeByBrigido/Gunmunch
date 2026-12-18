export type BannerTone = 'warning' | 'boss' | 'good';

/** Big mid-screen announcement (rushes, miniboss, boss, victory). CSS-animated, no input. */
export class Banner {
  private readonly el: HTMLDivElement;
  private timer = 0;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'banner';
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'assertive');
    root.appendChild(this.el);
  }

  show(text: string, tone: BannerTone = 'warning'): void {
    const el = this.el;
    el.textContent = text;
    el.dataset.tone = tone;
    el.classList.remove('is-on');
    void el.offsetWidth; // restart the animation
    el.classList.add('is-on');
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => el.classList.remove('is-on'), 2600);
  }

  clear(): void {
    window.clearTimeout(this.timer);
    this.el.classList.remove('is-on');
  }
}
