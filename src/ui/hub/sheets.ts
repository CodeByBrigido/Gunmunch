import { t } from '../../i18n';
import type { Bundle } from '../../meta/bundle';
import { activeEvent, EVENTS, eventTimeLeft, nextEvent } from '../../meta/events';
import { claimQuest } from '../../meta/profile';
import { DAILY_QUESTS, questProgress, WEEKLY_QUESTS, type QuestDef } from '../../meta/quests';
import { POINTS, rankReward, weeklyBoard } from '../../meta/ranking';
import { formatCountdown, msToNextDay, msToNextWeek, weekProgress } from '../../meta/time';
import { CHESTS } from '../../meta/gear';
import { fmt, esc } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Compact reward chips: icon + amount. */
export function bundleChips(b: Bundle): string {
  const out: string[] = [];
  if (b.gold) out.push(`<span class="chip">${ico('coin')}${fmt(b.gold)}</span>`);
  if (b.gems) out.push(`<span class="chip">${ico('gem')}${fmt(b.gems)}</span>`);
  if (b.runes) out.push(`<span class="chip">${ico('rune')}${fmt(b.runes)}</span>`);
  if (b.accountXp) out.push(`<span class="chip">${ico('star')}${fmt(b.accountXp)}</span>`);
  if (b.chest) out.push(`<span class="chip chip-chest c-${b.chest.kind}" title="${CHESTS[b.chest.kind].name}">${ico('chest')}${b.chest.count > 1 ? `×${b.chest.count}` : ''}</span>`);
  return out.join('');
}

// ---------------------------------------------------------------- quests

let questTab: 'daily' | 'weekly' = 'daily';

export function openQuests(ctx: HubCtx): void {
  const render = (wrap: HTMLElement): void => {
    const weekly = questTab === 'weekly';
    const list = weekly ? WEEKLY_QUESTS : DAILY_QUESTS;
    const left = weekly ? msToNextWeek() : msToNextDay();
    const rows = [...list]
      .map((q) => ({ q, p: questProgress(ctx.data.quests, q, weekly) }))
      .sort((a, b) => rank(a.q, a.p) - rank(b.q, b.p))
      .map(({ q, p }, i) => {
        const done = p.progress >= q.target;
        const pct = Math.round((100 * p.progress) / q.target);
        return `
          <li class="quest${p.claimed ? ' is-claimed' : done ? ' is-done' : ''}" style="--i:${i}">
            <span class="quest-ico">${ico(q.icon)}</span>
            <div class="quest-main">
              <b>${q.label}</b>
              <div class="bar"><i style="width:${pct}%"></i><span>${fmt(p.progress)}/${fmt(q.target)}</span></div>
            </div>
            <div class="quest-side">
              <div class="quest-reward">${bundleChips(q.reward)}</div>
              ${p.claimed ? `<span class="quest-check">${ico('check')}</span>` : `<button type="button" class="btn-claim" data-claim="${q.id}" ${done ? '' : 'disabled'}>${t('Claim')}</button>`}
            </div>
          </li>`;
      })
      .join('');
    const section = wrap.querySelector('.sheet-body')!;
    section.innerHTML = `
      <div class="seg">
        <button type="button" class="${weekly ? '' : 'is-on'}" data-qt="daily">${t('Daily')}</button>
        <button type="button" class="${weekly ? 'is-on' : ''}" data-qt="weekly">${t('Weekly')}</button>
      </div>
      <p class="sheet-timer">${ico('clock')}${formatCountdown(left)}</p>
      <ul class="quest-list">${rows}</ul>`;
    section.querySelectorAll<HTMLButtonElement>('[data-qt]').forEach((b) =>
      b.addEventListener('click', () => {
        questTab = b.dataset.qt as 'daily' | 'weekly';
        render(wrap);
      }),
    );
    section.querySelectorAll<HTMLButtonElement>('[data-claim]').forEach((b) =>
      b.addEventListener('click', () => {
        const q = [...DAILY_QUESTS, ...WEEKLY_QUESTS].find((x) => x.id === b.dataset.claim);
        let res = null as ReturnType<typeof claimQuest>;
        ctx.update((d) => (res = claimQuest(d, b.dataset.claim ?? '', ctx.rng)));
        if (q && res) ctx.showRewards(q.reward, res, b);
        render(wrap);
      }),
    );
  };
  ctx.openSheet('sheet-quests', `<h2 class="sheet-title">${ico('quests')}${t('Quests')}</h2><div class="sheet-body"></div>`, render);
}

