import { t } from '../i18n';
import type { RunReport } from '../game/rewards';
import type { RunRewards } from '../meta/profile';
import { countUp, fmt } from './fx';
import { formatTime } from './format';
import { ico } from './icons';
import { bundleChips } from './hub/sheets';

export interface ResultsInfo {
  /** Short tag such as "1-2 Gridlock" or "Gold Vault Lv 3". */
  tag: string;
  badges: readonly ('first' | 'best' | 'level' | 'challenge')[];
}

const BADGE: Record<ResultsInfo['badges'][number], string> = {
  first: `${ico('star')}FIRST CLEAR`,
  best: `${ico('clock')}NEW BEST`,
  level: `${ico('up')}LEVEL UP`,
  challenge: `${ico('flame')}×1.5`,
};

/**
 * End of run: a big title, four stat icons, the rewards, and a ×2 video
 * button (victory and defeat alike). Rewards are already saved when this
 * opens; the video adds the same amount again.
 */
export class ResultsScreen {
  private readonly el: HTMLDivElement;

  constructor(
    root: HTMLElement,
    private readonly onContinue: () => void,
    private readonly onDouble: () => Promise<boolean>,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen results-screen';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    this.el.setAttribute('role', 'dialog');
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(report: RunReport, rewards: RunRewards, info: ResultsInfo): void {
    const win = report.outcome === 'victory';
    const tiles = [
      { icon: 'coin', v: rewards.gold },
      { icon: 'star', v: rewards.accountXp },
      { icon: 'gem', v: rewards.gems },
    ].filter((t) => t.v > 0);
    this.el.className = `screen results-screen ${win ? 'is-win' : 'is-loss'}`;
    this.el.innerHTML = `
      <div class="res-inner">
        <div class="res-burst"></div>
        <h2 class="res-title">${t(win ? 'VICTORY' : 'DEFEAT')}</h2>
        <p class="res-tag">${info.tag}</p>
        ${info.badges.length ? `<div class="res-badges">${info.badges.map((b, i) => `<span class="res-badge" style="--i:${i}">${BADGE[b]}</span>`).join('')}</div>` : ''}
        <div class="res-stats">
          <span style="--i:0">${ico('clock')}<b>${formatTime(report.time)}</b></span>
          <span style="--i:1">${ico('skull')}<b>${fmt(report.kills)}</b></span>
          <span style="--i:2">${ico('crown')}<b>${report.elitesKilled}</b></span>
          <span style="--i:3">${ico('up')}<b>${report.level}</b></span>
        </div>
        <div class="res-rewards">
          ${tiles.map((t, i) => `<div class="res-tile" style="--i:${i}">${ico(t.icon)}<b data-reward="${t.v}" data-value="0">0</b></div>`).join('')}
          ${rewards.extra ? `<div class="res-tile is-extra" style="--i:${tiles.length}">${bundleChips(rewards.extra)}</div>` : ''}
          ${rewards.crate ? `<div class="res-tile is-crate" style="--i:${tiles.length + 1}">${bundleChips({ chest: { kind: rewards.crate, count: 1 } })}</div>` : ''}
        </div>
        <button type="button" class="btn-double" data-double>${ico('video')}<b>${t('Bonus')} ×2</b></button>
        <div class="res-actions">
          <button type="button" class="btn-collect" data-collect>${ico('check')}<b>${t('Home')}</b></button>
        </div>
      </div>`;
    this.el.hidden = false;
    const nums = Array.from(this.el.querySelectorAll<HTMLElement>('[data-reward]'));
    window.setTimeout(() => nums.forEach((n) => countUp(n, Number(n.dataset.reward), 900, 0)), 450);

    const dbl = this.el.querySelector<HTMLButtonElement>('[data-double]')!;
    dbl.onclick = async () => {
      dbl.disabled = true;
      if (await this.onDouble()) {
        dbl.classList.add('is-used');
        nums.forEach((n) => countUp(n, Number(n.dataset.reward) * 2, 700));
        this.el.querySelectorAll('.res-tile:not(.is-crate)').forEach((t) => t.classList.add('is-doubled'));
        this.el.querySelector('.is-extra')?.insertAdjacentHTML('beforeend', '<b class="x2">×2</b>');
      } else dbl.disabled = false;
    };
    this.el.querySelector<HTMLButtonElement>('[data-collect]')!.onclick = () => this.onContinue();
  }

  hide(): void {
    this.el.hidden = true;
  }
}
