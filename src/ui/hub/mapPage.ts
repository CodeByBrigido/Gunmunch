import { MAPS } from '../../data/maps';
import { missionCode, type MissionDef } from '../../data/missions';
import { STAGES_PER_MAP } from '../../data/themes';
import { mapClears, mapOf, mapUnlocked, selectedStage, stageStatus } from '../../game/campaign';
import { currentAvatar } from '../../meta/avatars';
import { fmt, replay } from '../fx';
import { formatTime } from '../format';
import { ico } from '../icons';
import type { HubCtx } from './Hub';
import { avatarFace } from './profileSheet';

/** Horizontal position (%) of each stage on a region's winding road. */
const ROAD_X: readonly number[] = [50, 76, 62, 28, 22, 48, 72];
/** Vertical spacing between stages, in px. */
const STEP = 92;

/** Smooth path through the stage points (SVG units: x in %, y in px). */
function roadPath(): string {
  const pts = ROAD_X.map((x, k) => [x, 46 + k * STEP] as const);
  let d = `M${pts[0]![0]},0 L${pts[0]![0]},${pts[0]![1]}`;
  for (let k = 1; k < pts.length; k++) {
    const [x0, y0] = pts[k - 1]!;
    const [x1, y1] = pts[k]!;
    const my = (y0 + y1) / 2;
    d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
  }
  return d;
}

/**
 * Map tab: the whole campaign as one journey, top to bottom. Each map is a
 * themed region with its seven stages on a winding road; the player's
 * avatar marks where they are. Tapping a stage opens a short preview.
 */
export function renderMap(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const current = selectedStage(d);
  const total = MAPS.reduce((a, m) => a + mapClears(m, d), 0);
  const face = avatarFace(currentAvatar(d));
  const road = roadPath();
  const height = 46 + (STAGES_PER_MAP - 1) * STEP + 76;
  const regions = MAPS.map((m, i) => {
    const open = mapUnlocked(m, d);
    const clears = mapClears(m, d);
    const prev = MAPS[i - 1];
    const nodes = m.missions
      .map((s, k) => {
        const st = stageStatus(s, d);
        const boss = k === STAGES_PER_MAP - 1;
        const here = s.id === current.id;
        const inner = boss ? ico('boss') : st === 'locked' ? ico('lock') : st === 'cleared' ? ico('check') : `<b>${k + 1}</b>`;
        return `<button type="button" class="jn-node is-${st}${boss ? ' is-boss' : ''}${here ? ' is-here' : ''}" data-stage="${s.id}"
            style="left:${ROAD_X[k]}%;top:${46 + k * STEP}px;--i:${k}" aria-label="${missionCode(s)} ${s.title}">
          ${here ? `<span class="jn-pin">${face}</span>` : ''}
          <span class="jn-dot">${inner}</span>
          <small>${s.title}</small>
        </button>`;
      })
      .join('');
    return `<section class="jn-region${open ? '' : ' is-locked'}${clears === STAGES_PER_MAP ? ' is-done' : ''}" style="--mc:${m.theme.color};--mc2:${m.theme.color2};--i:${Math.min(i, 6)}">
      <header class="jn-banner">
        <span class="jn-orb">${ico(m.theme.icon)}</span>
        <span class="jn-title"><small>Map ${i + 1}</small><b>${m.theme.name}</b></span>
        ${
          open
            ? `<span class="jn-count${clears === STAGES_PER_MAP ? ' is-full' : ''}">${ico('star')}${clears}/${STAGES_PER_MAP}</span>`
            : `<span class="jn-lock">${ico('lock')}${prev ? missionCode(prev.missions[STAGES_PER_MAP - 1]!) : ''}</span>`
        }
      </header>
      <div class="jn-road" style="height:${height}px">
        <svg viewBox="0 0 100 ${height}" preserveAspectRatio="none"><path class="jn-path-bg" d="${road}"/><path class="jn-path" d="${road}"/></svg>
        ${nodes}
      </div>
    </section>`;
  }).join('');
  el.innerHTML = `
    <h2 class="page-title">${ico('map')}Map <small class="map-total">${ico('star')}${total}/${MAPS.length * STAGES_PER_MAP}</small></h2>
    <div class="journey">${regions}</div>
    <button type="button" class="jn-here-btn" aria-label="Where am I">${face}</button>`;

  const here = el.querySelector<HTMLElement>('.jn-node.is-here');
  const toHere = (smooth: boolean): void => here?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  requestAnimationFrame(() => toHere(false));
  el.querySelector('.jn-here-btn')?.addEventListener('click', () => {
    toHere(true);
    if (here) replay(here, 'bump');
  });
  el.querySelectorAll<HTMLButtonElement>('[data-stage]').forEach((b) =>
    b.addEventListener('click', () => {
      const s = MAPS.flatMap((m) => m.missions).find((m) => m.id === b.dataset.stage)!;
      if (stageStatus(s, ctx.data) === 'locked') {
        replay(b, 'shake');
        return;
      }
      openStage(ctx, s);
    }),
  );
}

/** Stage preview: where it is, what it is, and a Play button. */
function openStage(ctx: HubCtx, s: MissionDef): void {
  const d = ctx.data;
  const map = mapOf(s);
  const k = s.stage ?? 0;
  const boss = k === STAGES_PER_MAP - 1;
  const rec = d.missions[s.id];
  const st = stageStatus(s, d);
  const stats = st === 'cleared' && rec
    ? `<div class="sp-stats"><span>${ico('clock')}<b>${formatTime(rec.bestTime)}</b></span><span>${ico('skull')}<b>${fmt(rec.bestKills)}</b></span><span>${ico('check')}<b>${rec.clears}</b></span></div>`
    : '';
  ctx.openSheet(
    'sheet-stage',
    `<div class="sp" style="--mc:${map.theme.color};--mc2:${map.theme.color2}">
      <span class="sp-orb">${ico(boss ? 'boss' : map.theme.icon)}</span>
      <small class="sp-where">Map ${map.index + 1} · ${map.theme.name}</small>
      <h2 class="sp-name">${s.title}</h2>
      <span class="sp-tag${boss ? ' is-boss' : ''}">${boss ? `${ico('boss')}Boss stage` : `Stage ${k + 1}/${STAGES_PER_MAP}`}</span>
      ${stats}
      <button type="button" class="btn-play sp-play" data-go>${ico('play')}<span>Play</span></button>
    </div>`,
    (wrap) => {
      wrap.querySelector('[data-go]')?.addEventListener('click', () => {
        ctx.update((save) => (save.selected = s.id));
        ctx.closeSheet();
        ctx.start({ kind: 'mission', mission: s, challenge: false });
      });
    },
  );
}
