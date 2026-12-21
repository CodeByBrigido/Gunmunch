import { t } from '../../i18n';
import { portraitSvg } from '../portraits';
import { accountXpToNext } from '../../meta/account';
import { AVATARS, GOAL_ICON, avatarUnlocked, currentAvatar, goalValue, newAvatars, selectAvatar, type AvatarDef } from '../../meta/avatars';
import { ACHIEVEMENTS, achievementState, claimAchievement, cleanName } from '../../meta/achievements';
import { esc, fmt, replay } from '../fx';
import { formatTime } from '../format';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/**
 * Profile: name (editable), level, lifetime stats, achievements and the
 * Google Play link. In the Android app this is Play Games (cloud save in a
 * Saved Game); in the web build it is simulated with a local "cloud" slot.
 */
/** Avatar medallion (used in the top bar and the profile). */
export function avatarFace(a: AvatarDef): string {
  return `<span class="av-face">${portraitSvg(a)}</span>`;
}

export function openProfile(ctx: HubCtx): void {
  let tab: 'stats' | 'achievements' | 'avatars' = 'stats';
  const segIndex = { stats: 0, achievements: 1, avatars: 2 } as const;
  const render = (wrap: HTMLElement): void => {
    const d = ctx.data;
    const body = wrap.querySelector('.sheet-body')!;
    const k = d.account.xp / accountXpToNext(d.account.level);
    const st = d.stats;
    const stats: [string, string][] = [
      ['play', fmt(st.runs)],
      ['trophy', fmt(st.victories)],
      ['skull', fmt(st.kills)],
      ['crown', fmt(st.elites)],
      ['boss', fmt(st.bosses)],
      ['clock', formatTime(st.playSeconds)],
    ];
    const fresh = newAvatars(d);
    const current = currentAvatar(d).id;
    const avatars = AVATARS.map((a, i) => {
      const open = avatarUnlocked(d, a);
      const v = Math.min(goalValue(d, a.goal), a.target);
      const isNew = open && a.goal !== 'none' && !d.profile.seenAvatars.includes(a.id);
      return `<button type="button" class="av-tile${open ? '' : ' is-locked'}${a.id === current ? ' is-on' : ''}${isNew ? ' is-new' : ''}" data-av="${a.id}" style="--i:${Math.min(i, 12)}" ${open ? '' : 'aria-disabled="true"'}>
        ${avatarFace(a)}
        <b>${a.name}</b>
        ${
          open
            ? a.id === current ? `<span class="av-on">${ico('check')}</span>` : ''
            : `<span class="av-goal">${ico(GOAL_ICON[a.goal])}<span>${fmt(v)}/${fmt(a.target)}</span></span><span class="av-lock">${ico('lock')}</span>`
        }
      </button>`;
    }).join('');
    const ready = ACHIEVEMENTS.filter((a) => achievementState(a, d) === 'ready').length;
    const order = { ready: 0, progress: 1, claimed: 2 } as const;
    const sorted = [...ACHIEVEMENTS].sort((a, b) => order[achievementState(a, d)] - order[achievementState(b, d)]);
    const list = sorted.map((a, i) => {
      const state = achievementState(a, d);
      const v = Math.min(a.value(d), a.target);
      return `<li class="ach is-${state}" style="--i:${Math.min(i, 10)}">
        <span class="ach-ico">${ico(a.icon)}</span>
        <span class="ach-main"><b>${a.label}</b><span class="bar"><i style="width:${(v / a.target) * 100}%"></i><span>${fmt(v)}/${fmt(a.target)}</span></span></span>
        ${
          state === 'claimed'
            ? `<span class="ach-done">${ico('check')}</span>`
            : `<button type="button" class="btn-claim" data-ach="${a.id}" ${state === 'ready' ? '' : 'disabled'}>${ico('gem')}${a.gems}</button>`
        }
      </li>`;
    }).join('');
    body.innerHTML = `
      <div class="prof-head">
        <button type="button" class="prof-avatar" data-pick aria-label="Change avatar"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="ring-bg"/><circle cx="20" cy="20" r="17" class="ring-fg" style="stroke-dashoffset:${106.8 * (1 - k)}"/></svg>${avatarFace(currentAvatar(d))}<b>${d.account.level}</b><i class="prof-avatar-edit">${ico('edit')}</i></button>
        <div class="prof-name">
          <b data-name>${esc(d.profile.name)}</b>
          <button type="button" class="btn-edit" data-edit aria-label="Edit name">${ico('edit')}</button>
        </div>
      </div>
      ${
        d.profile.linked
          ? `<div class="gp-linked">${ico('playstore')}<b>${t('Account linked')}</b>${ico('cloud')}</div>`
          : `<button type="button" class="btn-gp" data-link>${ico('playstore')}<b>Google Play</b></button>`
      }
      <div class="seg seg-sm seg-3" style="--seg:${segIndex[tab]}">
        <i class="seg-pill"></i>
        <button type="button" class="seg-btn${tab === 'stats' ? ' is-on' : ''}" data-tab="stats">${ico('trophy')}<span>${t('Stats')}</span></button>
        <button type="button" class="seg-btn${tab === 'achievements' ? ' is-on' : ''}" data-tab="achievements">${ico('medal')}<span>${t('Awards')}</span>${ready ? `<i class="badge">${ready}</i>` : ''}</button>
        <button type="button" class="seg-btn${tab === 'avatars' ? ' is-on' : ''}" data-tab="avatars">${ico('user')}<span>${t('Icons')}</span>${fresh ? `<i class="badge">${fresh}</i>` : ''}</button>
      </div>
      ${
        tab === 'stats'
          ? `<div class="prof-stats">${stats.map(([icon, v], i) => `<span style="--i:${i}">${ico(icon)}<b>${v}</b></span>`).join('')}</div>`
          : tab === 'achievements'
            ? `<ul class="ach-list">${list}</ul>`
            : `<div class="av-grid">${avatars}</div>`
      }`;

    body.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        tab = b.dataset.tab as typeof tab;
        render(wrap);
      }),
    );
    body.querySelector('[data-pick]')?.addEventListener('click', () => {
      tab = 'avatars';
      render(wrap);
    });
    if (tab === 'avatars' && fresh) {
      // Opening the grid marks new unlocks as seen (the badge clears next render).
      ctx.update((s) => {
        for (const a of AVATARS) if (avatarUnlocked(s, a) && !s.profile.seenAvatars.includes(a.id)) s.profile.seenAvatars.push(a.id);
      });
    }
    body.querySelectorAll<HTMLButtonElement>('[data-av]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.av ?? '';
        let ok = false;
        ctx.update((s) => (ok = selectAvatar(s, id)));
        if (ok) render(wrap);
        else replay(b, 'shake');
      }),
    );
    body.querySelector('[data-edit]')?.addEventListener('click', () => editName(ctx, wrap, render));
    body.querySelector('[data-link]')?.addEventListener('click', (e) => link(ctx, wrap, render, e.currentTarget as HTMLButtonElement));
    body.querySelectorAll<HTMLButtonElement>('[data-ach]').forEach((b) =>
      b.addEventListener('click', () => {
        let gems = 0;
        ctx.update((s) => (gems = claimAchievement(s, b.dataset.ach ?? '')));
        if (gems) {
          ctx.showRewards({ gems }, undefined, b);
          render(wrap);
        }
      }),
    );
  };
  ctx.openSheet('sheet-profile', '<div class="sheet-body"></div>', render);
}

