import { findMission } from '../../data/maps';
import { missionCode } from '../../data/missions';
import { DUNGEON_RULES, DUNGEONS, type DungeonDef } from '../../meta/dungeons';
import { addVideoKey, canWatchForKey, dungeonKeysLeft, dungeonStage, dungeonUnlocked } from '../../meta/profile';
import { formatCountdown, msToNextDay } from '../../meta/time';
import { t } from '../../i18n';
import { formatTime } from '../format';
import { replay } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';
import { bundleChips } from './sheets';

/** What each dungeon is for, in two words. */
const PURPOSE: Record<string, string> = { goldVault: 'Gold farm', runeMine: 'Rune farm', armory: 'Gear crates' };

const keysTotal = (ctx: HubCtx, dg: DungeonDef): number => DUNGEON_RULES.keysPerDay + (ctx.data.dungeons.videoKeys[dg.id] ?? 0);

export function renderDungeons(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const cards = DUNGEONS.map((dg, i) => {
    const open = dungeonUnlocked(d, dg);
    const keys = dungeonKeysLeft(d, dg);
    const unlockBy = findMission(dg.unlockMission);
    const btn = open
      ? `<button type="button" class="dg-enter${keys > 0 ? '' : ' is-empty'}" data-open="${dg.id}">${ico('key')}<b>${keys}/${keysTotal(ctx, dg)}</b></button>`
      : `<span class="dg-enter is-locked">${ico('lock')}<b>${unlockBy ? missionCode(unlockBy) : ''}</b></span>`;
    return `
      <article class="dg-card3${open ? '' : ' is-locked'}" style="--i:${i};--dc:${dg.color}">
        <div class="dg-art">${ico(dg.icon)}<span class="dg-door">${ico('door')}</span></div>
        <div class="dg-title">
          <h3>${dg.name}</h3>
          <small>${t(PURPOSE[dg.id] ?? '')}</small>
        </div>
        ${btn}
      </article>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('door')}${t('Dungeons')}<span class="page-sub">${ico('clock')}${formatCountdown(msToNextDay())}</span></h2>
    <div class="dg-list">${cards}
      <article class="dg-soon" style="--i:${DUNGEONS.length}">${ico('door')}<b>${t('More dungeons coming soon')}</b></article>
    </div>`;
  el.querySelectorAll<HTMLButtonElement>('[data-open]').forEach((b) =>
    b.addEventListener('click', () => {
      const dg = DUNGEONS.find((x) => x.id === b.dataset.open);
      if (dg) openDungeon(ctx, dg);
    }),
  );
}

/** Confirm window: pick a level (up to the highest unlocked), see the reward and keys, enter. */
function openDungeon(ctx: HubCtx, dg: DungeonDef): void {
  let level = dungeonStage(ctx.data, dg);
  const render = (wrap: HTMLElement): void => {
    const d = ctx.data;
    const max = dungeonStage(d, dg);
    const keys = dungeonKeysLeft(d, dg);
    const total = keysTotal(ctx, dg);
    const action =
      keys > 0
        ? `<button type="button" class="btn-dg-go" data-enter>${ico('play')}<span>${t('Enter')}</span><small>−1${ico('key')}</small></button>`
        : canWatchForKey(d, dg)
          ? `<button type="button" class="btn-dg-go is-video" data-key>${ico('video')}<span>+1</span>${ico('key')}</button>`
          : `<span class="btn-dg-go is-wait">${ico('clock')}<span>${formatCountdown(msToNextDay())}</span></span>`;
    wrap.querySelector('.sheet-body')!.innerHTML = `
      <div class="dgm-head" style="--dc:${dg.color}">
        <div class="dg-art">${ico(dg.icon)}<span class="dg-door">${ico('door')}</span></div>
        <h2>${dg.name}</h2>
        <small>${t(PURPOSE[dg.id] ?? '')} · ${ico('clock')}${formatTime(DUNGEON_RULES.surviveTime)}</small>
      </div>
      <div class="dgm-level">
        <button type="button" class="dgm-step" data-step="-1" ${level > 1 ? '' : 'disabled'}>${ico('back')}</button>
        <div class="dgm-lv"><small>${t('Level')}</small><b>${level}</b></div>
        <button type="button" class="dgm-step is-next" data-step="1" ${level < max ? '' : 'disabled'}>${ico('back')}</button>
      </div>
      <div class="dgm-reward"><span>${t('Reward')}</span>${bundleChips(dg.reward(level))}</div>
      <div class="dgm-keys">${Array.from({ length: total }, (_, k) => `<i class="${k < keys ? 'is-on' : ''}">${ico('key')}</i>`).join('')}<b>${keys}/${total}</b></div>
      ${action}`;
    wrap.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((b) =>
      b.addEventListener('click', () => {
        level = Math.max(1, Math.min(max, level + Number(b.dataset.step)));
        render(wrap);
        replay(wrap.querySelector('.dgm-lv'), 'level-pop');
      }),
    );
    wrap.querySelector('[data-enter]')?.addEventListener('click', () => {
      ctx.closeSheet();
      ctx.start({ kind: 'dungeon', dungeon: dg, stage: level });
    });
    wrap.querySelector<HTMLButtonElement>('[data-key]')?.addEventListener('click', async (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      b.disabled = true;
      if (await ctx.ads.play()) {
        ctx.update((s) => addVideoKey(s, dg));
        ctx.toast(`+1 ${ico('key')}`, 'good');
        ctx.refresh();
      }
      render(wrap);
    });
  };
  ctx.openSheet('sheet-modal sheet-dungeon', '<div class="sheet-body"></div>', render);
}
