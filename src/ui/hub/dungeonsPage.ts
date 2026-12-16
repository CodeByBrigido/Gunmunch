import { findMission } from '../../data/maps';
import { missionCode } from '../../data/missions';
import { DUNGEON_RULES, DUNGEONS } from '../../meta/dungeons';
import { addVideoKey, canWatchForKey, dungeonKeysLeft, dungeonStage, dungeonUnlocked } from '../../meta/profile';
import { formatCountdown, msToNextDay } from '../../meta/time';
import { ico } from '../icons';
import type { HubCtx } from './Hub';
import { bundleChips } from './sheets';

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
      ? `<span class="dg-lock">${ico('lock')}${unlockBy ? missionCode(unlockBy) : ''}</span>`
      : keys > 0
        ? `<button type="button" class="btn-enter" data-enter="${dg.id}">${ico('play')}</button>`
        : canWatchForKey(d, dg)
          ? `<button type="button" class="btn-enter is-video" data-key="${dg.id}">${ico('video')}<b>+1</b>${ico('key')}</button>`
          : `<span class="dg-wait">${ico('clock')}${formatCountdown(msToNextDay())}</span>`;
    return `
      <article class="dg-card${open ? '' : ' is-locked'}" style="--i:${i};--dc:${dg.color}">
        <div class="dg-art">${ico(dg.icon)}<span class="dg-door">${ico('door')}</span></div>
        <div class="dg-main">
          <h3>${dg.name}</h3>
          <div class="dg-stage"><b>${open ? `Lv ${stage}` : '—'}</b><span class="dg-reward">${open ? bundleChips(dg.reward(stage)) : ''}</span></div>
          ${open ? `<div class="dg-keys">${pips}</div>` : ''}
        </div>
        <div class="dg-action">${action}</div>
      </article>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('door')}Dungeons<span class="page-sub">${ico('clock')}${formatCountdown(msToNextDay())}</span></h2>
    <div class="dg-list">${cards}</div>`;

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
