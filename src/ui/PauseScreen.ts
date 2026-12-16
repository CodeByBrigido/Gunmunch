import type { RunState } from '../game/RunState';
import { buildList } from './buildList';
import { formatTime } from './format';

/** Pause menu: current build, resume, restart. Opened by the pause button or when the app is hidden. */
export class PauseScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onResume: () => void,
    private readonly onRestart: () => void,
    private readonly onQuit: () => void,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen pause-screen';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'pause-title');
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(s: RunState): void {
    this.el.innerHTML = `
      <div class="panel">
        <h2 id="pause-title">Paused</h2>
        <p class="panel-sub">${s.config.mission?.name ?? 'Sandbox'} · ${formatTime(s.time)} · Lv ${s.progress.level}</p>
        <div class="build-slot"></div>
        <button type="button" class="btn-primary" data-resume>Resume</button>
        <button type="button" class="btn-secondary" data-restart>Restart mission</button>
        <button type="button" class="btn-secondary btn-danger" data-quit>Quit mission</button>
      </div>`;
    this.el.querySelector('.build-slot')?.replaceWith(buildList(s));
    this.el.querySelector('[data-resume]')?.addEventListener('click', () => this.onResume());
    this.el.querySelector('[data-restart]')?.addEventListener('click', () => this.onRestart());
    // Ends right away, no confirmation (owner request). No rewards for a quit run.
    this.el.querySelector('[data-quit]')?.addEventListener('click', () => this.onQuit());
    this.el.hidden = false;
  }

  hide(): void {
    this.el.hidden = true;
  }
}
