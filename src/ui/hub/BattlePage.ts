import { CHALLENGE_REWARD_MUL } from '../../data/challenges';
import { CHAPTER_1 } from '../../data/missions';
import { challengeUnlocked, missionStatus } from '../../game/campaign';
import { addAccountXp } from '../../meta/account';
import { activeEvent, eventTimeLeft } from '../../meta/events';
import { claimableCount } from '../../meta/quests';
import { formatCountdown } from '../../meta/time';
import { ico } from '../icons';
import { MenuShowcase } from '../MenuShowcase';
import type { HubCtx } from './Hub';
import { openEvents, openQuests, openRanking } from './sheets';

/** Home tab: hero scene, side shortcuts, chapter path and the big Play button. */
export class BattlePage {
  private readonly showcase = new MenuShowcase();
  private selected = -1;
  private challenge = false;
  private timer = 0;

  constructor(private readonly ctx: HubCtx) {}

  stop(): void {
    this.showcase.stop();
    window.clearInterval(this.timer);
  }

  render(el: HTMLElement): void {
    const d = this.ctx.data;
    const missions = CHAPTER_1.missions;
    if (this.selected < 0) {
      this.selected = missions.findIndex((_, i) => missionStatus(CHAPTER_1, i, d) === 'available');
      if (this.selected < 0) this.selected = missions.length - 1;
    }
    const i = this.selected;
    const m = missions[i]!;
    const status = missionStatus(CHAPTER_1, i, d);
    const canChallenge = status !== 'locked' && challengeUnlocked(m, d);
    if (!canChallenge) this.challenge = false;
    const ev = activeEvent();
    const quests = claimableCount(d.quests);
    const nodes = missions
      .map((mm, k) => {
        const st = missionStatus(CHAPTER_1, k, d);
        const inner = st === 'locked' ? ico('lock') : st === 'cleared' ? ico('check') : `<b>${k + 1}</b>`;
        return `<button type="button" class="route-node is-${st}${k === i ? ' is-selected' : ''}" data-index="${k}" aria-label="${mm.title}">${inner}</button>`;
      })
      .join('<i class="route-link"></i>');
    const rec = d.missions[m.id];
    el.innerHTML = `
      <div class="battle-hero">
        <div class="hero-scene"></div>
        <div class="side side-left">
          <button type="button" class="side-btn" data-open="quests">${ico('quests')}${quests ? `<i class="badge">${quests}</i>` : ''}</button>
          <button type="button" class="side-btn is-event" data-open="events" style="--ec:${ev.color}">${ico(ev.icon)}<small class="side-timer" data-timer>${formatCountdown(eventTimeLeft())}</small></button>
        </div>
        <div class="side side-right">
          <button type="button" class="side-btn" data-open="ranking">${ico('trophy')}</button>
        </div>
        <h1 class="battle-logo">GUNMUNCH</h1>
      </div>
      <section class="stage-card is-${status}${this.challenge ? ' is-challenge' : ''}">
        <div class="route">${nodes}</div>
        <h2 class="stage-title"><small>1-${i + 1}</small>${m.title}</h2>
        <div class="stage-meta">
          ${status === 'cleared' && rec ? `<span>${ico('clock')}${Math.floor(rec.bestTime / 60)}:${String(Math.floor(rec.bestTime % 60)).padStart(2, '0')}</span>` : ''}
          ${rec && rec.bestKills ? `<span>${ico('skull')}${rec.bestKills}</span>` : ''}
        </div>
        <div class="play-row">
          <button type="button" class="btn-play" data-play ${status === 'locked' ? 'disabled' : ''}>${status === 'locked' ? ico('lock') : ico('play')}<span>Play</span></button>
          ${
            canChallenge
              ? `<button type="button" class="chal-toggle${this.challenge ? ' is-on' : ''}" data-chal aria-pressed="${this.challenge}">${ico('flame')}<b>×${CHALLENGE_REWARD_MUL}</b></button>`
              : ''
          }
        </div>
      </section>
      ${this.ctx.isDebug() ? `<div class="debug-row"><button type="button" data-dbg="unlock">Unlock all</button><button type="button" data-dbg="rich">+Riches</button><button type="button" data-dbg="reset">Reset save</button></div>` : ''}`;

    el.querySelector('.hero-scene')?.appendChild(this.showcase.canvas);
    this.showcase.start();
    el.querySelector('.battle-logo')?.addEventListener('click', () => this.ctx.secretTap());
    el.querySelectorAll<HTMLButtonElement>('.route-node').forEach((b) =>
      b.addEventListener('click', () => {
        this.selected = Number(b.dataset.index);
        this.ctx.refresh();
      }),
    );
    el.querySelector('[data-chal]')?.addEventListener('click', () => {
      this.challenge = !this.challenge;
      this.ctx.refresh();
    });
    el.querySelector('[data-play]')?.addEventListener('click', () => this.ctx.start({ kind: 'mission', mission: m, challenge: this.challenge }));
    el.querySelector('[data-open="quests"]')?.addEventListener('click', () => openQuests(this.ctx));
    el.querySelector('[data-open="events"]')?.addEventListener('click', () => openEvents(this.ctx));
    el.querySelector('[data-open="ranking"]')?.addEventListener('click', () => openRanking(this.ctx));
    el.querySelectorAll<HTMLButtonElement>('[data-dbg]').forEach((b) =>
      b.addEventListener('click', () => {
        const what = b.dataset.dbg;
        this.ctx.update((s) => {
          if (what === 'unlock') s.unlockAll = true;
          if (what === 'rich') {
            s.wallet.gold += 50_000;
            s.wallet.gems += 5_000;
            s.wallet.runes += 500;
            addAccountXp(s.account, 3000);
          }
          if (what === 'reset') {
            localStorage.removeItem('gunmunch.save');
            location.reload();
          }
        });
        this.ctx.refresh();
      }),
    );
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      const t = el.querySelector('[data-timer]');
      if (!t || !t.isConnected) {
        window.clearInterval(this.timer);
        return;
      }
      t.textContent = formatCountdown(eventTimeLeft());
    }, 1000);
  }
}
