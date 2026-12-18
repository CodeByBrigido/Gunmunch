import { t } from '../i18n';
import type { UpgradeOption } from '../combat/upgrades/upgradePool';
import { createIcon } from '../rendering/icons';

/** Taps are ignored briefly after opening, so a finger still moving can't pick a card by accident. */
const ARM_DELAY_MS = 400;

function tagFor(o: UpgradeOption): string {
  switch (o.kind) {
    case 'weaponNew':
      return t('New weapon');
    case 'passiveNew':
      return t('New skill');
    case 'heal':
      return t('Recovery');
    case 'evolve':
      return t('Evolve');
    default:
      return `Lv ${o.fromLevel} → ${o.toLevel}`;
  }
}

/**
 * Level-up choice. The simulation is paused while this is open (the Run
 * freezes itself whenever an offer exists).
 */
export class LevelUpScreen {
  private readonly el: HTMLDivElement;
  private armed = false;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'screen level-up';
    this.el.hidden = true;
    this.el.dataset.ui = '';
    this.el.setAttribute('role', 'dialog');
    this.el.setAttribute('aria-labelledby', 'lu-title');
    root.appendChild(this.el);
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(options: readonly UpgradeOption[], level: number, onChoose: (index: number) => void): void {
    this.el.innerHTML = `
      <div class="level-up-inner">
        <h2 id="lu-title">${t('Level up!')}</h2>
        <p class="level-up-sub">Lv ${level}</p>
        <div class="cards"></div>
      </div>`;
    const list = this.el.querySelector('.cards') as HTMLDivElement;
    options.forEach((o, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `card rarity-${o.rarity} kind-${o.kind}`;
      const icon = document.createElement('div');
      icon.className = 'card-icon';
      icon.appendChild(createIcon(o.id, 44));
      if (o.pair) {
        // Recipe hint: the other half of this evolution.
        const pair = document.createElement('span');
        pair.className = 'card-pair';
        pair.appendChild(createIcon(o.kind === 'evolve' && o.from ? o.from : o.pair, 20));
        if (o.kind === 'evolve') {
          const second = document.createElement('span');
          second.className = 'card-pair card-pair-2';
          second.appendChild(createIcon(o.pair, 20));
          icon.appendChild(second);
        }
        icon.appendChild(pair);
      }
      const body = document.createElement('div');
      body.className = 'card-body';
      const head = document.createElement('div');
      head.className = 'card-head';
      const title = document.createElement('span');
      title.className = 'card-title';
      title.textContent = o.title;
      const tag = document.createElement('span');
      tag.className = 'card-tag';
      tag.textContent = tagFor(o);
      head.append(title, tag);
      const text = document.createElement('p');
      text.className = 'card-text';
      text.textContent = o.text;
      body.append(head, text);
      if (o.maxLevel > 0) {
        const pips = document.createElement('div');
        pips.className = 'card-pips';
        pips.setAttribute('aria-label', `Level ${o.toLevel} of ${o.maxLevel}`);
        for (let p = 1; p <= o.maxLevel; p++) {
          const pip = document.createElement('i');
          if (p <= o.fromLevel) pip.className = 'on';
          else if (p === o.toLevel) pip.className = 'next';
          pips.appendChild(pip);
        }
        body.appendChild(pips);
      }
      card.append(icon, body);
      card.addEventListener('click', () => {
        if (!this.armed) return;
        this.hide();
        onChoose(i);
      });
      list.appendChild(card);
    });
    this.armed = false;
    this.el.classList.remove('is-armed');
    this.el.hidden = false;
    window.setTimeout(() => {
      this.armed = true;
      this.el.classList.add('is-armed');
    }, ARM_DELAY_MS);
  }

  hide(): void {
    this.el.hidden = true;
  }
}
