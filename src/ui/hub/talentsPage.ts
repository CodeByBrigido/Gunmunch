import { findTalent, TALENT_BRANCHES, TALENTS, talentCost, talentEffectText, talentState, TIER_LEVELS } from '../../meta/talents';
import { upgradeTalent } from '../../meta/profile';
import { fmt, replay } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

const BRANCH_ICON = { offense: 'sword', defense: 'shield', utility: 'boot' } as const;

export function renderTalents(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const rows = TIER_LEVELS.map((lvl, tier) => {
    const locked = d.account.level < lvl;
    const cells = TALENT_BRANCHES.map((br) => {
      const t = TALENTS.find((x) => x.branch === br && x.tier === tier)!;
      const lv = d.talents[t.id] ?? 0;
      const st = talentState(t, d.talents, d.account.level);
      const affordable = st === 'open' && d.wallet.gold >= talentCost(t, lv);
      const pips = Array.from({ length: t.maxLevel }, (_, k) => `<i class="${k < lv ? 'is-on' : ''}"></i>`).join('');
      return `<button type="button" class="tal-node is-${st}${lv > 0 ? ' has-lv' : ''}${affordable ? ' can-buy' : ''} b-${br}" data-tal="${t.id}" style="--i:${tier * 3 + TALENT_BRANCHES.indexOf(br)}">
        <span class="tal-ico">${ico(t.icon)}</span><span class="tal-pips">${pips}</span></button>`;
    }).join('');
    return `<div class="tal-row${locked ? ' is-locked' : ''}"><span class="tal-req">${locked ? ico('lock') : ''}Lv ${lvl}</span>${cells}</div>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('tree')}Talents</h2>
    <div class="tal-heads"><span></span>${TALENT_BRANCHES.map((b) => `<span class="b-${b}">${ico(BRANCH_ICON[b])}</span>`).join('')}</div>
    <div class="tal-tree">${rows}</div>`;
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
    const need = d.account.level < TIER_LEVELS[def.tier]! ? `${ico('lock')} Lv ${TIER_LEVELS[def.tier]}` : `${ico('lock')} ${ico('up')}`;
    body.innerHTML = `
      <div class="item-hero tal-hero b-${def.branch}">${ico(def.icon)}<span class="item-lv">${lv}/${def.maxLevel}</span></div>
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
