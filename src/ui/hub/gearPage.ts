import { PLAYER_BASE } from '../../data/player';
import {
  canUpgradeGear,
  compareGear,
  gearName,
  gearStatText,
  gearUpgradeCost,
  RARITY_RULES,
  SLOT_DEFS,
  type GearItem,
  type GearSlot,
} from '../../meta/gear';
import { equipGear, playerModifiers, salvageGear, unequipGear, upgradeGear } from '../../meta/profile';
import { PLAYER_SPRITE } from '../../rendering/sprites';
import { fmt, replay } from '../fx';
import { ico, SLOT_ICON } from '../icons';
import type { HubCtx } from './Hub';

function itemCell(item: GearItem | undefined, slot: GearSlot, i: number, equipped = false): string {
  if (!item) return `<button type="button" class="gear-cell is-empty" data-slot="${slot}" style="--i:${i}">${ico(SLOT_ICON[slot]!)}</button>`;
  return `<button type="button" class="gear-cell r-${item.rarity}${equipped ? ' is-equipped' : ''}" data-item="${item.uid}" style="--i:${i};--rc:${RARITY_RULES[item.rarity].color}">
    ${ico(SLOT_ICON[item.slot]!)}<b class="gear-lv">${item.level}</b></button>`;
}

let portrait: HTMLCanvasElement | null = null;
function heroPortrait(): HTMLCanvasElement {
  if (portrait) return portrait;
  const c = document.createElement('canvas');
  const size = 220;
  c.width = c.height = size;
  c.className = 'gear-hero';
  const g = c.getContext('2d');
  if (g) {
    g.translate(size / 2, size / 2);
    g.scale(2.6, 2.6);
    g.rotate(-Math.PI / 2);
    PLAYER_SPRITE.draw(g, 0);
  }
  portrait = c;
  return c;
}

/** Totals of all permanent bonuses (gear + talents), as short chips. */
function totals(ctx: HubCtx): string {
  const mods = playerModifiers(ctx.data);
  const sum = (stat: string, op: 'flat' | 'pct'): number => mods.filter((m) => m.stat === stat && m.op === op).reduce((a, m) => a + m.value, 0);
  const hp = Math.round((PLAYER_BASE.maxHp + sum('maxHp', 'flat')) * (1 + sum('maxHp', 'pct')));
  return [
    `<span>${ico('heart')}${hp}</span>`,
    `<span>${ico('sword')}+${Math.round(sum('damage', 'pct') * 100)}%</span>`,
    `<span>${ico('bolt')}+${Math.round(sum('attackSpeed', 'pct') * 100)}%</span>`,
    `<span>${ico('boot')}+${Math.round(sum('moveSpeed', 'pct') * 100)}%</span>`,
  ].join('');
}

export function renderGear(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const eq = d.gear.equipped;
  const byUid = new Map(d.gear.items.map((i) => [i.uid, i]));
  const slot = (s: GearSlot, i: number): string => itemCell(byUid.get(eq[s] ?? -1), s, i, true);
  const bag = d.gear.items.filter((i) => eq[i.slot] !== i.uid).sort(compareGear);
  el.innerHTML = `
    <div class="gear-doll">
      <div class="gear-col">${slot('weapon', 0)}${slot('helmet', 1)}${slot('gloves', 2)}</div>
      <div class="gear-mid"></div>
      <div class="gear-col">${slot('armor', 3)}${slot('boots', 4)}${slot('charm', 5)}</div>
    </div>
    <div class="gear-totals">${totals(ctx)}</div>
    <h3 class="sec-title">${ico('chest')}Bag <small>${bag.length}</small></h3>
    <div class="bag-grid">${bag.length ? bag.map((it, i) => itemCell(it, it.slot, i + 6)).join('') : `<button type="button" class="bag-empty" data-shop>${ico('chest')}${ico('shop')}</button>`}</div>`;
  el.querySelector('.gear-mid')?.appendChild(heroPortrait());
  el.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((b) => b.addEventListener('click', () => openItem(ctx, Number(b.dataset.item))));
  el.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach((b) =>
    b.addEventListener('click', () => {
      const s = b.dataset.slot as GearSlot;
      const best = d.gear.items.filter((i) => i.slot === s).sort(compareGear)[0];
      if (best) openItem(ctx, best.uid);
      else ctx.toast(`${ico(SLOT_ICON[s]!)} → ${ico('shop')}`);
    }),
  );
  el.querySelector('[data-shop]')?.addEventListener('click', () => ctx.go('shop'));
}

