import { uiSound } from '../../audio/AudioService';
import { setLang as applyLang, t as tr } from '../../i18n';
import { Random } from '../../core/Random';
import type { MissionDef } from '../../data/missions';
import { accountXpToNext } from '../../meta/account';
import type { Bundle } from '../../meta/bundle';
import type { DungeonDef } from '../../meta/dungeons';
import { gearName, RARITY_RULES, type GearItem } from '../../meta/gear';
import { tabDots, type GrantResult } from '../../meta/profile';
import { claimableCount } from '../../meta/quests';
import type { SaveData, SaveRepository } from '../../persistence/SaveRepository';
import type { AdService } from '../AdPlayer';
import { countUp, flyIcons, fmt, replay, toast } from '../fx';
import { ico } from '../icons';
import { BattlePage } from './BattlePage';
import { renderDungeons } from './dungeonsPage';
import { renderGear } from './gearPage';
import { renderPets } from './petsPage';
import type { PlayStore } from '../../platform/store';
import { renderShop } from './shopPage';
import { renderTalents } from './talentsPage';
import { gearIco } from '../gearArt';
import { renderMap } from './mapPage';
import { avatarFace, openProfile } from './profileSheet';
import { currentAvatar, newAvatars } from '../../meta/avatars';
import { readyAchievements } from '../../meta/achievements';

export type TabId = 'dungeons' | 'hero' | 'battle' | 'map' | 'shop';
export type HeroTab = 'gear' | 'pets' | 'talents';
const HERO_TABS: readonly HeroTab[] = ['gear', 'pets', 'talents'];

const TABS: readonly { id: TabId; icon: string; label: string }[] = [
  { id: 'dungeons', icon: 'door', label: 'Dungeons' },
  { id: 'hero', icon: 'armor', label: 'Hero' },
  { id: 'battle', icon: 'battle', label: 'Battle' },
  { id: 'map', icon: 'map', label: 'Map' },
  { id: 'shop', icon: 'shop', label: 'Shop' },
];

export type StartRequest = { kind: 'mission'; mission: MissionDef; challenge: boolean } | { kind: 'dungeon'; dungeon: DungeonDef; stage: number };

export interface HubCallbacks {
  onStart: (req: StartRequest) => void;
  onSecretTap: () => void;
  isDebug: () => boolean;
  /** Audio settings changed in the hub's settings sheet. */
  onAudio: () => void;
  /** Google Play sign-in: true when signed in (always true in the web build's simulation). */
  signIn: () => Promise<boolean>;
}

/** What pages get: save access, helpers for sheets, popups and ads. */
export interface HubCtx {
  readonly data: Readonly<SaveData>;
  readonly ads: AdService;
  readonly store: PlayStore;
  readonly rng: Random;
  readonly el: HTMLElement;
  update(change: (d: SaveData) => void): void;
  refresh(): void;
  go(tab: TabId, sub?: HeroTab): void;
  openSheet(cls: string, html: string, bind?: (el: HTMLElement) => void): HTMLElement;
  closeSheet(): void;
  showRewards(bundle: Bundle, grant?: GrantResult, from?: Element | null): void;
  toast(html: string, kind?: 'info' | 'good' | 'bad'): void;
  start(req: StartRequest): void;
  isDebug(): boolean;
  secretTap(): void;
  toggleAudio(key: 'music' | 'sfx' | 'haptics'): void;
  /** '' follows the device language. Re-renders every label. */
  setLanguage(code: string): void;
  /** Google Play sign-in, the linked account's cloud save, and restoring it. */
  signIn(): Promise<boolean>;
  readCloud(): Promise<SaveData | null>;
  restore(data: SaveData): void;
}

/**
 * The meta hub: currencies on top, one page per bottom tab, sheets for
 * quests / ranking / events, and the reward popup. Pages are re-rendered
 * from the save after every change (cheap: a few dozen elements).
 */
export class Hub implements HubCtx {
  readonly el: HTMLDivElement;
  readonly rng = new Random(Date.now() >>> 0);
  private readonly top: HTMLDivElement;
  private readonly page: HTMLDivElement;
  /** Bar above the bottom nav for a tab's own sub-tabs (Hero: Gear / Talents). */
  private readonly dock: HTMLDivElement;
  private readonly nav: HTMLElement;
  private readonly sheetHost: HTMLDivElement;
  private readonly battle: BattlePage;
  private tab: TabId = 'battle';
  private heroTab: HeroTab = 'gear';
  private taps: number[] = [];