function editName(ctx: HubCtx, wrap: HTMLElement, render: (w: HTMLElement) => void): void {
  const box = wrap.querySelector<HTMLElement>('.prof-name')!;
  box.innerHTML = `<input class="name-input" maxlength="14" autocomplete="off" spellcheck="false"><button type="button" class="btn-edit is-ok" aria-label="Save">${ico('check')}</button>`;
  const input = box.querySelector<HTMLInputElement>('input')!;
  input.value = ctx.data.profile.name;
  input.focus();
  input.select();
  const save = (): void => {
    const name = cleanName(input.value);
    if (!name) {
      replay(input, 'shake');
      return;
    }
    ctx.update((s) => (s.profile.name = name));
    render(wrap);
  };
  box.querySelector('button')?.addEventListener('click', save);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') save();
  });
}

/**
 * Google Play sign-in (Play Games in the app, a short simulated wait on the
 * web), then link; when the account already has saved progress, offer to load
 * it or keep this device's.
 */
function link(ctx: HubCtx, wrap: HTMLElement, render: (w: HTMLElement) => void, btn: HTMLButtonElement): void {
  btn.disabled = true;
  btn.classList.add('is-busy');
  void (async () => {
    if (!(await ctx.signIn())) {
      btn.disabled = false;
      btn.classList.remove('is-busy');
      ctx.toast(`${ico('playstore')} ${ico('close')}`, 'bad');
      return;
    }
    const cloud = await ctx.readCloud();
    const finish = (): void => {
      ctx.update((s) => (s.profile.linked = true));
      ctx.toast(`${ico('cloud')} ${ico('check')}`, 'good');
      render(wrap);
    };
    if (!cloud || cloud.stats.runs === 0) {
      finish();
      return;
    }
    // Cloud progress found: load it or keep this device's.
    const box = document.createElement('div');
    box.className = 'gp-restore';
    box.innerHTML = `
      <div class="gp-card">${ico('cloud')}<b>Lv ${cloud.account.level}</b><small>${ico('star')}${Object.values(cloud.missions).filter((m) => m.clears > 0).length}</small></div>
      <div class="gp-actions">
        <button type="button" class="btn-gp-load" data-load>${ico('cloud')}<b>${t('Load')}</b></button>
        <button type="button" class="btn-gp-keep" data-keep>${ico('user')}<b>${t('Keep')}</b></button>
      </div>`;
    btn.replaceWith(box);
    box.querySelector('[data-load]')?.addEventListener('click', () => {
      ctx.restore({ ...cloud, profile: { ...cloud.profile, linked: true } });
      ctx.toast(`${ico('cloud')} ${ico('check')}`, 'good');
      render(wrap);
    });
    box.querySelector('[data-keep]')?.addEventListener('click', finish);
  })();
}
