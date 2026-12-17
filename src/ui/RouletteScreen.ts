import type { Random } from '../core/Random';
import type { UpgradeOption } from '../combat/upgrades/upgradePool';
import { createIcon } from '../rendering/icons';
import type { AdService } from './AdPlayer';
import { ico } from './icons';

const SPIN_MS = 2600;
const COLORS = ['#2a4552', '#22394a'];

/**
 * Start-of-run wheel: spins over the starting skills and lands on one.
 * After it lands the player can go, or watch a video to spin once more.
 */
export class RouletteScreen {
  private readonly el: HTMLDivElement;
  private angle = 0;

  constructor(
    root: HTMLElement,
    private readonly ads: AdService,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen roulette';
    this.el.dataset.ui = '';
    this.el.hidden = true;
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  hide(): void {
    this.el.hidden = true;
  }

  /** Spins over `options`; resolves with the chosen one when the player taps Go. */
  show(options: readonly UpgradeOption[], rng: Random, onDone: (pick: UpgradeOption) => void): void {
    const n = options.length;
    const seg = 360 / n;
    const stops = options.map((_, i) => `${COLORS[i % 2]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
    this.el.innerHTML = `
      <div class="wheel-wrap">
        <div class="wheel-pointer"></div>
        <div class="wheel" style="background:conic-gradient(${stops})"></div>
        <div class="wheel-hub">${ico('star')}</div>
      </div>
      <div class="wheel-result"></div>
      <div class="wheel-actions">
        <button type="button" class="btn-respin" data-respin hidden>${ico('video')}<b>Spin again</b></button>
        <button type="button" class="btn-go" data-go hidden>${ico('play')}</button>
      </div>`;
    const wheel = this.el.querySelector<HTMLDivElement>('.wheel')!;
    options.forEach((o, i) => {
      const slot = document.createElement('div');
      slot.className = 'wheel-slot';
      slot.style.transform = `rotate(${(i + 0.5) * seg}deg)`;
      const inner = document.createElement('div');
      inner.className = 'wheel-icon';
      inner.style.transform = `rotate(${-(i + 0.5) * seg}deg)`;
      inner.appendChild(createIcon(o.id, 36));
      const label = document.createElement('span');
      label.className = 'wheel-label';
      label.textContent = o.title;
      inner.appendChild(label);
      slot.appendChild(inner);
      wheel.appendChild(slot);
    });
    this.angle = 0;
    wheel.style.transition = 'none';
    wheel.style.transform = 'rotate(0deg)';
    this.el.hidden = false;

    const result = this.el.querySelector<HTMLDivElement>('.wheel-result')!;
    const go = this.el.querySelector<HTMLButtonElement>('[data-go]')!;
    const respin = this.el.querySelector<HTMLButtonElement>('[data-respin]')!;
    let pick = options[0]!;
    let respun = false;

    const spin = (): void => {
      const idx = Math.floor(rng.next() * n);
      pick = options[idx]!;
      go.hidden = true;
      respin.hidden = true;
      result.classList.remove('is-on');
      // Land the segment's centre under the pointer (top), after several turns.
      const target = 360 - (idx + 0.5) * seg + (rng.next() - 0.5) * seg * 0.5;
      const base = this.angle - (this.angle % 360);
      this.angle = base + 360 * 5 + target;
      void wheel.offsetWidth;
      wheel.style.transition = `transform ${SPIN_MS}ms cubic-bezier(.12,.72,.12,1)`;
      wheel.style.transform = `rotate(${this.angle}deg)`;
      window.setTimeout(() => {
        result.innerHTML = '';
        const icon = document.createElement('div');
        icon.className = 'wr-icon';
        icon.appendChild(createIcon(pick.id, 56));
        const text = document.createElement('div');
        text.className = 'wr-text';
        text.innerHTML = `<b></b><span></span>`;
        text.querySelector('b')!.textContent = pick.title;
        text.querySelector('span')!.textContent = pick.text;
        result.append(icon, text);
        result.classList.add('is-on');
        go.hidden = false;
        respin.hidden = respun;
      }, SPIN_MS + 80);
    };

    go.onclick = () => {
      this.hide();
      onDone(pick);
    };
    respin.onclick = async () => {
      respin.disabled = true;
      if (await this.ads.play()) {
        respun = true;
        spin();
      }
      respin.disabled = false;
    };
    window.setTimeout(spin, 250);
  }
}
