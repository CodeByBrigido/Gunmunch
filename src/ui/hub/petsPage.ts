import { t } from '../../i18n';
import { PET_IDS, PET_MAX_LEVEL, PETS, petText, petUpgradeCost, petValue, type PetId } from '../../data/pets';
import { statText } from '../../meta/gear';
import { activePet, petLevel, setActivePet, unlockPet, upgradePet } from '../../meta/pets';
import { drawPet } from '../../rendering/petArt';
import { fmt, replay } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

/** Pet shown on the stage (kept while the app runs). */
let selected: PetId | null = null;

/** Size a canvas for crisp drawing and return its context scaled to CSS pixels. */
function prep(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D | null {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const c = canvas.getContext('2d');
  c?.scale(dpr, dpr);
  return c;
}

/** Animated portrait: runs while the canvas is on the page. */
function animate(canvas: HTMLCanvasElement, id: PetId, size: number): void {
  const c = prep(canvas, size, size);
  if (!c) return;
  const k = size / 48;
  const t0 = performance.now();
  let cast = 0;
  canvas.addEventListener('click', () => (cast = 0.5));
  let last = t0;
  const frame = (now: number): void => {
    if (!canvas.isConnected) return;
    cast = Math.max(0, cast - (now - last) / 1000);
    last = now;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = canvas.width / size;
    c.setTransform(dpr * k, 0, 0, dpr * k, (canvas.width / 2), canvas.height * 0.62);
    drawPet(c, id, (now - t0) / 1000, cast);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function still(canvas: HTMLCanvasElement, id: PetId, size: number): void {
  const c = prep(canvas, size, size);
  if (!c) return;
  c.translate(size / 2, size * 0.6);
  c.scale(size / 46, size / 46);
  drawPet(c, id, 0.3);
}

export function renderPets(ctx: HubCtx, el: HTMLElement): void {
  const d = ctx.data;
  const active = activePet(d)?.id ?? null;
  const id: PetId = selected ?? active ?? 'sparky';
  const def = PETS[id];
  const lv = petLevel(d, id);
  const owned = lv > 0;
  const maxed = lv >= PET_MAX_LEVEL;
  const cost = petUpgradeCost(Math.max(1, lv));
  const now = petValue(id, Math.max(1, lv));
  const next = petValue(id, lv + 1);
  const unit = def.ability === 'heal' ? '%' : '';
  const b = def.bonus;
  const actions = owned
    ? `${maxed ? '<span class="maxed">MAX</span>' : `<button type="button" class="btn-upgrade" data-up ${d.wallet.gold >= cost ? '' : 'disabled'}>${ico('up')}<span>${ico('coin')}${fmt(cost)}</span></button>`}
       <button type="button" class="btn-equip${active === id ? ' is-on' : ''}" data-follow>${ico(active === id ? 'check' : 'paw')}<span>${t(active === id ? 'With you' : 'Take')}</span></button>`
    : `<button type="button" class="btn-unlock" data-unlock ${d.wallet.gems >= def.price ? '' : 'disabled'}>${ico('lock')}<span>${t('Unlock')}</span><b>${ico('gem')}${fmt(def.price)}</b></button>`;
  el.innerHTML = `
    <div class="pet-stage${owned ? '' : ' is-locked'}" style="--pc:${def.color}">
      <div class="pet-floor"></div>
      <canvas class="pet-portrait" aria-hidden="true"></canvas>
      <h2 class="pet-name">${def.name}${owned ? `<small>Lv ${lv}/${PET_MAX_LEVEL}</small>` : ''}</h2>
      <p class="pet-ability">${petText(id, Math.max(1, lv))}${owned && !maxed ? `<span class="pet-next">${now}${unit} → <b>${next}${unit}</b></span>` : ''}</p>
      <p class="pet-bonus">${ico('star')}${statText(b.stat, b.op, b.perLevel * Math.max(1, lv))}${owned && !maxed ? ` <span class="arrow">→</span> <b>${statText(b.stat, b.op, b.perLevel * (lv + 1))}</b>` : ''}</p>
      <div class="item-actions">${actions}</div>
    </div>
    <div class="pet-grid">${PET_IDS.map((p, i) => {
      const l = petLevel(d, p);
      return `<button type="button" class="pet-card${p === id ? ' is-sel' : ''}${l ? '' : ' is-locked'}${p === active ? ' is-active' : ''}" data-pet="${p}" style="--i:${i};--pc:${PETS[p].color}">
        <canvas aria-hidden="true"></canvas>
        <span class="pet-card-name">${PETS[p].name}</span>
        <span class="pet-card-lv">${l ? `Lv ${l}` : `${ico('gem')}${fmt(PETS[p].price)}`}</span>
        ${p === active ? `<i class="pet-card-on">${ico('paw')}</i>` : ''}
      </button>`;
    }).join('')}</div>`;
  animate(el.querySelector('.pet-portrait')!, id, 150);
  el.querySelectorAll<HTMLButtonElement>('[data-pet]').forEach((btn) => {
    still(btn.querySelector('canvas')!, btn.dataset.pet as PetId, 58);
    btn.addEventListener('click', () => {
      selected = btn.dataset.pet as PetId;
      ctx.refresh();
    });
  });
  el.querySelector('[data-up]')?.addEventListener('click', (e) => {
    let ok = false;
    ctx.update((s) => (ok = upgradePet(s, id)));
    if (!ok) return replay(e.currentTarget as Element, 'shake');
    ctx.refresh();
    replay(ctx.el.querySelector('.pet-stage'), 'level-pop');
  });
  el.querySelector('[data-unlock]')?.addEventListener('click', (e) => {
    let ok = false;
    ctx.update((s) => (ok = unlockPet(s, id)));
    if (!ok) return replay(e.currentTarget as Element, 'shake');
    ctx.refresh();
    replay(ctx.el.querySelector('.pet-stage'), 'pet-hello');
    ctx.toast(`${ico('paw')} ${def.name}`, 'good');
  });
  el.querySelector('[data-follow]')?.addEventListener('click', () => {
    ctx.update((s) => setActivePet(s, id));
    ctx.refresh();
  });
}
