import { t } from '../../i18n';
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

/**
 * Road shapes, one per map (x %, y %), from the first stage (bottom) to the
 * boss. Each map gets its own: zig-zag, S, spiral, serpentine, stairs…
 */
const LAYOUTS: readonly (readonly (readonly [number, number])[])[] = [
  [[20, 90], [76, 79], [26, 65], [76, 51], [26, 37], [74, 23], [50, 9]], // zig-zag
  [[80, 90], [34, 87], [20, 68], [58, 56], [80, 38], [46, 24], [24, 9]], // S
  [[50, 91], [85, 70], [76, 27], [34, 13], [14, 45], [34, 70], [54, 46]], // spiral in
  [[16, 90], [50, 92], [84, 82], [76, 55], [42, 50], [16, 36], [46, 10]], // serpentine
  [[14, 90], [38, 80], [30, 62], [58, 54], [52, 36], [80, 28], [74, 9]], // stairs
  [[12, 78], [32, 62], [52, 79], [72, 62], [86, 42], [58, 28], [28, 12]], // wave
  [[50, 91], [18, 72], [16, 40], [40, 15], [72, 17], [86, 47], [56, 56]], // loop
  [[12, 88], [16, 56], [34, 30], [62, 20], [84, 36], [84, 66], [54, 74]], // hook
  [[50, 92], [20, 80], [50, 67], [80, 54], [50, 41], [20, 28], [50, 10]], // double zig
  [[50, 55], [68, 66], [52, 82], [22, 66], [24, 32], [60, 16], [84, 42]], // spiral out
];