function openItem(ctx: HubCtx, uid: number): void {
  const render = (wrap: HTMLElement): void => {
    const item = ctx.data.gear.items.find((i) => i.uid === uid);
    if (!item) {
      ctx.closeSheet();
      return;
    }
    const equipped = ctx.data.gear.equipped[item.slot] === uid;
    const current = ctx.data.gear.items.find((i) => i.uid === ctx.data.gear.equipped[item.slot]);
    const cost = gearUpgradeCost(item);
    const can = canUpgradeGear(item);
    const afford = ctx.data.wallet.gold >= cost.gold && ctx.data.wallet.runes >= cost.runes;
    const next = { ...item, level: item.level + 1 };
    const body = wrap.querySelector('.sheet-body')!;
    body.innerHTML = `
      <div class="item-hero r-${item.rarity}" style="--rc:${RARITY_RULES[item.rarity].color}">
        ${ico(SLOT_ICON[item.slot]!)}
        <span class="item-lv">Lv ${item.level}/${RARITY_RULES[item.rarity].maxLevel}</span>
      </div>
      <h2 class="item-name" style="color:${RARITY_RULES[item.rarity].color}">${gearName(item)}</h2>
      <p class="item-slot">${SLOT_DEFS[item.slot].name} · ${item.rarity}</p>
      <div class="item-stat"><b>${gearStatText(item)}</b>${can ? `<span class="arrow">→</span><b class="next">${gearStatText(next)}</b>` : ''}</div>
      ${!equipped && current ? `<p class="item-compare">${ico(SLOT_ICON[item.slot]!)} ${gearStatText(current)}</p>` : ''}
      <div class="item-actions">
        ${
          can
            ? `<button type="button" class="btn-upgrade" data-up ${afford ? '' : 'disabled'}>${ico('up')}<span>${ico('coin')}${fmt(cost.gold)}</span><span>${ico('rune')}${cost.runes}</span></button>`
            : `<span class="maxed">MAX</span>`
        }
        <button type="button" class="btn-equip${equipped ? ' is-on' : ''}" data-eq>${equipped ? ico('check') : ico('armor')}<span>${equipped ? 'Equipped' : 'Equip'}</span></button>
        ${equipped ? '' : `<button type="button" class="btn-salvage" data-salvage aria-label="Salvage">${ico('recycle')}</button>`}
      </div>`;
    body.querySelector('[data-up]')?.addEventListener('click', (e) => {
      let ok = false;
      ctx.update((s) => (ok = upgradeGear(s, uid)));
      if (ok) {
        render(wrap);
        replay(wrap.querySelector('.item-hero'), 'level-pop');
        ctx.refresh();
      } else replay(e.currentTarget as Element, 'shake');
    });
    body.querySelector('[data-eq]')?.addEventListener('click', () => {
      ctx.update((s) => (equipped ? unequipGear(s, uid) : equipGear(s, uid)));
      render(wrap);
      ctx.refresh();
    });
    body.querySelector('[data-salvage]')?.addEventListener('click', (e) => {
      let back = null as ReturnType<typeof salvageGear>;
      ctx.update((s) => (back = salvageGear(s, uid)));
      ctx.closeSheet();
      if (back) ctx.showRewards(back, undefined, e.currentTarget as Element);
    });
  };
  ctx.openSheet('sheet-item', '<div class="sheet-body"></div>', render);
}
