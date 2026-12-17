import { findTalent, ROW_LEVELS, TALENT_ROWS, TALENTS, talentCost, talentEffectText, talentState, type TalentDef } from '../../meta/talents';
import { upgradeTalent } from '../../meta/profile';
import { fmt, replay } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Vertical distance between rows, px. */
const ROW_H = 96;
const TOP = 46;

/** Colour family of a node: offense red, defense blue, utility green, capstone gold. */
function tone(def: TalentDef): string {
  if (def.id === 'apex') return 'apex';
  if ('meta' in def.effect) return 'utility';
  const st = def.effect.stat;
  if (st === 'maxHp' || st === 'regen' || st === 'defense') return 'defense';
  if (st === 'moveSpeed' || st === 'xpGain' || st === 'pickupRadius') return 'utility';
  return 'offense';
}

export function renderTalents(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const lv = (id: string): number => d.talents[id] ?? 0;
  const height = TOP + (TALENT_ROWS - 1) * ROW_H + 70;
  const y = (row: number): number => TOP + row * ROW_H;
  const links = TALENTS.flatMap((t) =>
    t.parents.map((pid) => {
      const p = findTalent(pid)!;
      const lit = lv(pid) > 0 && (lv(t.id) > 0 || talentState(t, d.talents, d.account.level) !== 'locked');
      const done = lv(pid) > 0 && lv(t.id) > 0;
      return `<line x1="${p.x * 100}" y1="${y(p.row)}" x2="${t.x * 100}" y2="${y(t.row)}" class="${done ? 'is-done' : lit ? 'is-lit' : ''}"/>`;
    }),
  ).join('');
  const nodes = TALENTS.map((t, i) => {
    const l = lv(t.id);
    const st = talentState(t, d.talents, d.account.level);
    const affordable = st === 'open' && d.wallet.gold >= talentCost(t, l);
    const pips = Array.from({ length: t.maxLevel }, (_, k) => `<i class="${k < l ? 'is-on' : ''}"></i>`).join('');
    return `<button type="button" class="tal-node is-${st}${l > 0 ? ' has-lv' : ''}${affordable ? ' can-buy' : ''} b-${tone(t)}" data-tal="${t.id}"
      style="--i:${i};left:${8 + t.x * 84}%;top:${y(t.row)}px"><span class="tal-ico">${ico(t.icon)}</span><span class="tal-pips">${pips}</span></button>`;
  }).join('');
  const gates = ROW_LEVELS.map((need, r) =>
    d.account.level < need ? `<span class="tal-gate" style="top:${y(r)}px">${ico('lock')}<b>Lv ${need}</b></span>` : '',
  ).join('');
  const spent = Object.values(d.talents).reduce((a, b) => a + b, 0);
  const total = TALENTS.reduce((a, t) => a + t.maxLevel, 0);
  el.innerHTML = `
    <div class="tal-top">${ico('tree')}<b>${spent}</b><span>/ ${total}</span><i style="--p:${spent / total}"></i></div>
    <div class="tal-tree2" style="height:${height}px">
      <svg class="tal-links" viewBox="0 0 100 ${height}" preserveAspectRatio="none">${links}</svg>
      ${gates}${nodes}
    </div>`;
  el.querySelectorAll<HTMLButtonElement>('[data-tal]').forEach((b) => b.addEventListener('click', () => openTalent(ctx, b.dataset.tal ?? '')));
}

function openTalent(ctx: HubCtx, id: string): void {
  const def = findTalent(id);
  if (!def) return;
  const render = (wrap: HTMLElement): void => {
    const d = ctx.data;
    const lv = d.talents[id] ?? 0;
    const st = talentState(def, d.talents, d.account.level);
    const cost = talentCost(def, lv);
    const body = wrap.querySelector('.sheet-body')!;
    const lvNeed = ROW_LEVELS[def.row]!;
    const parents = def.parents.map((p) => findTalent(p)!).filter((p) => (d.talents[p.id] ?? 0) === 0);
    const need =
      d.account.level < lvNeed
        ? `${ico('lock')} Lv ${lvNeed}`
        : `${ico('lock')} ${parents.map((p) => `<span class="tal-need">${ico(p.icon)}</span>`).join('')}`;
    body.innerHTML = `
      <div class="item-hero tal-hero b-${tone(def)}">${ico(def.icon)}<span class="item-lv">${lv}/${def.maxLevel}</span></div>
      <h2 class="item-name">${def.name}</h2>
      <div class="item-stat"><b>${lv > 0 ? talentEffectText(def, lv) : '—'}</b>${st !== 'maxed' ? `<span class="arrow">→</span><b class="next">${talentEffectText(def, lv + 1)}</b>` : ''}</div>
      <div class="item-actions">
        ${
          st === 'maxed'
            ? '<span class="maxed">MAX</span>'
            : st === 'locked'
              ? `<span class="maxed is-locked">${need}</span>`
              : `<button type="button" class="btn-upgrade" data-up ${d.wallet.gold >= cost ? '' : 'disabled'}>${ico('up')}<span>${ico('coin')}${fmt(cost)}</span></button>`
        }
      </div>`;
    body.querySelector('[data-up]')?.addEventListener('click', (e) => {
      let ok = false;
      ctx.update((s) => (ok = upgradeTalent(s, id)));
      if (ok) {
        render(wrap);
        replay(wrap.querySelector('.item-hero'), 'level-pop');
        ctx.refresh();
      } else replay(e.currentTarget as Element, 'shake');
    });
  };
  ctx.openSheet('sheet-item', '<div class="sheet-body"></div>', render);
}
