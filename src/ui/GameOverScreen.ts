import { formatTime } from './format';

export interface GameOverSummary {
  time: number;
  kills: number;
  level: number;
}

/** Minimal defeat screen. Phase 4 replaces it with the full results screen and rewards. */
export class GameOverScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onRetry: () => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen game-over';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'go-title');
    root.appendChild(this.el);
  }

  show(summary: GameOverSummary): void {
    this.el.innerHTML = `
      <div class="panel">
        <h2 id="go-title">You were overrun</h2>
        <dl class="results">
          <div><dt>Survived</dt><dd>${formatTime(summary.time)}</dd></div>
          <div><dt>Kills</dt><dd>${summary.kills}</dd></div>
          <div><dt>Level reached</dt><dd>${summary.level}</dd></div>
        </dl>
        <button type="button" class="btn-primary" data-retry>Try again</button>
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
