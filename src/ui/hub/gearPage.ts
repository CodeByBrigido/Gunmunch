import { t } from '../../i18n';
import {
  canFuse,
  canUpgradeGear,
  compareGear,
  FUSE_COUNT,
  GEAR_SLOTS,
  nextRarity,
  gearBonusText,
  gearName,
  gearStatText,
  gearUpgradeCost,
  RARITY_RULES,
  SLOT_DEFS,
  type GearItem,
  type GearSlot,
} from '../../meta/gear';
import { equipGear, fuseGear, unequipGear, upgradeGear } from '../../meta/profile';
import { heroLook } from '../../meta/heroLook';
import { gearIco } from '../gearArt';
import { playerSprite } from '../../rendering/sprites';
import type { SaveData } from '../../persistence/SaveRepository';
import { fmt, replay } from '../fx';
import { ico, SLOT_ICON } from '../icons';
import type { HubCtx } from './Hub';

function itemCell(item: GearItem | undefined, slot: GearSlot, i: number, equipped = false, fusable = false): string {
  if (!item) return `<button type="button" class="gear-cell is-empty" data-slot="${slot}" style="--i:${i}">${ico(SLOT_ICON[slot]!)}</button>`;
  return `<button type="button" class="gear-cell r-${item.rarity}${equipped ? ' is-equipped' : ''}${fusable ? ' can-fuse' : ''}" data-item="${item.uid}" style="--i:${i};--rc:${RARITY_RULES[item.rarity].color}">
    ${gearIco(item.slot, item.kind)}<b class="gear-lv">${item.level}</b>${fusable ? `<i class="fuse-badge">${ico('up')}</i>` : ''}</button>`;
}

/** Bag filter (kept while the app runs). */
let filter: GearSlot | 'all' = 'all';

/** How many items share this one's slot and rarity (itself included). */
function copies(items: readonly GearItem[], item: GearItem): number {
  return items.filter((i) => i.slot === item.slot && i.rarity === item.rarity).length;
}

export function renderGear(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const eq = d.gear.equipped;
  const byUid = new Map(d.gear.items.map((i) => [i.uid, i]));
  const slot = (s: GearSlot, i: number): string => {
    const it = byUid.get(eq[s] ?? -1);
    return itemCell(it, s, i, true, !!it && canFuse(d.gear.items, it, Object.values(eq)));
  };
  const eqUids = Object.values(eq);
  const all = d.gear.items.filter((i) => eq[i.slot] !== i.uid).sort(compareGear);
  const bag = filter === 'all' ? all : all.filter((i) => i.slot === filter);
  const fusable = (it: GearItem): boolean => canFuse(d.gear.items, it, eqUids);
  const chips = (['all', ...GEAR_SLOTS] as const)
    .map((f) => {
      const n = f === 'all' ? all.length : all.filter((i) => i.slot === f).length;
      return `<button type="button" class="bag-chip${filter === f ? ' is-on' : ''}" data-filter="${f}" ${n === 0 && f !== 'all' ? 'disabled' : ''}>${f === 'all' ? `<b>${t('All')}</b>` : ico(SLOT_ICON[f]!)}</button>`;
    })
    .join('');
  el.innerHTML = `
    <div class="gear-doll">
      <div class="gear-col">${slot('weapon', 0)}${slot('helmet', 1)}${slot('gloves', 2)}</div>
      <div class="gear-mid"><canvas class="hero-top" aria-hidden="true"></canvas></div>
      <div class="gear-col">${slot('armor', 3)}${slot('boots', 4)}${slot('charm', 5)}</div>
    </div>
    <div class="bag-filters">${chips}</div>
    <div class="bag-grid">${bag.length ? bag.map((it, i) => itemCell(it, it.slot, i + 6, false, fusable(it))).join('') : `<button type="button" class="bag-empty" data-shop>${ico('chest')}${ico('shop')}</button>`}</div>`;
  drawHeroTop(el.querySelector('.hero-top')!, d);
  el.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter as GearSlot | 'all';
      ctx.refresh();
    }),
  );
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
    const up = nextRarity(item.rarity);
    const have = Math.min(FUSE_COUNT, copies(ctx.data.gear.items, item));
    const fuseOk = canFuse(ctx.data.gear.items, item, Object.values(ctx.data.gear.equipped));
    const fuse = up
      ? `<button type="button" class="btn-fuse${fuseOk ? ' is-ready' : ''}" data-fuse ${fuseOk ? '' : 'disabled'} style="--nc:${RARITY_RULES[up].color}">
          <span class="fuse-pips">${Array.from({ length: FUSE_COUNT }, (_, k) => `<i class="${k < have ? 'is-on' : ''}"></i>`).join('')}</span>
          <b>${t('Fuse')}</b><small>${have}/${FUSE_COUNT}</small><i class="fuse-to"></i></button>`
      : '';
    const body = wrap.querySelector('.sheet-body')!;
    body.innerHTML = `
      <div class="item-hero r-${item.rarity}" style="--rc:${RARITY_RULES[item.rarity].color}">
        ${gearIco(item.slot, item.kind)}
        <span class="item-lv">Lv ${item.level}/${RARITY_RULES[item.rarity].maxLevel}</span>
      </div>
      <h2 class="item-name" style="color:${RARITY_RULES[item.rarity].color}">${gearName(item)}</h2>
      <p class="item-slot">${SLOT_DEFS[item.slot].name} · ${t(item.rarity[0]!.toUpperCase() + item.rarity.slice(1))}</p>
      <div class="item-stat"><b>${gearStatText(item)}</b>${can ? `<span class="arrow">→</span><b class="next">${gearStatText(next)}</b>` : ''}</div>
      <p class="item-bonus">${ico('star')}${gearBonusText(item)}</p>
      ${!equipped && current ? `<p class="item-compare">${gearIco(current.slot, current.kind)} ${gearStatText(current)} · ${gearBonusText(current)}</p>` : ''}
      <div class="item-actions">
        ${
          can
            ? `<button type="button" class="btn-upgrade" data-up ${afford ? '' : 'disabled'}>${ico('up')}<span>${ico('coin')}${fmt(cost.gold)}</span><span>${ico('rune')}${cost.runes}</span></button>`
            : `<span class="maxed">MAX</span>`
        }
        <button type="button" class="btn-equip${equipped ? ' is-on' : ''}" data-eq>${equipped ? ico('check') : ico('armor')}<span>${t(equipped ? 'Equipped' : 'Equip')}</span></button>
      </div>
      ${fuse}`;
    body.querySelector('[data-fuse]')?.addEventListener('click', () => {
      let out = null as GearItem | null;
      ctx.update((s) => (out = fuseGear(s, uid)));
      if (!out) return;
      render(wrap);
      const hero = wrap.querySelector('.item-hero');
      replay(hero, 'fuse-burst');
      ctx.toast(`${ico('up')} ${gearName(out)}`, 'good');
      ctx.refresh();
    });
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
  };
  ctx.openSheet('sheet-item', '<div class="sheet-body"></div>', render);
}

/** The hero as seen in a run: top-down, facing up, standing still. */
function drawHeroTop(canvas: HTMLCanvasElement, d: Readonly<SaveData>): void {
  const sprite = playerSprite(heroLook(d));
  const scale = 2.3;
  const w = sprite.h * scale;
  const h = sprite.w * scale;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const c = canvas.getContext('2d');
  if (!c) return;
  c.scale(dpr, dpr);
  c.translate(w / 2, h / 2);
  c.rotate(-Math.PI / 2);
  c.scale(scale, scale);
  sprite.draw(c, 0);
}
