import { formatTime } from './format';

/**
 * In-run HUD (DOM). Values are written only when they change, so it costs
 * nothing per frame. Phase 3 adds the XP bar and run level.
 */
export class Hud {
  private readonly el: HTMLDivElement;
  private readonly timeEl: HTMLSpanElement;
  private readonly killsEl: HTMLSpanElement;
  private readonly xpEl: HTMLSpanElement;
  private last = { time: -1, kills: -1, xp: -1 };

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = `
      <span class="hud-stat"><span class="hud-label">Kills</span> <b data-k></b></span>
      <span class="hud-time" data-t></span>
      <span class="hud-stat"><span class="hud-label">XP</span> <b data-x></b></span>`;
    root.appendChild(this.el);
    this.timeEl = this.el.querySelector('[data-t]') as HTMLSpanElement;
    this.killsEl = this.el.querySelector('[data-k]') as HTMLSpanElement;
    this.xpEl = this.el.querySelector('[data-x]') as HTMLSpanElement;
  }

  update(time: number, kills: number, xp: number): void {
    const t = Math.floor(time);
    if (t !== this.last.time) this.timeEl.textContent = formatTime((this.last.time = t));
    if (kills !== this.last.kills) this.killsEl.textContent = String((this.last.kills = kills));
    if (xp !== this.last.xp) this.xpEl.textContent = String((this.last.xp = xp));
  }

  reset(): void {
    this.last = { time: -1, kills: -1, xp: -1 };
  }
}
