import { CHALLENGES, CHALLENGE_REWARD_MUL } from '../data/challenges';
import { ENEMIES } from '../data/enemies';
import type { ChapterDef, MissionDef } from '../data/missions';
import { challengeUnlocked, missionStatus } from '../game/campaign';
import type { SaveData } from '../persistence/SaveRepository';
import { formatTime } from './format';
import { MenuShowcase } from './MenuShowcase';

export interface CampaignCallbacks {
  onStart: (mission: MissionDef, challenge: boolean) => void;
  /** 5 quick taps on the title (hidden debug toggle). */
  onSecretTap: () => void;
  onUnlockAll: () => void;
  isDebug: () => boolean;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Start screen: the chapter's missions (locked / available / cleared) and a
 * briefing view for the chosen mission with Start and Challenge buttons.
 */
export class CampaignScreen {
  private readonly el: HTMLDivElement;
  private taps: number[] = [];
  private readonly showcase = new MenuShowcase();

  constructor(
    root: HTMLElement,
    private readonly chapter: ChapterDef,
    private readonly cb: CampaignCallbacks,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen campaign';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(save: Readonly<SaveData>): void {
    this.selected = -1;
    this.el.hidden = false;
    this.renderList(save);
  }

  hide(): void {
    this.el.hidden = true;
    this.showcase.stop();
  }

  /** Mission shown in the focus card; defaults to the next one to clear. */
  private selected = -1;

  private defaultSelection(save: Readonly<SaveData>): number {
    const n = this.chapter.missions.length;
    let lastOpen = 0;
    for (let i = 0; i < n; i++) {
      const st = missionStatus(this.chapter, i, save);
      if (st === 'available') return i;
      if (st === 'cleared') lastOpen = i;
    }
    return lastOpen;
  }

  private renderList(save: Readonly<SaveData>): void {
    const missions = this.chapter.missions;
    if (this.selected < 0 || this.selected >= missions.length) this.selected = this.defaultSelection(save);
    const i = this.selected;
    const m = missions[i];
    if (!m) return;
    const status = missionStatus(this.chapter, i, save);
    const rec = save.missions[m.id];
    const line =
      status === 'locked'
        ? `🔒 Clear ${esc(missions[i - 1]?.title ?? '')} to unlock`
        : status === 'cleared'
          ? `✓ Cleared${rec && rec.bestTime > 0 ? ` · best ${formatTime(rec.bestTime)}` : ''}${rec && rec.challengeClears > 0 ? ' · Challenge ✓' : ''}`
          : 'New mission';
    const nodes = missions
      .map((mm, k) => {
        const st = missionStatus(this.chapter, k, save);
        const mark = st === 'locked' ? '🔒' : st === 'cleared' ? '✓' : String(k + 1);
        return `<li><button type="button" class="route-node is-${st}${k === i ? ' is-selected' : ''}" data-index="${k}" aria-label="Mission ${k + 1}: ${esc(mm.title)}">${mark}</button><span class="route-label">${esc(mm.title)}</span></li>`;
      })
      .join('');
    const cleared = missions.filter((_, k) => missionStatus(this.chapter, k, save) === 'cleared').length;
    this.el.innerHTML = `
      <div class="campaign-inner home">
        <div class="home-top">
          <span class="chapter-chip">${cleared}/${missions.length} cleared</span>
          <div class="wallet" aria-label="Saved rewards">
            <span class="wallet-item is-gold"><i aria-hidden="true"></i>${save.wallet.gold}</span>
            <span class="wallet-item is-bxp"><i aria-hidden="true"></i>${save.wallet.battleXp}</span>
          </div>
        </div>
        <div class="hero">
          <div class="hero-scene"></div>
          <div class="hero-title">
            <h1 class="campaign-logo">GUNMUNCH</h1>
            <p class="tagline">Hold the city. Munch the swarm.</p>
          </div>
        </div>
        <section class="mission-focus is-${status}">
          <p class="panel-kicker">${esc(this.chapter.name)}</p>
          <ol class="route">${nodes}</ol>
          <h2 class="focus-title"><span>Mission ${i + 1}</span>${esc(m.title)}</h2>
          <p class="focus-desc">${esc(m.description)}</p>
          <p class="focus-status">${line}</p>
          <button type="button" class="btn-play" data-play ${status === 'locked' ? 'disabled' : ''}>${status === 'cleared' ? 'Play again' : 'Play'}</button>
          <button type="button" class="btn-secondary" data-brief ${status === 'locked' ? 'disabled' : ''}>Briefing &amp; Challenge</button>
        </section>
        ${this.cb.isDebug() ? '<button type="button" class="btn-secondary" data-unlock>Debug: unlock all missions</button>' : ''}
      </div>`;
    this.el.querySelector('.hero-scene')?.appendChild(this.showcase.canvas);
    this.showcase.start();
    this.el.querySelector('.campaign-logo')?.addEventListener('click', () => this.secretTap());
    this.el.querySelector('[data-unlock]')?.addEventListener('click', () => this.cb.onUnlockAll());
    this.el.querySelector('[data-play]')?.addEventListener('click', () => this.cb.onStart(m, false));
    this.el.querySelector('[data-brief]')?.addEventListener('click', () => this.renderBriefing(m, i, save));
    this.el.querySelectorAll<HTMLButtonElement>('.route-node').forEach((b) => {
      b.addEventListener('click', () => {
        this.selected = Number(b.dataset.index);
        this.renderList(save);
      });
    });
  }