  constructor(
    root: HTMLElement,
    private readonly repo: SaveRepository,
    readonly ads: AdService,
    readonly store: PlayStore,
    private readonly cb: HubCallbacks,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'hub';
    this.el.dataset.ui = '';
    this.el.hidden = true;
    this.el.innerHTML = `
      <header class="hub-top"></header>
      <main class="hub-page"></main>
      <div class="hub-dock"></div>
      <nav class="hub-nav"><i class="nav-pill"></i></nav>
      <div class="sheet-host"></div>`;
    root.appendChild(this.el);
    this.top = this.el.querySelector('.hub-top')!;
    this.page = this.el.querySelector('.hub-page')!;
    this.nav = this.el.querySelector('.hub-nav')!;
    this.dock = this.el.querySelector('.hub-dock')!;
    this.sheetHost = this.el.querySelector('.sheet-host')!;
    this.battle = new BattlePage(this);
    this.buildNav();
    this.buildTop();
  }

  get data(): Readonly<SaveData> {
    return this.repo.data;
  }

  /** On the Battle tab with no sheet open (where the app's back button exits). */
  atHome(): boolean {
    return this.tab === 'battle' && !this.sheetHost.querySelector(':scope > :not(.is-closing)');
  }

  get isOpen(): boolean {
    return !this.el.hidden;
  }

  show(tab: TabId = this.tab): void {
    this.el.hidden = false;
    this.go(tab, undefined, true);
  }

  hide(): void {
    this.el.hidden = true;
    this.battle.stop();
    this.closeSheet();
  }

  update(change: (d: SaveData) => void): void {
    this.repo.update(change);
    if (!this.el.hidden) this.renderTop();
  }

  isDebug(): boolean {
    return this.cb.isDebug();
  }

  signIn(): Promise<boolean> {
    return this.cb.signIn();
  }

  readCloud(): Promise<SaveData | null> {
    return this.repo.loadCloud();
  }

  toggleAudio(key: 'music' | 'sfx' | 'haptics'): void {
    this.repo.update((d) => (d.settings[key] = !d.settings[key]));
    this.cb.onAudio();
  }

  setLanguage(code: string): void {
    this.repo.update((d) => (d.settings.lang = code));
    applyLang(code);
    this.renderNav();
    this.refresh();
  }

  restore(data: SaveData): void {
    this.repo.replace(data);
    this.refresh();
  }

  start(req: StartRequest): void {
    this.cb.onStart(req);
  }

  secretTap(): void {
    const now = performance.now();
    this.taps = this.taps.filter((t) => now - t < 2000);
    this.taps.push(now);
    if (this.taps.length >= 5) {
      this.taps = [];
      this.cb.onSecretTap();
      this.refresh();
    }
  }

  go(tab: TabId, sub?: HeroTab | boolean, instant = false): void {
    if (typeof sub === 'boolean') instant = sub;
    else if (sub) this.heroTab = sub;
    const from = TABS.findIndex((t) => t.id === this.tab);
    const to = TABS.findIndex((t) => t.id === tab);
    if (tab !== 'battle') this.battle.stop();
    this.tab = tab;
    this.page.dataset.dir = instant || from === to ? 'none' : to > from ? 'right' : 'left';
    this.renderPage();
    this.page.scrollTop = 0;
    this.renderNav();
    this.renderTop();
  }

  refresh(): void {
    const scroll = this.page.scrollTop;
    this.page.dataset.dir = 'none';
    this.renderPage();
    this.page.scrollTop = scroll;
    this.renderNav();
    this.renderTop();
  }

  toast(html: string, kind: 'info' | 'good' | 'bad' = 'info'): void {
    toast(this.el, html, kind);
  }

  // ---------------------------------------------------------------- top bar

  private buildTop(): void {
    this.top.innerHTML = `
      <button type="button" class="avatar" aria-label="Account">
        <span class="avatar-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="ring-bg"/><circle cx="20" cy="20" r="17" class="ring-fg"/></svg><span class="avatar-face"></span></span><i class="dot avatar-dot"></i>
        <b class="avatar-lv">1</b>
      </button>
      <div class="pills">
        <span class="pill" data-cur="gold">${ico('coin')}<b data-value="0">0</b></span>
        <span class="pill" data-cur="gems">${ico('gem')}<b data-value="0">0</b></span>
        <span class="pill" data-cur="runes">${ico('rune')}<b data-value="0">0</b></span>
      </div>`;
    this.top.querySelector('.avatar')?.addEventListener('click', () => {
      this.secretTap();
      if (!this.sheetHost.querySelector('.sheet-profile')) openProfile(this);
    });
  }