/** Claimable first, then in progress, then claimed. */
function rank(q: QuestDef, p: { progress: number; claimed: boolean }): number {
  if (p.claimed) return 2;
  return p.progress >= q.target ? 0 : 1;
}

// ---------------------------------------------------------------- events

export function openEvents(ctx: HubCtx): void {
  const ev = activeEvent();
  const nx = nextEvent();
  const card = (e: typeof ev, live: boolean): string => `
    <div class="event-card${live ? ' is-live' : ''}" style="--ec:${e.color}">
      <span class="event-ico">${ico(e.icon)}</span>
      <div class="event-main">
        <b>${e.name}</b>
        <span class="event-effect">${e.effect}</span>
      </div>
      <span class="event-time">${live ? `${ico('clock')}<b data-left>${formatCountdown(eventTimeLeft())}</b>` : ico('lock')}</span>
    </div>`;
  ctx.openSheet(
    'sheet-events',
    `<h2 class="sheet-title">${ico('flame')}Events</h2>
     <div class="sheet-body">
       ${card(ev, true)}
       ${card(nx, false)}
       <div class="event-dots">${EVENTS.map((e) => `<i class="${e.id === ev.id ? 'is-on' : ''}" style="--ec:${e.color}"></i>`).join('')}</div>
     </div>`,
    (wrap) => {
      const t = window.setInterval(() => {
        const el = wrap.querySelector('[data-left]');
        if (!el || !wrap.isConnected) return window.clearInterval(t);
        el.textContent = formatCountdown(eventTimeLeft());
      }, 1000);
    },
  );
  void ctx;
}

// ---------------------------------------------------------------- ranking

export function openRanking(ctx: HubCtx): void {
  const d = ctx.data;
  const board = weeklyBoard(d.ranking.week, d.ranking.best, d.account.level, weekProgress());
  const me = board.findIndex((e) => e.isPlayer);
  // Next goal: the spot just above, or the top 10 line when outside it.
  const goal = me === 0 ? -1 : me >= 10 ? 9 : me - 1;
  const gap = goal >= 0 ? board[goal]!.score - d.ranking.best + 1 : 0;
  const rows = board
    .map((e, i) => {
      const pos = i + 1;
      const medal = pos <= 3 ? ico(`medal${pos}`) : `<b>${pos}</b>`;
      const prize = rankReward(pos);
      return `<li class="rank-row${e.isPlayer ? ' is-me' : ''}${pos === 10 ? ' is-cut' : ''}" style="--i:${Math.min(i, 12)}">
        <span class="rank-pos">${medal}</span>
        <span class="rank-name">${e.isPlayer ? esc(d.profile.name) : e.name}<small>Lv ${e.level}</small></span>
        ${prize ? `<span class="rank-gem">${ico('gem')}${prize}</span>` : ''}
        <span class="rank-score">${fmt(e.score)}</span>
      </li>`;
    })
    .join('');
  const pts = (icon: string, n: number): string => `<span>${ico(icon)}+${n}</span>`;
  ctx.openSheet(
    'sheet-ranking',
    `<h2 class="sheet-title">${ico('trophy')}${t('Weekly ranking')}</h2>
     <div class="sheet-body">
       <div class="rank-head">
         <span>${ico('clock')}${formatCountdown(msToNextWeek())}</span>
         <span class="rank-prize">${t('Top 10')} ${ico('gem')}100–300</span>
       </div>
       <div class="rank-points">${pts('skull', POINTS.kill)}${pts('crown', POINTS.elite)}${pts('boss', POINTS.boss)}${pts('star', POINTS.victory)}</div>
       ${goal >= 0 ? `<div class="rank-goal">${ico('up')}<b>${fmt(gap)}</b> → #${goal + 1}</div>` : `<div class="rank-goal is-top">${ico('medal1')}#1</div>`}
       <ol class="rank-list">${rows}</ol>
     </div>`,
    (wrap) => {
      // Scroll the list only, so the points legend and the goal stay in view.
      const list = wrap.querySelector<HTMLElement>('.rank-list');
      const row = wrap.querySelector<HTMLElement>('.is-me');
      if (list && row) list.scrollTop = row.offsetTop - list.offsetTop - list.clientHeight / 2 + row.clientHeight / 2;
    },
  );
}
