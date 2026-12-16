import type { RunState } from '../game/RunState';
import { createIcon } from '../rendering/icons';
import { formatTime } from './format';

/**
 * In-run HUD (DOM): XP bar, level, timer, kills and owned weapons/skills.
 * Values are written only when they change, so it costs nothing per frame.
 */
export class Hud {
  private readonly el: HTMLDivElement;
  private readonly xpFill: HTMLDivElement;
  private readonly levelEl: HTMLElement;
  private readonly timeEl: HTMLElement;
  private readonly killsEl: HTMLElement;
  private readonly buildEl: HTMLDivElement;
  private last = { time: -1, kills: -1, level: -1, xpPct: -1, build: '' };

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = `
      <div class="hud-xp" role="progressbar" aria-label="Experience"><div class="hud-xp-fill"></div></div>
      <div class="hud-row">
        <span class="hud-level">Lv <b data-l></b></span>
        <span class="hud-time" data-t></span>
        <span class="hud-stat"><span class="hud-label">Kills</span> <b data-k></b></span>
      </div>
      <div class="hud-build"></div>`;
    root.appendChild(this.el);
    this.xpFill = this.el.querySelector('.hud-xp-fill') as HTMLDivElement;
    this.levelEl = this.el.querySelector('[data-l]') as HTMLElement;
    this.timeEl = this.el.querySelector('[data-t]') as HTMLElement;
    this.killsEl = this.el.querySelector('[data-k]') as HTMLElement;
    this.buildEl = this.el.querySelector('.hud-build') as HTMLDivElement;
  }

  update(s: RunState): void {
    const t = Math.floor(s.time);
    if (t !== this.last.time) this.timeEl.textContent = formatTime((this.last.time = t));
    if (s.stats.kills !== this.last.kills) this.killsEl.textContent = String((this.last.kills = s.stats.kills));
    const p = s.progress;
    if (p.level !== this.last.level) this.levelEl.textContent = String((this.last.level = p.level));
    const pct = Math.floor((p.xp / p.xpToNext) * 200) / 2;
    if (pct !== this.last.xpPct) {
      this.last.xpPct = pct;
      this.xpFill.style.transform = `scaleX(${Math.min(1, pct / 100)})`;
    }

    const build =
      s.weapons.map((w) => `${w.def.id}:${w.level}`).join(',') +
      '|' +
      [...s.passives].map(([id, l]) => `${id}:${l}`).join(',');
    if (build !== this.last.build) {
      this.last.build = build;
      this.renderBuild(s);
    }
  }

  private renderBuild(s: RunState): void {
    this.buildEl.textContent = '';
    const add = (id: Parameters<typeof createIcon>[0], level: number, kind: string) => {
      const slot = document.createElement('span');
      slot.className = `hud-slot ${kind}`;
      slot.appendChild(createIcon(id, 22));
      const lv = document.createElement('b');
      lv.textContent = String(level);
      slot.appendChild(lv);
      this.buildEl.appendChild(slot);
    };
    for (const w of s.weapons) add(w.def.id, w.level, 'is-weapon');
    for (const [id, level] of s.passives) add(id, level, 'is-passive');
  }

  reset(): void {
    this.last = { time: -1, kills: -1, level: -1, xpPct: -1, build: '' };
  }
}
