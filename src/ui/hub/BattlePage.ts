import { CHALLENGE_REWARD_MUL } from '../../data/challenges';
import { ALL_STAGES } from '../../data/maps';
import { challengeUnlocked, mapClears, mapOf, selectedStage, stageStatus } from '../../game/campaign';
import { currentAvatar } from '../../meta/avatars';
import { fmt } from '../fx';
import { formatTime } from '../format';
import { avatarFace } from './profileSheet';
import { focusMap } from './mapPage';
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
  private challenge = false;
  private timer = 0;

  constructor(private readonly ctx: HubCtx) {}

  stop(): void {
    this.showcase.stop();
    window.clearInterval(this.timer);
  }

  render(el: HTMLElement): void {
    const d = this.ctx.data;
    const m = selectedStage(d);
    const map = mapOf(m);
    const missions = map.missions;
    const i = m.stage ?? 0;
    const status = stageStatus(m, d);
    const canChallenge = status !== 'locked' && challengeUnlocked(m, d);
    if (!canChallenge) this.challenge = false;
    const ev = activeEvent();
    const quests = claimableCount(d.quests);
    const last = missions.length - 1;
    const boss = i === last;
    // Progress track: one segment per stage, the boss at the end, the avatar over the selected one.
    const track = missions
      .map((mm, k) => `<i class="trk-seg is-${stageStatus(mm, d)}${k === i ? ' is-here' : ''}${k === last ? ' is-boss' : ''}">${k === last ? ico('boss') : ''}${k === i ? `<span class="trk-pin">${avatarFace(currentAvatar(d))}</span>` : ''}</i>`)
      .join('');
    const cleared = mapClears(map, d);
    const toBoss = last - i;
    const prevStage = ALL_STAGES[ALL_STAGES.indexOf(m) - 1];
    const nextStage = ALL_STAGES[ALL_STAGES.indexOf(m) + 1];
    const nextOpen = nextStage !== undefined && stageStatus(nextStage, d) !== 'locked';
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
      <section class="stage-card is-${status}${this.challenge ? ' is-challenge' : ''}" style="--mc:${map.theme.color};--mc2:${map.theme.color2}">
        <button type="button" class="stage-region" data-gomap>
          <span class="sr-orb">${ico(map.theme.icon)}</span>
          <span class="sr-text"><small>Map ${map.index + 1}</small><b>${map.theme.name}</b></span>
          <span class="sr-count">${ico('star')}${cleared}/${missions.length}</span>
          <span class="sr-go">${ico('map')}</span>
        </button>
        <div class="stage-nav">
          <button type="button" class="stage-step" data-step="-1" aria-label="Previous stage" ${prevStage ? '' : 'disabled'}>${ico('back')}</button>
          <div class="stage-center">
            <span class="stage-tag${boss ? ' is-boss' : ''}">${boss ? `${ico('boss')}Boss` : `Stage ${i + 1}/${missions.length}`}</span>
            <h2 class="stage-title">${m.title}</h2>
          </div>
          <button type="button" class="stage-step is-next" data-step="1" aria-label="Next stage" ${nextOpen ? '' : 'disabled'}>${ico('back')}</button>
        </div>
        <div class="trk">${track}</div>
        <p class="stage-hint">${
          status === 'cleared' && rec
            ? `${ico('check')}<span>${ico('clock')}${formatTime(rec.bestTime)}</span><span>${ico('skull')}${fmt(rec.bestKills)}</span>`
            : boss
              ? `${ico('boss')}${map.theme.bossName}`
              : `${ico('boss')}<span>Boss in <b>${toBoss}</b></span>`
        }</p>
        <button type="button" class="btn-play" data-play ${status === 'locked' ? 'disabled' : ''}>${status === 'locked' ? ico('lock') : ico('play')}<span>Play</span></button>
        ${
          canChallenge
            ? `<button type="button" class="hard-toggle${this.challenge ? ' is-on' : ''}" data-chal aria-pressed="${this.challenge}">
                <span class="ht-ico">${ico('flame')}</span>
                <span class="ht-text"><b>Hard mode</b><small>Tougher foes · ${ico('coin')}×${CHALLENGE_REWARD_MUL} loot</small></span>
                <span class="ht-switch"><i></i></span>
              </button>`
            : ''
        }
      </section>
      ${this.ctx.isDebug() ? `<div class="debug-row"><button type="button" data-dbg="unlock">${d.unlockAll ? 'Lock again' : 'Unlock all'}</button><button type="button" data-dbg="rich">+Riches</button><button type="button" data-dbg="reset">Reset save</button></div>` : ''}`;

    el.querySelector('.hero-scene')?.appendChild(this.showcase.canvas);
    this.showcase.start();
    el.querySelector('.battle-logo')?.addEventListener('click', () => this.ctx.secretTap());
    el.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
      b.addEventListener('click', () => {
        const target = Number(b.dataset.step) < 0 ? prevStage : nextStage;
        if (!target || stageStatus(target, this.ctx.data) === 'locked') return;
        this.ctx.update((s) => (s.selected = target.id));
        this.ctx.refresh();
      }),
    );
    el.querySelector('[data-gomap]')?.addEventListener('click', () => {
      focusMap(map.index);
      this.ctx.go('map');
    });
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
          if (what === 'unlock') s.unlockAll = !s.unlockAll;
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