  private renderTop(): void {
    const d = this.data;
    const lv = this.top.querySelector<HTMLElement>('.avatar-lv')!;
    if (lv.textContent !== String(d.account.level)) {
      lv.textContent = String(d.account.level);
      replay(lv, 'bump');
    }
    const face = this.top.querySelector<HTMLElement>('.avatar-face')!;
    const av = currentAvatar(d);
    if (face.dataset.id !== av.id) {
      face.dataset.id = av.id;
      face.innerHTML = avatarFace(av);
    }
    this.top.querySelector<HTMLElement>('.avatar-dot')!.hidden = newAvatars(d) + readyAchievements(d) === 0;
    const k = d.account.xp / accountXpToNext(d.account.level);
    this.top.querySelector<SVGCircleElement>('.ring-fg')!.style.strokeDashoffset = String(106.8 * (1 - k));
    for (const cur of ['gold', 'gems', 'runes'] as const) {
      const b = this.top.querySelector<HTMLElement>(`[data-cur="${cur}"] b`)!;
      const v = d.wallet[cur];
      if (Number(b.dataset.value) !== v) {
        const up = v > Number(b.dataset.value);
        countUp(b, v);
        if (up) replay(b.parentElement, 'bump');
      }
    }
  }

  // ---------------------------------------------------------------- nav

  private buildNav(): void {
    for (const t of TABS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `nav-tab is-${t.id}`;
      b.dataset.tab = t.id;
      b.innerHTML = `${ico(t.icon)}<span class="nav-label"></span><i class="dot"></i>`;
      b.addEventListener('click', () => {
        if (this.tab !== t.id) this.go(t.id);
      });
      this.nav.appendChild(b);
    }
  }

  private renderNav(): void {
    const dots = tabDots(this.data);
    const i = TABS.findIndex((t) => t.id === this.tab);
    this.nav.style.setProperty('--tab', String(i));
    this.nav.querySelectorAll<HTMLButtonElement>('.nav-tab').forEach((b) => {
      const id = b.dataset.tab as TabId;
      const label = tr(TABS.find((t) => t.id === id)?.label ?? '');
      const span = b.querySelector('.nav-label')!;
      if (span.textContent !== label) {
        span.textContent = label;
        b.setAttribute('aria-label', label);
      }
      b.classList.toggle('is-active', id === this.tab);
      const dot = id === 'battle' ? claimableCount(this.data.quests) > 0 : dots[id];
      b.classList.toggle('has-dot', !!dot && id !== this.tab);
    });
  }

  // ---------------------------------------------------------------- pages

  private renderPage(): void {
    const el = this.page;
    el.classList.remove('page-in');
    void el.offsetWidth;
    el.classList.add('page-in');
    el.className = `hub-page page-in is-${this.tab}`;
    const docked = this.tab === 'hero';
    this.dock.classList.toggle('is-on', docked);
    if (!docked) this.dock.innerHTML = '';
    switch (this.tab) {
      case 'battle':
        this.battle.render(el);
        break;
      case 'dungeons':
        renderDungeons(this, el);
        break;
      case 'hero':
        this.renderHero(el);
        break;
      case 'map':
        renderMap(this, el);
        break;
      case 'shop':
        renderShop(this, el);
        break;
    }
  }

