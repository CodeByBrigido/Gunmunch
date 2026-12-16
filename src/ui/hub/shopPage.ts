import { CHESTS } from '../../meta/gear';
import { buyOffer, videosLeft } from '../../meta/profile';
import { SHOP, type ShopOffer, type ShopSection } from '../../meta/shop';
import { fmt } from '../fx';
import { ico } from '../icons';
import type { HubCtx } from './Hub';

function art(sec: ShopSection, o: ShopOffer): string {
  const icon = o.give.chest ? 'chest' : sec.icon;
  const pile = Array.from({ length: o.size }, (_, k) => `<span class="pile-${k}">${ico(icon)}</span>`).join('');
  return `<div class="offer-art size-${o.size}${o.give.chest ? ` c-${o.give.chest.kind}` : ''}">${pile}</div>`;
}

function amount(o: ShopOffer): string {
  const g = o.give;
  if (g.chest) return `${CHESTS[g.chest.kind].name}${g.chest.count > 1 ? ` ×${g.chest.count}` : ''}`;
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
  return `<button type="button" class="price is-eur" data-buy="${o.id}"><b>€ ${p.eur}</b></button>`;
}

export function renderShop(ctx: HubCtx, el: HTMLElement): void {
  let n = 0;
  el.innerHTML = SHOP.map(
    (sec) => `
      <section class="shop-sec">
        <h3 class="sec-title">${ico(sec.icon)}${sec.name}</h3>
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

  el.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((b) =>
    b.addEventListener('click', async () => {
      const id = b.dataset.buy ?? '';
      const sec = SHOP.find((s) => s.offers.some((o) => o.id === id));
      const offer = sec?.offers.find((o) => o.id === id);
      if (!sec || !offer) return;
      if ('eur' in offer.price) {
        ctx.toast(`${ico('lock')} Soon`);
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
