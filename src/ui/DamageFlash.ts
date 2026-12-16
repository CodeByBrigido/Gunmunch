/**
 * Red glow around the screen edges that pulses every time the player takes
 * a hit. Pure CSS animation, restarted on each hit.
 */
export class DamageFlash {
  private readonly el: HTMLDivElement;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'damage-flash';
    this.el.setAttribute('aria-hidden', 'true');
    root.appendChild(this.el);
  }

  /** `severity` 0..1 (e.g. share of max HP lost) scales the intensity. */
  flash(severity = 0.5): void {
    const el = this.el;
    el.style.setProperty('--flash-strength', String(0.55 + Math.min(1, severity) * 0.45));
    el.classList.remove('is-active');
    void el.offsetWidth; // restart the animation
    el.classList.add('is-active');
  }
}
