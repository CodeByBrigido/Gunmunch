/**
 * Gunmunch is portrait-only. On a touch device held in landscape, this shows a
 * "rotate your phone" screen and reports `blocked = true` so the game pauses.
 * (A native wrap will lock orientation in its manifest; browsers can't be relied on to.)
 * On desktop browsers (fine pointer), CSS shows the game as a centred portrait column instead.
 */
export class OrientationGuard {
  private readonly query = window.matchMedia('(orientation: landscape) and (pointer: coarse)');
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onChange: (blocked: boolean) => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'rotate-screen';
    this.el.setAttribute('role', 'alert');
    this.el.innerHTML = `
      <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
        <rect x="20" y="8" width="24" height="44" rx="5" fill="none" stroke="currentColor" stroke-width="3"/>
        <circle cx="32" cy="45" r="2.5" fill="currentColor"/>
        <path d="M50 26a18 18 0 0 1-6 18" fill="none" stroke="#d99c43" stroke-width="3" stroke-linecap="round"/>
        <path d="M44 38l0 7 7-1" fill="none" stroke="#d99c43" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <p>Rotate your phone to portrait</p>`;
    root.appendChild(this.el);
    this.query.addEventListener('change', this.apply);
    this.apply();
  }

  get blocked(): boolean {
    return this.query.matches;
  }

  private readonly apply = (): void => {
    this.el.hidden = !this.query.matches;
    this.onChange(this.query.matches);
  };
}