  /** Gear, Pets and Talents share one tab: a switch docked above the nav, swipe to flip. */
  private renderHero(el: HTMLElement): void {
    const t = this.heroTab;
    const idx = HERO_TABS.indexOf(t);
    const dots = tabDots(this.data);
    this.dock.innerHTML = `
      <div class="seg dock-seg is-3" style="--seg:${idx}">
        <i class="seg-pill"></i>
        <button type="button" class="seg-btn${t === 'gear' ? ' is-on' : ''}" data-hero="gear">${ico('armor')}<span>${tr('Gear')}</span>${dots.hero && t !== 'gear' ? '<i class="dot"></i>' : ''}</button>
        <button type="button" class="seg-btn${t === 'pets' ? ' is-on' : ''}" data-hero="pets">${ico('paw')}<span>${tr('Pets')}</span></button>
        <button type="button" class="seg-btn${t === 'talents' ? ' is-on' : ''}" data-hero="talents">${ico('tree')}<span>${tr('Talents')}</span>${dots.talents ? '<i class="dot"></i>' : ''}</button>
      </div>`;
    el.innerHTML = `<div class="hero-body is-${t}"></div>`;
    const body = el.querySelector<HTMLElement>('.hero-body')!;
    if (t === 'gear') renderGear(this, body);
    else if (t === 'pets') renderPets(this, body);
    else renderTalents(this, body);
    const flip = (to: HeroTab): void => {
      if (to === this.heroTab) return;
      this.page.dataset.dir = HERO_TABS.indexOf(to) > HERO_TABS.indexOf(this.heroTab) ? 'right' : 'left';
      this.heroTab = to;
      this.renderPage();
    };
    this.dock.querySelectorAll<HTMLButtonElement>('[data-hero]').forEach((b) => b.addEventListener('click', () => flip(b.dataset.hero as HeroTab)));
    let x0 = 0;
    let y0 = 0;
    body.addEventListener('touchstart', (e) => {
      x0 = e.touches[0]?.clientX ?? 0;
      y0 = e.touches[0]?.clientY ?? 0;
    }, { passive: true });
    body.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.clientX ?? 0) - x0;
      const dy = (e.changedTouches[0]?.clientY ?? 0) - y0;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) flip(HERO_TABS[Math.max(0, Math.min(2, idx + (dx < 0 ? 1 : -1)))]!);
    }, { passive: true });
  }

  // ---------------------------------------------------------------- sheets

  openSheet(cls: string, html: string, bind?: (el: HTMLElement) => void): HTMLElement {
    this.closeSheet(true);
    const wrap = document.createElement('div');
    wrap.className = `sheet-wrap ${cls}`;
    wrap.innerHTML = `<div class="sheet-backdrop"></div><section class="sheet" role="dialog"><button type="button" class="sheet-close" aria-label="Close">${ico('close')}</button>${html}</section>`;
    this.sheetHost.appendChild(wrap);
    wrap.querySelector('.sheet-backdrop')?.addEventListener('click', () => this.closeSheet());
    wrap.querySelector('.sheet-close')?.addEventListener('click', () => this.closeSheet());
    requestAnimationFrame(() => wrap.classList.add('is-open'));
    bind?.(wrap);
    return wrap;
  }

  closeSheet(instant = false): void {
    for (const w of Array.from(this.sheetHost.children)) {
      if (instant) {
        w.remove();
        continue;
      }
      w.classList.remove('is-open');
      w.classList.add('is-closing');
      window.setTimeout(() => w.remove(), 260);
    }
  }

  // ---------------------------------------------------------------- reward popup

  showRewards(bundle: Bundle, grant?: GrantResult, from?: Element | null): void {
    uiSound('reward');
    const tiles: string[] = [];
    const add = (icon: string, amount: number, cls = ''): void => {
      if (amount > 0) tiles.push(`<div class="rw-tile ${cls}" style="--i:${tiles.length}">${ico(icon)}<b>+${fmt(amount)}</b></div>`);
    };
    add('coin', bundle.gold ?? 0);
    add('gem', bundle.gems ?? 0);
    add('rune', bundle.runes ?? 0);
    add('star', bundle.accountXp ?? 0);
    for (const g of grant?.gear ?? []) tiles.push(gearTile(g, tiles.length));
    if (tiles.length === 0) return;
    const pop = document.createElement('div');
    pop.className = 'reward-pop';
    pop.innerHTML = `
      <div class="rw-rays"></div>
      <div class="rw-box">
        <div class="rw-title">${ico('gift')}</div>
        <div class="rw-grid">${tiles.join('')}</div>
        ${grant?.levelsGained ? `<div class="rw-level">${ico('star')}<b>Lv ${this.data.account.level}</b></div>` : ''}
        <button type="button" class="btn-ok">OK</button>
      </div>`;
    this.el.appendChild(pop);
    requestAnimationFrame(() => pop.classList.add('is-on'));
    const close = (): void => {
      pop.classList.remove('is-on');
      window.setTimeout(() => pop.remove(), 250);
      const target = bundle.gold ? 'gold' : bundle.gems ? 'gems' : bundle.runes ? 'runes' : null;
      if (target) flyIcons(this.el, ico(target === 'gold' ? 'coin' : target === 'gems' ? 'gem' : 'rune'), from ?? pop, this.top.querySelector(`[data-cur="${target}"]`));
      window.setTimeout(() => this.refresh(), 380);
    };
    pop.querySelector('.btn-ok')?.addEventListener('click', close);
  }
}

export function gearTile(g: GearItem, i: number): string {
  return `<div class="rw-tile gear-tile r-${g.rarity}" style="--i:${i};--rc:${RARITY_RULES[g.rarity].color}">${gearIco(g.slot, g.kind)}<b>${gearName(g)}</b></div>`;
}
