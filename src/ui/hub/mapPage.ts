import { MAPS, type MapDef } from '../../data/maps';
import { missionCode } from '../../data/missions';
import { mapClears, mapUnlocked, selectedStage, stageStatus } from '../../game/campaign';
import { replay } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Map tab: ten themed maps, each opening a path of seven stages. */
export function renderMap(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const current = selectedStage(d);
  const total = MAPS.reduce((a, m) => a + mapClears(m, d), 0);
  const cards = MAPS.map((m, i) => {
    const open = mapUnlocked(m, d);
    const clears = mapClears(m, d);
    const here = current.map === i;
    const pips = m.missions.map((s, k) => `<i class="${stageStatus(s, d) === 'cleared' ? 'is-on' : ''}${k === 6 ? ' is-boss' : ''}"></i>`).join('');
    const prev = MAPS[i - 1];
    return `<button type="button" class="map-card${open ? '' : ' is-locked'}${here ? ' is-here' : ''}${clears === 7 ? ' is-done' : ''}" data-map="${i}"
        style="--i:${i};--mc:${m.theme.color};--mc2:${m.theme.color2}">
      <span class="map-orb">${ico(m.theme.icon)}<b>${i + 1}</b></span>
      <span class="map-info"><b class="map-name">${m.theme.name}</b><span class="map-pips">${pips}</span></span>
      ${open ? (here ? `<span class="map-here">${ico('play')}</span>` : clears === 7 ? `<span class="map-done">${ico('check')}</span>` : '') : `<span class="map-lock">${ico('lock')}<small>${prev ? missionCode(prev.missions[6]!) : ''}</small></span>`}
    </button>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('map')}Map <small class="map-total">${ico('star')}${total}/${MAPS.length * 7}</small></h2>
    <div class="map-list">${cards}</div>`;
  el.querySelectorAll<HTMLButtonElement>('[data-map]').forEach((b) =>
    b.addEventListener('click', () => {
      const m = MAPS[Number(b.dataset.map)]!;
      if (!mapUnlocked(m, ctx.data)) {
        replay(b, 'shake');
        return;
      }
      openMap(ctx, m);
    }),
  );
  el.querySelector('.is-here')?.scrollIntoView({ block: 'center' });
}

/** Zig-zag positions (percent) for the seven nodes, bottom to top. */
const PATH: readonly [number, number][] = [
  [22, 90],
  [68, 78],
  [34, 64],
  [74, 50],
  [28, 36],
  [66, 22],
  [44, 8],
];

function openMap(ctx: HubCtx, map: MapDef): void {
  const d = ctx.data;
  const current = selectedStage(d);
  const nodes = map.missions
    .map((s, k) => {
      const st = stageStatus(s, d);
      const [x, y] = PATH[k]!;
      const boss = k === 6;
      const inner = st === 'locked' ? ico('lock') : boss ? ico('boss') : st === 'cleared' ? ico('check') : `<b>${k + 1}</b>`;
      return `<button type="button" class="path-node is-${st}${boss ? ' is-boss' : ''}${s.id === current.id ? ' is-current' : ''}" data-stage="${s.id}" style="left:${x}%;top:${y}%;--i:${k}">
        ${inner}<small>${s.title}</small></button>`;
    })
    .join('');
  const line = PATH.map(([x, y]) => `${x},${y}`).join(' ');
  ctx.openSheet(
    'sheet-map',
    `<header class="map-head" style="--mc:${map.theme.color};--mc2:${map.theme.color2}">${ico(map.theme.icon)}<h2>${map.index + 1}. ${map.theme.name}</h2><span>${mapClears(map, d)}/7</span></header>
     <div class="map-board" style="--mc:${map.theme.color};--mc2:${map.theme.color2}">
       <svg class="map-trail" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${line}"/></svg>
       ${nodes}
     </div>`,
    (wrap) => {
      wrap.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((b) =>
        b.addEventListener('click', () => {
          const s = map.missions.find((m) => m.id === b.dataset.stage)!;
          if (stageStatus(s, ctx.data) === 'locked') {
            replay(b, 'shake');
            return;
          }
          ctx.update((save) => (save.selected = s.id));
          ctx.closeSheet();
          ctx.go('battle');
        }),
      );
    },
  );
}
