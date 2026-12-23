import { t } from '../../i18n';
import { CHESTS, chestOdds, RARITY_RULES, type ChestKind } from '../../meta/gear';
import { buyOffer, videosLeft } from '../../meta/profile';
import { SHOP, type ShopOffer, type ShopSection } from '../../meta/shop';
import { fmt } from '../fx';
import { ico } from '../icons';
import { isNative } from '../../platform/native';
import type { HubCtx } from './Hub';

function art(sec: ShopSection, o: ShopOffer): string {
  const icon = o.give.chest ? 'chest' : sec.icon;
  const pile = Array.from({ length: o.size }, (_, k) => `<span class="pile-${k}">${ico(icon)}</span>`).join('');
  const c = o.give.chest;
  return c
    ? `<button type="button" class="offer-art size-${o.size} c-${c.kind}" data-odds="${c.kind}" aria-label="${t('Drop rates')}">${pile}<i class="odds-hint">%</i></button>`
    : `<div class="offer-art size-${o.size}">${pile}</div>`;
}

function amount(o: ShopOffer): string {
  const g = o.give;
  if (g.chest) return `${t(CHESTS[g.chest.kind].name)}${g.chest.count > 1 ? ` ×${g.chest.count}` : ''}`;
  return fmt(g.gold ?? g.gems ?? g.runes ?? 0);
}

function priceButton(ctx: HubCtx, sec: ShopSection, o: ShopOffer): string {
  const p = o.price;
  if ('video' in p) {
    const left = videosLeft(ctx.data, sec.id);
    return `<button type="button" class="price is-video" data-buy="${o.id}" ${left ? '' : 'disabled'}>${ico('video')}<b>${left}/${sec.videosPerDay}</b></button>`;
  }
  if ('gems' in p) return `<button type="button" class="price${ctx.data.wallet.gems < p.gems ? ' is-short' : ''}" data-buy="${o.id}">${ico('gem')}<b>${fmt(p.gems)}</b></button>`;
  if ('gold' in p) return `<button type="button" class="price${ctx.data.wallet.gold < p.gold ? ' is-short' : ''}" data-buy="${o.id}">${ico('coin')}<b>${fmt(p.gold)}</b></button>`;
  return `<button type="button" class="price is-eur" data-buy="${o.id}"><b>${ctx.store.price(p.product) ?? `€ ${p.eur}`}</b></button>`;
}

export function renderShop(ctx: HubCtx, el: HTMLElement): void {
  let n = 0;
  el.innerHTML = SHOP.map(
    (sec) => `
      <section class="shop-sec">
        <h3 class="sec-title">${ico(sec.icon)}${t(sec.name)}</h3>
        <div class="offer-grid">
          ${sec.offers
            .map(
              (o) => `
            <div class="offer${'video' in o.price ? ' is-free' : ''}" style="--i:${n++}">
              ${o.tag ? `<span class="offer-tag">${o.tag}</span>` : ''}
              ${art(sec, o)}
              <span class="offer-amount">${amount(o)}</span>
              ${priceButton(ctx, sec, o)}
            </div>`,
            )
            .join('')}
        </div>
      </section>`,
  ).join('');

  el.querySelectorAll<HTMLButtonElement>('[data-odds]').forEach((b) =>
    b.addEventListener('click', () => openOdds(ctx, b.dataset.odds as ChestKind)),
  );
  el.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((b) =>
    b.addEventListener('click', async () => {
      const id = b.dataset.buy ?? '';
      const sec = SHOP.find((s) => s.offers.some((o) => o.id === id));
      const offer = sec?.offers.find((o) => o.id === id);
      if (!sec || !offer) return;
      if ('eur' in offer.price) {
        if (!isNative()) {
          ctx.toast(`${ico('lock')} ${t('Soon')}`);
          return;
        }
        b.disabled = true;
        // The gems arrive through the store's delivery (GameApp), also for payments that finish later.
        const result = await ctx.store.buy(offer.price.product);
        b.disabled = false;
        if (result === 'failed') ctx.toast(`${ico('close')}`, 'bad');
        else if (result === 'pending') ctx.toast('⏳');
        return;
      }
      if ('video' in offer.price) {
        b.disabled = true;
        const ok = await ctx.ads.play();
        if (!ok) {
          b.disabled = false;
          return;
        }
      }
      let res = null as ReturnType<typeof buyOffer> | null;
      ctx.update((d) => (res = buyOffer(d, id, ctx.rng)));
      const r = res as ReturnType<typeof buyOffer> | null;
      if (!r) return;
      if (r.ok) ctx.showRewards(r.bundle, r.grant, b);
      else {
        b.classList.remove('shake');
        void b.offsetWidth;
        b.classList.add('shake');
        if (r.reason === 'funds') ctx.toast(`${ico('gold' in offer.price ? 'coin' : 'gem')} ✕`, 'bad');
        ctx.refresh();
      }
    }),
  );
}

const pct = (p: number): string => (p === 0 ? '0%' : p >= 0.995 ? '100%' : p < 0.01 ? `${(p * 100).toFixed(1)}%` : `${Math.round(p * 100)}%`);

/** Crate odds: chance of each rarity per crate, with the same crate art as the shop. */
function openOdds(ctx: HubCtx, kind: ChestKind): void {
  const rows = chestOdds(kind)
    .map((r) => {
      const name = t(r.rarity[0]!.toUpperCase() + r.rarity.slice(1));
      const off = r.per === 0;
      return `<li class="odds-row${off ? ' is-off' : ''}" style="--rc:${RARITY_RULES[r.rarity].color}">
        <b>${name}</b>
        ${r.rarity === 'mythic' ? `<small>${t('Only from fusion')}</small>` : `<span class="odds-bar"><i style="width:${Math.max(r.per * 100, off ? 0 : 2)}%"></i></span>`}
        <em>${pct(r.per)}</em>
      </li>`;
    })
    .join('');
  ctx.openSheet(
    'sheet-modal sheet-odds',
    `<div class="odds-head c-${kind}"><span class="odds-chest">${ico('chest')}</span><h2>${t(CHESTS[kind].name)}</h2></div>
     <h3 class="odds-title">${t('Drop rates')}</h3>
     <ul class="odds-list">${rows}</ul>`,
  );
}
