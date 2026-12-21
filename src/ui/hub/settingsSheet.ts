import { getLang, LANGS, t } from '../../i18n';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Settings: music / sound effects / vibration toggles, the language picker and (in consent regions) the ad privacy choices. */
export function openSettings(ctx: HubCtx): void {
  const render = (el: HTMLElement): void => {
    const s = ctx.data.settings;
    const lang = getLang();
    el.querySelector('.set-body')!.innerHTML = `
      <h2 class="sheet-title">${ico('cog')}${t('Settings')}</h2>
      <div class="set-audio">
        ${(['music', 'sfx', 'haptics'] as const)
          .map(
            (k) => `<button type="button" class="set-toggle${s[k] ? ' is-on' : ''}" data-audio="${k}" aria-pressed="${s[k]}">
              ${ico(k === 'music' ? 'music' : k === 'sfx' ? 'sound' : 'vibrate')}<span>${t(k === 'music' ? 'Music' : k === 'sfx' ? 'Sound effects' : 'Vibration')}</span><i class="set-switch"><i></i></i>
            </button>`,
          )
          .join('')}
      </div>
      <h3 class="set-sub">${ico('globe')}${t('Language')}</h3>
      <label class="set-select">
        <select data-langs aria-label="${t('Language')}">
          ${LANGS.map((l) => `<option value="${l.code}"${l.code === lang ? ' selected' : ''}>${l.name}</option>`).join('')}
        </select>
        ${ico('back')}
      </label>
      ${ctx.ads.hasPrivacyOptions ? `<button type="button" class="set-privacy" data-privacy>${ico('lock')}<span>${t('Privacy settings')}</span></button>` : ''}`;
    el.querySelector('[data-privacy]')?.addEventListener('click', () => void ctx.ads.openPrivacyOptions?.());
    el.querySelectorAll<HTMLButtonElement>('[data-audio]').forEach((b) =>
      b.addEventListener('click', () => {
        ctx.toggleAudio(b.dataset.audio as 'music' | 'sfx' | 'haptics');
        render(el);
      }),
    );
    el.querySelector<HTMLSelectElement>('[data-langs]')!.addEventListener('change', (e) => {
      ctx.setLanguage((e.target as HTMLSelectElement).value);
      render(el);
    });
  };
  ctx.openSheet('sheet-settings', '<div class="set-body"></div>', render);
}
