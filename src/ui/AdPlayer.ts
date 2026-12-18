import { ico } from './icons';

/**
 * Rewarded video ads. The web build shows a short simulated ad; the Android
 * app uses AdMob (src/platform/ads.ts) behind the same `play()` promise
 * (true = the reward is earned).
 */
export interface AdService {
  play(): Promise<boolean>;
  /** Consent regions (EEA, UK, some US states): the settings must offer the ad privacy choices. */
  readonly hasPrivacyOptions?: boolean;
  openPrivacyOptions?(): Promise<void>;
}

const SIM_MS = 1800;

export class SimulatedAds implements AdService {
  private busy = false;

  constructor(
    private readonly root: HTMLElement,
    private readonly onWatched: () => void,
  ) {}

  play(): Promise<boolean> {
    if (this.busy) return Promise.resolve(false);
    this.busy = true;
    const el = document.createElement('div');
    el.className = 'ad-player';
    el.dataset.ui = '';
    el.innerHTML = `
      <div class="ad-card">
        <span class="ad-tag">AD</span>
        <div class="ad-art">${ico('video')}</div>
        <div class="ad-bar"><i></i></div>
      </div>`;
    this.root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-on'));
    return new Promise((resolve) => {
      window.setTimeout(() => {
        el.classList.remove('is-on');
        window.setTimeout(() => el.remove(), 250);
        this.busy = false;
        this.onWatched();
        resolve(true);
      }, SIM_MS);
    });
  }
}
