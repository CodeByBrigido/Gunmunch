import type { Rewards, RunReport } from '../game/rewards';
import { formatTime } from './format';

export interface ResultsExtras {
  missionName: string;
  /** e.g. "Gridlock unlocked!", "New best time!" */
  notes: readonly string[];
}

/** End of run (victory or defeat): mission stats, rewards, Continue / Retry. */
export class ResultsScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onRetry: () => void,
    private readonly onContinue: () => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen results-screen';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'results-title');
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(report: RunReport, rewards: Rewards, extras: ResultsExtras): void {
    const won = report.outcome === 'victory';
    this.el.dataset.outcome = report.outcome;
    const notes = extras.notes.map((n) => `<p class="results-note">${n}</p>`).join('');
    this.el.innerHTML = `
      <div class="panel">
        <p class="panel-kicker">${extras.missionName}${report.challenge ? ' · <b class="tag-challenge">Challenge</b>' : ''}</p>
        <h2 id="results-title">${won ? 'Mission complete' : 'You were overrun'}</h2>
        ${notes}
        <dl class="results">
          <div><dt>Time</dt><dd>${formatTime(report.time)}</dd></div>
          <div><dt>Kills</dt><dd>${report.kills}</dd></div>
          <div><dt>Elites defeated</dt><dd>${report.elitesKilled}</dd></div>
          <div><dt>Boss</dt><dd>${report.bossDefeated ? 'Defeated' : '—'}</dd></div>
          <div><dt>Level reached</dt><dd>${report.level}</dd></div>
        </dl>
        <h3 class="rewards-title">Rewards${won ? '' : ' <small>(60% on defeat)</small>'}${report.challenge ? ' <small>(×1.5 Challenge)</small>' : ''}</h3>
        <div class="rewards">
          <div class="reward is-gold"><span class="reward-icon" aria-hidden="true"></span><b>${rewards.gold}</b><span>Gold</span></div>
          <div class="reward is-bxp"><span class="reward-icon" aria-hidden="true"></span><b>${rewards.battleXp}</b><span>Battle XP</span></div>
        </div>
        <p class="panel-note">Saved on this device. Spending arrives with the hub.</p>
        <button type="button" class="btn-primary" data-continue>Continue</button>
        <button type="button" class="btn-secondary" data-retry>${won ? 'Play again' : 'Try again'}</button>
      </div>`;
    this.el.querySelector('[data-retry]')?.addEventListener('click', () => {
      this.hide();
      this.onRetry();
    });
    this.el.querySelector('[data-continue]')?.addEventListener('click', () => {
      this.hide();
      this.onContinue();
    });
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
  }
}
