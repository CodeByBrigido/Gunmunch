import { CHALLENGES, CHALLENGE_REWARD_MUL } from '../data/challenges';
import { ENEMIES } from '../data/enemies';
import type { ChapterDef, MissionDef } from '../data/missions';
import { challengeUnlocked, missionStatus } from '../game/campaign';
import type { SaveData } from '../persistence/SaveRepository';
import { formatTime } from './format';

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
    this.renderList(save);
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
  }

  private renderList(save: Readonly<SaveData>): void {
    const cards = this.chapter.missions
      .map((m, i) => {
        const status = missionStatus(this.chapter, i, save);
        const rec = save.missions[m.id];
        const line =
          status === 'locked'
            ? `Clear ${esc(this.chapter.missions[i - 1]?.title ?? '')} to unlock`
            : status === 'cleared'
              ? `Cleared${rec && rec.bestTime > 0 ? ` · best ${formatTime(rec.bestTime)}` : ''}${rec && rec.challengeClears > 0 ? ' · Challenge ✓' : ''}`
              : 'New';
        return `
          <li>
            <button type="button" class="mission-card is-${status}" data-index="${i}" ${status === 'locked' ? 'disabled' : ''}>
              <span class="mission-num" aria-hidden="true">${status === 'locked' ? '🔒' : status === 'cleared' ? '✓' : i + 1}</span>
              <span class="mission-body">
                <span class="mission-title">${i + 1}. ${esc(m.title)}</span>
                <span class="mission-desc">${esc(m.description)}</span>
                <span class="mission-status">${line}</span>
              </span>
            </button>
          </li>`;
      })
      .join('');
    this.el.innerHTML = `
      <div class="campaign-inner">
        <header class="campaign-head">
          <h1 class="campaign-logo">GUNMUNCH</h1>
          <div class="wallet" aria-label="Saved rewards">
            <span class="wallet-item is-gold"><i aria-hidden="true"></i>${save.wallet.gold}</span>
            <span class="wallet-item is-bxp"><i aria-hidden="true"></i>${save.wallet.battleXp}</span>
          </div>
        </header>
        <h2 class="chapter-title">${esc(this.chapter.name)}</h2>
        <ol class="missions">${cards}</ol>
        ${this.cb.isDebug() ? '<button type="button" class="btn-secondary" data-unlock>Debug: unlock all missions</button>' : ''}
      </div>`;
    this.el.querySelector('.campaign-logo')?.addEventListener('click', () => this.secretTap());
    this.el.querySelector('[data-unlock]')?.addEventListener('click', () => this.cb.onUnlockAll());
    this.el.querySelectorAll<HTMLButtonElement>('.mission-card').forEach((b) => {
      b.addEventListener('click', () => {
        const m = this.chapter.missions[Number(b.dataset.index)];
        if (m) this.renderBriefing(m, Number(b.dataset.index), save);
      });
    });
  }

  private renderBriefing(m: MissionDef, index: number, save: Readonly<SaveData>): void {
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
