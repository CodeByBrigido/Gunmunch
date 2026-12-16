/** First-run hint shown until the player touches the screen for the first time. */
export class MoveHint {
  private readonly el: HTMLDivElement;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'move-hint';
    this.el.textContent = 'Touch and drag anywhere to move';
    root.appendChild(this.el);
  }

  dismiss(): void {
    this.el.classList.add('is-hidden');
  }
}