/** Smooth road through the points (Catmull-Rom as cubic Béziers), viewBox 100×100. */
function roadPath(pts: readonly (readonly [number, number])[]): string {
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[k - 1] ?? pts[k]!;
    const p1 = pts[k]!;
    const p2 = pts[k + 1]!;
    const p3 = pts[k + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]!.toFixed(1)},${c1[1]!.toFixed(1)} ${c2[0]!.toFixed(1)},${c2[1]!.toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

/** Map page shown last (kept while the hub is open). */
let shown = -1;

/** Opens the Map tab on this map next time (e.g. from the Battle card). */
export function focusMap(index: number): void {
  shown = index;
}

/**
 * Map tab: one map per page, swiped left and right. Each map has its own road
 * shape; stages open one by one and the next map stays fully locked until the
 * boss of the previous one falls. The player's avatar marks the current stage.
 */
export function renderMap(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const current = selectedStage(d);
  const total = MAPS.reduce((a, m) => a + mapClears(m, d), 0);
  const face = avatarFace(currentAvatar(d));
  if (shown < 0) shown = current.map ?? 0;
  const pages = MAPS.map((m, i) => {
    const open = mapUnlocked(m, d);
    const pts = LAYOUTS[i % LAYOUTS.length]!;
    const prev = MAPS[i - 1];
    const nodes = open
      ? m.missions
          .map((s, k) => {
            const st = stageStatus(s, d);
            const boss = k === STAGES_PER_MAP - 1;
            const here = s.id === current.id;
            const inner = boss ? ico('boss') : st === 'locked' ? ico('lock') : st === 'cleared' ? ico('check') : `<b>${k + 1}</b>`;
            const [x, y] = pts[k]!;
            return `<button type="button" class="jn-node is-${st}${boss ? ' is-boss' : ''}${here ? ' is-here' : ''}" data-stage="${s.id}"
                style="left:${x}%;top:${y}%;--i:${k}" aria-label="${missionCode(s)} ${s.title}">
              ${here ? `<span class="jn-pin">${face}</span>` : ''}
              <span class="jn-dot">${inner}</span>
              <small>${s.title}</small>
            </button>`;
          })
          .join('')
      : `<div class="mp-locked">
          <span class="mp-lock-ico">${ico('lock')}</span>
          <b>${ico('boss')}${prev ? prev.theme.bossName : ''}</b>
          <small>${prev ? missionCode(prev.missions[STAGES_PER_MAP - 1]!) : ''}</small>
        </div>`;
    return `<section class="mp-page${open ? '' : ' is-locked'}" data-page="${i}" style="--mc:${m.theme.color};--mc2:${m.theme.color2}">
      <div class="mp-board">
        <span class="mp-mark">${ico(m.theme.icon)}</span>
        <svg class="mp-road" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="jn-path-bg" d="${roadPath(pts)}"/><path class="jn-path" d="${roadPath(pts)}"/></svg>
        ${nodes}
      </div>
    </section>`;
  }).join('');
  const dots = MAPS.map((m, i) => `<i class="${mapUnlocked(m, d) ? '' : 'is-locked'}${mapClears(m, d) === STAGES_PER_MAP ? ' is-done' : ''}" data-dot="${i}"></i>`).join('');
  el.innerHTML = `
    <div class="mp">
      <header class="mp-head">
        <button type="button" class="stage-step" data-go="-1" aria-label="Previous map">${ico('back')}</button>
        <div class="mp-title"></div>
        <button type="button" class="stage-step is-next" data-go="1" aria-label="Next map">${ico('back')}</button>
      </header>
      <div class="mp-track">${pages}</div>
      <div class="mp-foot"><span class="mp-dots">${dots}</span><span class="map-total">${ico('star')}${total}/${MAPS.length * STAGES_PER_MAP}</span></div>
    </div>`;

  const track = el.querySelector<HTMLElement>('.mp-track')!;
  const title = el.querySelector<HTMLElement>('.mp-title')!;
  const setHead = (i: number): void => {
    const m = MAPS[i]!;
    const open = mapUnlocked(m, ctx.data);
    const clears = mapClears(m, ctx.data);
    el.querySelector<HTMLElement>('.mp')!.style.cssText = `--mc:${m.theme.color};--mc2:${m.theme.color2}`;
    title.innerHTML = `<span class="sr-orb">${ico(open ? m.theme.icon : 'lock')}</span>
      <span class="sr-text"><small>${t('Map')} ${i + 1}/${MAPS.length}</small><b>${open ? m.theme.name : '???'}</b></span>
      ${open ? `<span class="sr-count">${ico('star')}${clears}/${STAGES_PER_MAP}</span>` : ''}`;
    replay(title, 'mp-title-in');
    el.querySelectorAll<HTMLElement>('[data-dot]').forEach((dot) => dot.classList.toggle('is-on', Number(dot.dataset.dot) === i));
    el.querySelector<HTMLButtonElement>('[data-go="-1"]')!.disabled = i === 0;
    el.querySelector<HTMLButtonElement>('[data-go="1"]')!.disabled = i === MAPS.length - 1;
  };
  const goTo = (i: number, smooth: boolean): void => {
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' });
  };
  let last = -1;
  const onScroll = (): void => {
    const i = Math.max(0, Math.min(MAPS.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
    if (i === last) return;
    last = i;
    shown = i;
    setHead(i);
  };
  track.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(() => {
    goTo(shown, false);
    onScroll();
  });
  setHead(shown);
  el.querySelectorAll<HTMLButtonElement>('[data-go]').forEach((b) => b.addEventListener('click', () => goTo(shown + Number(b.dataset.go), true)));
  el.querySelectorAll<HTMLElement>('[data-dot]').forEach((dot) => dot.addEventListener('click', () => goTo(Number(dot.dataset.dot), true)));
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
  el.querySelectorAll<HTMLElement>('.mp-page.is-locked').forEach((pg) => pg.addEventListener('click', () => replay(pg.querySelector('.mp-locked'), 'shake')));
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
      <small class="sp-where">${t('Map')} ${map.index + 1} · ${map.theme.name}</small>
      <h2 class="sp-name">${s.title}</h2>
      <span class="sp-tag${boss ? ' is-boss' : ''}">${boss ? `${ico('boss')}${t('Boss')}` : `${t('Stage')} ${k + 1}/${STAGES_PER_MAP}`}</span>
      ${stats}
      <button type="button" class="btn-play sp-play" data-go>${ico('play')}<span>${t('Play')}</span></button>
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
