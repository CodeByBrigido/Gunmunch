import type { MissionEvent } from '../data/missions';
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
  private readonly objectiveEl: HTMLDivElement;
  private readonly objectiveText: HTMLElement;
  private readonly bossEl: HTMLDivElement;
  private readonly bossFill: HTMLDivElement;
  private readonly bossName: HTMLElement;
  private last = { time: -1, kills: -1, level: -1, xpPct: -1, build: '', objective: '', bossPct: -1, phase: 0 };

  constructor(root: HTMLElement, onPause: () => void) {
    this.el = document.createElement('div');
    this.el.className = 'hud';
    this.el.innerHTML = `
      <div class="hud-xp" role="progressbar" aria-label="Experience"><div class="hud-xp-fill"></div></div>
      <div class="hud-row">
        <span class="hud-level">Lv <b data-l></b></span>
        <span class="hud-time" data-t></span>
        <span class="hud-stat"><span class="hud-label">Kills</span> <b data-k></b></span>
      </div>
      <div class="hud-objective" hidden><span class="hud-objective-dot" aria-hidden="true"></span><span data-o></span></div>
      <div class="hud-boss" hidden>
        <div class="hud-boss-name"><span data-bn></span></div>
        <div class="hud-boss-bar" role="progressbar" aria-label="Boss health"><div class="hud-boss-fill"></div></div>
      </div>
      <div class="hud-build"></div>`;
    root.appendChild(this.el);
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'pause-button';
    pause.dataset.ui = '';
    pause.setAttribute('aria-label', 'Pause');
    pause.innerHTML = '<span></span><span></span>';
    pause.addEventListener('click', onPause);
    root.appendChild(pause);
    this.objectiveEl = this.el.querySelector('.hud-objective') as HTMLDivElement;
    this.objectiveText = this.el.querySelector('[data-o]') as HTMLElement;
    this.bossEl = this.el.querySelector('.hud-boss') as HTMLDivElement;
    this.bossFill = this.el.querySelector('.hud-boss-fill') as HTMLDivElement;
    this.bossName = this.el.querySelector('[data-bn]') as HTMLElement;
    this.xpFill = this.el.querySelector('.hud-xp-fill') as HTMLDivElement;
    this.levelEl = this.el.querySelector('[data-l]') as HTMLElement;
    this.timeEl = this.el.querySelector('[data-t]') as HTMLElement;
    this.killsEl = this.el.querySelector('[data-k]') as HTMLElement;
    this.buildEl = this.el.querySelector('.hud-build') as HTMLDivElement;
  }

  update(s: RunState, upcoming: MissionEvent | null): void {
    this.updateMission(s, upcoming);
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

  /** Boss health bar while a boss is up; otherwise a countdown to the next mission beat. */
  private updateMission(s: RunState, upcoming: MissionEvent | null): void {
    const boss = s.boss?.alive ? s.boss : null;
    let objective = '';
    if (boss) {
      const e = boss.enemy;
      const pct = Math.max(0, Math.ceil((e.hp / e.maxHp) * 200) / 2);
      if (pct !== this.last.bossPct) {
        this.last.bossPct = pct;
        this.bossFill.style.transform = `scaleX(${pct / 100})`;
      }
      if (boss.phase !== this.last.phase) {
        this.last.phase = boss.phase;
        this.bossName.textContent = boss.phase === 2 ? `${e.def.name} — enraged` : e.def.name;
        this.bossEl.classList.toggle('is-enraged', boss.phase === 2);
      }
    } else if (upcoming) {
      const left = Math.max(0, Math.ceil(upcoming.at - s.time));
      objective = left > 0 ? `${upcoming.label} in ${formatTime(left)}` : `${upcoming.label} incoming!`;
    }
    this.bossEl.hidden = !boss;
    if (objective !== this.last.objective) {
      this.last.objective = objective;
      this.objectiveText.textContent = objective;
      this.objectiveEl.hidden = objective === '';
      this.objectiveEl.dataset.kind = upcoming?.kind ?? '';
      this.objectiveEl.classList.toggle('is-soon', !!upcoming && upcoming.at - s.time <= 10);
    }
  }

  reset(): void {
    this.last = { time: -1, kills: -1, level: -1, xpPct: -1, build: '', objective: '', bossPct: -1, phase: 0 };
  }
}
