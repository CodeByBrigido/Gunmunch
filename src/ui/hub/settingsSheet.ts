import { getLang, LANGS, t } from '../../i18n';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Settings: music / sound effects toggles and the language picker. */
export function openSettings(ctx: HubCtx): void {
  const render = (el: HTMLElement): void => {
    const s = ctx.data.settings;
    const lang = getLang();
    el.querySelector('.set-body')!.innerHTML = `
      <h2 class="sheet-title">${ico('cog')}${t('Settings')}</h2>
      <div class="set-audio">
        ${(['music', 'sfx'] as const)
          .map(
            (k) => `<button type="button" class="set-toggle${s[k] ? ' is-on' : ''}" data-audio="${k}" aria-pressed="${s[k]}">
              ${ico(k === 'music' ? 'music' : 'sound')}<span>${t(k === 'music' ? 'Music' : 'Sound effects')}</span><i class="set-switch"><i></i></i>
            </button>`,
          )
          .join('')}
      </div>
      <h3 class="set-sub">${ico('globe')}${t('Language')}</h3>
      <div class="set-langs">
        ${LANGS.map((l) => `<button type="button" class="set-lang${l.code === lang ? ' is-on' : ''}" data-lang="${l.code}" lang="${l.code}">${l.name}</button>`).join('')}
      </div>`;
    el.querySelectorAll<HTMLButtonElement>('[data-audio]').forEach((b) =>
      b.addEventListener('click', () => {
        ctx.toggleAudio(b.dataset.audio as 'music' | 'sfx');
        render(el);
      }),
    );
    el.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.lang === getLang()) return;
        ctx.setLanguage(b.dataset.lang!);
        render(el);
      }),
    );
  };
  ctx.openSheet('sheet-settings', '<div class="set-body"></div>', render);
}