  private renderBriefing(m: MissionDef, index: number, save: Readonly<SaveData>): void {
    this.showcase.stop();
    const rec = save.missions[m.id];
    const beats = m.events
      .map((e) => {
        const what = e.kind === 'boss' ? `Boss — ${ENEMIES[e.enemy ?? 'gorgemaw'].name}` : e.label;
        return `<li class="beat is-${e.kind}"><b>${formatTime(e.at)}</b><span>${esc(what)}</span></li>`;
      })
      .join('');
    const canChallenge = challengeUnlocked(m, save);
    const mods = m.challenges.map((id) => `<li>${esc(CHALLENGES[id].name)}: ${esc(CHALLENGES[id].description)}</li>`).join('');
    this.el.innerHTML = `
      <div class="campaign-inner briefing">
        <p class="panel-kicker">${esc(this.chapter.name)} · Mission ${index + 1}</p>
        <h2 class="briefing-title">${esc(m.title)}</h2>
        <p class="briefing-desc">${esc(m.description)}</p>
        <ul class="beats">${beats}</ul>
        ${rec && rec.clears > 0 ? `<p class="briefing-record">Cleared ${rec.clears}× · best ${formatTime(rec.bestTime)} · most kills ${rec.bestKills}</p>` : ''}
        <button type="button" class="btn-primary" data-start>Start mission</button>
        <div class="challenge-box ${canChallenge ? '' : 'is-locked'}">
          <div class="challenge-head"><b>Challenge</b><span>Rewards ×${CHALLENGE_REWARD_MUL}</span></div>
          <ul class="challenge-mods">${mods}</ul>
          ${
            canChallenge
              ? '<button type="button" class="btn-challenge" data-challenge>Start Challenge</button>'
              : '<p class="challenge-lock">Clear this mission once to unlock</p>'
          }
        </div>
        <button type="button" class="btn-secondary" data-back>Back</button>
      </div>`;
    this.el.querySelector('[data-start]')?.addEventListener('click', () => this.cb.onStart(m, false));
    this.el.querySelector('[data-challenge]')?.addEventListener('click', () => this.cb.onStart(m, true));
    this.el.querySelector('[data-back]')?.addEventListener('click', () => this.renderList(save));
    this.el.scrollTop = 0;
  }

  private secretTap(): void {
    const now = performance.now();
    this.taps = this.taps.filter((t) => now - t < 2000);
    this.taps.push(now);
    if (this.taps.length >= 5) {
      this.taps = [];
      this.cb.onSecretTap();
    }
  }
}
