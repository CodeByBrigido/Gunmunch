import { findMission } from '../../data/maps';
import { missionCode } from '../../data/missions';
import { DUNGEON_RULES, DUNGEONS } from '../../meta/dungeons';
import { addVideoKey, canWatchForKey, dungeonKeysLeft, dungeonStage, dungeonUnlocked } from '../../meta/profile';
import { formatCountdown, msToNextDay } from '../../meta/time';
import { ico } from '../icons';
import type { HubCtx } from './Hub';
import { bundleChips } from './sheets';

/** What each dungeon is for, in two words. */
const PURPOSE: Record<string, string> = { goldVault: 'Gold farm', runeMine: 'Rune farm', armory: 'Gear crates' };

export function renderDungeons(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const cards = DUNGEONS.map((dg, i) => {
    const open = dungeonUnlocked(d, dg);
    const keys = dungeonKeysLeft(d, dg);
    const stage = dungeonStage(d, dg);
    const total = DUNGEON_RULES.keysPerDay + (d.dungeons.videoKeys[dg.id] ?? 0);
    const pips = Array.from({ length: total }, (_, k) => `<i class="${k < keys ? 'is-on' : ''}">${ico('key')}</i>`).join('');
    const unlockBy = findMission(dg.unlockMission);
    const action = !open
      ? `<span class="dg-btn is-locked">${ico('lock')}<span>${unlockBy ? missionCode(unlockBy) : ''}</span></span>`
      : keys > 0
        ? `<button type="button" class="dg-btn is-go" data-enter="${dg.id}">${ico('play')}<small>−1${ico('key')}</small></button>`
        : canWatchForKey(d, dg)
          ? `<button type="button" class="dg-btn is-video" data-key="${dg.id}">${ico('video')}<span>+1</span>${ico('key')}</button>`
          : `<span class="dg-btn is-wait">${ico('clock')}<span>${formatCountdown(msToNextDay())}</span></span>`;
    return `
      <article class="dg-card2${open ? '' : ' is-locked'}" style="--i:${i};--dc:${dg.color}">
        <div class="dg-top">
          <div class="dg-art">${ico(dg.icon)}<span class="dg-door">${ico('door')}</span></div>
          <div class="dg-title">
            <h3>${dg.name}</h3>
            <small>${PURPOSE[dg.id] ?? ''}</small>
          </div>
          ${open ? `<span class="dg-lv"><small>Lv</small><b>${stage}</b></span>` : ''}
        </div>
        <div class="dg-row">
          <span class="dg-reward">${ico('gift')}${bundleChips(dg.reward(stage))}</span>
          ${action}
        </div>
        ${open ? `<span class="dg-keys">${pips}</span>` : ''}
      </article>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('door')}Dungeons<span class="page-sub">${ico('key')}${ico('clock')}${formatCountdown(msToNextDay())}</span></h2>
    <div class="dg-list">${cards}
      <article class="dg-soon" style="--i:${DUNGEONS.length}">${ico('door')}<b>More dungeons coming soon</b></article>
    </div>`;

  el.querySelectorAll<HTMLButtonElement>('[data-enter]').forEach((b) =>
    b.addEventListener('click', () => {
      const dg = DUNGEONS.find((x) => x.id === b.dataset.enter);
      if (!dg) return;
      ctx.start({ kind: 'dungeon', dungeon: dg, stage: dungeonStage(ctx.data, dg) });
    }),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((b) =>
    b.addEventListener('click', async () => {
      const dg = DUNGEONS.find((x) => x.id === b.dataset.key);
      if (!dg) return;
      b.disabled = true;
      if (await ctx.ads.play()) {
        ctx.update((s) => addVideoKey(s, dg));
        ctx.toast(`+1 ${ico('key')}`, 'good');
      }
      ctx.refresh();
    }),
  );
}
