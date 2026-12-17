import { t } from '../i18n';
import type { AudioSettings } from '../audio/AudioService';
import { ico } from './icons';

/** Pause menu: music / effects switches, resume, restart, quit. */
export class PauseScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onResume: () => void,
    private readonly onRestart: () => void,
    private readonly onQuit: () => void,
    private readonly audio: { get: () => AudioSettings; toggle: (key: keyof AudioSettings) => void },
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

  show(): void {
    this.el.innerHTML = `
      <div class="panel">
        <h2 id="pause-title">${t('Paused')}</h2>
        <div class="pause-audio">
          <button type="button" class="audio-toggle" data-audio="music" aria-label="${t('Music')}">${ico('music')}<i class="audio-slash"></i></button>
          <button type="button" class="audio-toggle" data-audio="sfx" aria-label="${t('Sound effects')}">${ico('sound')}<i class="audio-slash"></i></button>
        </div>
        <button type="button" class="btn-primary" data-resume>${t('Resume')}</button>
        <button type="button" class="btn-secondary" data-restart>${t('Restart mission')}</button>
        <button type="button" class="btn-secondary btn-danger" data-quit>${t('Quit mission')}</button>
      </div>`;
    const sync = (): void => {
      const a = this.audio.get();
      this.el.querySelectorAll<HTMLButtonElement>('[data-audio]').forEach((b) => {
        const on = a[b.dataset.audio as keyof AudioSettings];
        b.classList.toggle('is-off', !on);
        b.setAttribute('aria-pressed', String(on));
      });
    };
    this.el.querySelectorAll<HTMLButtonElement>('[data-audio]').forEach((b) =>
      b.addEventListener('click', () => {
        this.audio.toggle(b.dataset.audio as keyof AudioSettings);
        sync();
        b.classList.remove('pop');
        void b.offsetWidth;
        b.classList.add('pop');
      }),
    );
    sync();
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
