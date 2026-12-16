import type { Rewards, RunReport } from '../game/rewards';
import { formatTime } from './format';

/** End of run (victory or defeat): mission stats and the reward summary. */
export class ResultsScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onRetry: () => void,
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

  show(report: RunReport, rewards: Rewards, missionName: string): void {
    const won = report.outcome === 'victory';
    this.el.dataset.outcome = report.outcome;
    this.el.innerHTML = `
      <div class="panel">
        <p class="panel-kicker">${missionName}</p>
        <h2 id="results-title">${won ? 'Mission complete' : 'You were overrun'}</h2>
        <dl class="results">
          <div><dt>Time</dt><dd>${formatTime(report.time)}</dd></div>
          <div><dt>Kills</dt><dd>${report.kills}</dd></div>
          <div><dt>Elites defeated</dt><dd>${report.elitesKilled}</dd></div>
          <div><dt>Boss</dt><dd>${report.bossDefeated ? 'Defeated' : '—'}</dd></div>
          <div><dt>Level reached</dt><dd>${report.level}</dd></div>
        </dl>
        <h3 class="rewards-title">Rewards${won ? '' : ' <small>(60% on defeat)</small>'}</h3>
        <div class="rewards">
          <div class="reward is-gold"><span class="reward-icon" aria-hidden="true"></span><b>${rewards.gold}</b><span>Gold</span></div>
          <div class="reward is-bxp"><span class="reward-icon" aria-hidden="true"></span><b>${rewards.battleXp}</b><span>Battle XP</span></div>
        </div>
        <p class="panel-note">Rewards are calculated but not saved yet (the hub comes next).</p>
        <button type="button" class="btn-primary" data-retry>${won ? 'Play again' : 'Try again'}</button>
      </div>`;
    this.el.querySelector('[data-retry]')?.addEventListener('click', () => {
      this.hide();
      this.onRetry();
    });
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
  }
}
