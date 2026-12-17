/**
 * Character portraits for profile avatars: a bust on a medallion, built from
 * parts (skin, headgear, eyes, outfit, extra), so each avatar is a distinct
 * operative rather than a glyph. Original art, 48×48 viewBox.
 */
import type { AvatarDef } from '../meta/avatars';

const O = '#1c2a30';
const S = `stroke="${O}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;

type Head = 'helmet' | 'cap' | 'hood' | 'horns' | 'crown' | 'mohawk' | 'beret' | 'halo' | 'goggles' | 'bandana' | 'tophat' | 'mask' | 'spikes' | 'band';
type Eyes = 'dot' | 'visor' | 'glow' | 'patch' | 'shades' | 'angry';

interface Look {
  skin: string;
  head: Head;
  /** Headgear / hair colour. */
  hc: string;
  outfit: string;
  eyes: Eyes;
  /** Eye glow / visor colour. */
  ec?: string;
  extra?: 'scar' | 'beard' | 'collar' | 'medal' | 'scarf' | 'fangs' | 'gem';
}

const LOOKS: Record<string, Look> = {
  rookie: { skin: '#f1d3ae', head: 'helmet', hc: '#2c4652', outfit: '#d99c43', eyes: 'visor', ec: '#72c4a0' },
  hunter: { skin: '#d9a77a', head: 'cap', hc: '#5f6f4a', outfit: '#4f5f3a', eyes: 'dot', extra: 'scarf' },
  reaper: { skin: '#c7c9d1', head: 'hood', hc: '#2a1a24', outfit: '#3a1a28', eyes: 'glow', ec: '#ff4a5a' },
  inferno: { skin: '#e0a070', head: 'spikes', hc: '#ff6a2a', outfit: '#5a1d0c', eyes: 'angry', ec: '#ffd45e', extra: 'scar' },
  sergeant: { skin: '#b98a5e', head: 'beret', hc: '#3f6a4a', outfit: '#4f7a5a', eyes: 'dot', extra: 'medal' },
  warlord: { skin: '#d9b08a', head: 'horns', hc: '#e8dcc0', outfit: '#6b420f', eyes: 'angry', ec: '#ffd45e', extra: 'beard' },
  bossbane: { skin: '#e8c8a8', head: 'goggles', hc: '#8a5cc4', outfit: '#3a2266', eyes: 'dot', extra: 'collar' },
  titan: { skin: '#9aa8b0', head: 'mask', hc: '#5a6a72', outfit: '#7a1a26', eyes: 'glow', ec: '#ff5d6c' },
  victor: { skin: '#f0c8a0', head: 'band', hc: '#d99c43', outfit: '#8a5a2a', eyes: 'dot', extra: 'medal' },
  champion: { skin: '#f1d3ae', head: 'crown', hc: '#ffd45e', outfit: '#a8661a', eyes: 'dot', extra: 'collar' },
  collector: { skin: '#e0b890', head: 'helmet', hc: '#5aa8e6', outfit: '#264a6e', eyes: 'visor', ec: '#bfefff' },
  hoarder: { skin: '#c89870', head: 'tophat', hc: '#33184f', outfit: '#5a2a7a', eyes: 'shades', extra: 'gem' },
  scholar: { skin: '#f1d3ae', head: 'mohawk', hc: '#72c4a0', outfit: '#1f5a46', eyes: 'shades' },
  sage: { skin: '#d8e8f0', head: 'halo', hc: '#7fe3ff', outfit: '#13465a', eyes: 'glow', ec: '#7fe3ff', extra: 'beard' },
  looter: { skin: '#d9a77a', head: 'bandana', hc: '#c0392b', outfit: '#3e2612', eyes: 'patch', extra: 'scar' },
  raider: { skin: '#f0c0a8', head: 'hood', hc: '#e86fa8', outfit: '#4a1430', eyes: 'dot', extra: 'scarf' },
  patron: { skin: '#e8c8a8', head: 'tophat', hc: '#0f3e33', outfit: '#1f6a55', eyes: 'dot', extra: 'gem' },
  tycoon: { skin: '#f1d3ae', head: 'crown', hc: '#ffd45e', outfit: '#7a5210', eyes: 'shades', extra: 'fangs' },
};

function headBack(l: Look): string {
  switch (l.head) {
    case 'hood':
      return `<path d="M24 7c9 0 14 7 14 15v18H10V22c0-8 5-15 14-15z" fill="${l.hc}" ${S}/>`;
    case 'mohawk':
      return `<path d="M21 4h6l1 10h-8z" fill="${l.hc}" ${S}/>`;
    default:
      return '';
  }
}

function headFront(l: Look): string {
  const c = l.hc;
  switch (l.head) {
    case 'helmet':
      return `<path d="M13 21a11 11 0 0122 0v3H13z" fill="${c}" ${S}/><path d="M24 10v6" stroke="#fff" stroke-width="1.4" opacity=".35"/>`;
    case 'cap':
      return `<path d="M13 19a11 9 0 0122 0z" fill="${c}" ${S}/><path d="M24 19h14l-1 2.5H24z" fill="${c}" ${S}/>`;
    case 'hood':
      return `<path d="M14 20c0-6 4-10 10-10s10 4 10 10" fill="none" stroke="${O}" stroke-width="1.2" opacity=".5"/>`;
    case 'horns':
      return `<path d="M15 16c-5-2-7-7-6-11 3 3 5 5 9 6zM33 16c5-2 7-7 6-11-3 3-5 5-9 6z" fill="${c}" ${S}/><path d="M14 19a10 7 0 0120 0z" fill="#4a3020" ${S}/>`;
    case 'crown':
      return `<path d="M14 18l2-8 4 4 4-6 4 6 4-4 2 8z" fill="${c}" ${S}/><circle cx="24" cy="14" r="1.4" fill="#d95f54"/>`;
    case 'mohawk':
      return '';
    case 'beret':
      return `<path d="M12 17c2-6 20-8 24-2l-2 3H13z" fill="${c}" ${S}/><circle cx="31" cy="14" r="1.6" fill="#ffd45e" ${S}/>`;
    case 'halo':
      return `<ellipse cx="24" cy="8" rx="9" ry="2.6" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M14 19a10 7 0 0120 0z" fill="#e8eef0" ${S}/>`;
    case 'goggles':
      return `<path d="M14 18a10 8 0 0120 0z" fill="#3a2a20" ${S}/><path d="M13 15h22" stroke="${O}" stroke-width="2"/><circle cx="19" cy="15" r="3.4" fill="${c}" ${S}/><circle cx="29" cy="15" r="3.4" fill="${c}" ${S}/>`;
    case 'bandana':
      return `<path d="M13 19a11 9 0 0122 0z" fill="${c}" ${S}/><path d="M35 18l5 3-4 2z" fill="${c}" ${S}/><circle cx="19" cy="15" r=".9" fill="#fff"/><circle cx="26" cy="14" r=".9" fill="#fff"/>`;
    case 'tophat':
      return `<path d="M17 4h14v12H17z" fill="${c}" ${S}/><path d="M12 16h24v3H12z" fill="${c}" ${S}/><path d="M17 13h14" stroke="#ffd45e" stroke-width="2"/>`;
    case 'mask':
      return `<path d="M14 21c0-7 4-11 10-11s10 4 10 11v7c0 3-4 6-10 6s-10-3-10-6z" fill="${c}" ${S}/><path d="M18 29h12M20 31h8" stroke="${O}" stroke-width="1.2"/>`;
    case 'spikes':
      return `<path d="M13 19l1-7 3 4 2-8 3 6 2-8 2 8 3-6 2 8 3-4 1 7z" fill="${c}" ${S}/>`;
    case 'band':
      return `<path d="M14 15a10 7 0 0120 0v2H14z" fill="#5a3a20" ${S}/><path d="M13 17h22" stroke="${c}" stroke-width="3"/><path d="M34 17l4 3" stroke="${c}" stroke-width="2.4"/>`;
    default:
      return '';
  }
}

function eyes(l: Look): string {
  const ec = l.ec ?? '#ffffff';
  switch (l.eyes) {
    case 'visor':
      return `<path d="M15 21h18v5H15z" fill="${ec}" ${S}/><path d="M17 22.5h5" stroke="#fff" stroke-width="1.2" opacity=".8"/>`;
    case 'glow':
      return `<path d="M17.5 23l4 1.2-4 1.2zM30.5 23l-4 1.2 4 1.2z" fill="${ec}"/><circle cx="19.5" cy="24.2" r="3.2" fill="${ec}" opacity=".25"/><circle cx="28.5" cy="24.2" r="3.2" fill="${ec}" opacity=".25"/>`;
    case 'patch':
      return `<circle cx="28.5" cy="24" r="1.7" fill="${O}"/><path d="M16 22h7v4.5h-7z" fill="${O}"/><path d="M14 20l20 2" stroke="${O}" stroke-width="1"/>`;
    case 'shades':
      return `<path d="M15 22h8v3.5a2 2 0 01-2 2h-4a2 2 0 01-2-2zM25 22h8v3.5a2 2 0 01-2 2h-4a2 2 0 01-2-2z" fill="${O}"/><path d="M23 23h2" stroke="${O}" stroke-width="1.4"/><path d="M16.5 23.2l2 0" stroke="#fff" stroke-width="1" opacity=".6"/>`;
    case 'angry':
      return `<path d="M16 21l6 2M32 21l-6 2" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><circle cx="19.5" cy="24.6" r="1.6" fill="${l.ec ?? O}"/><circle cx="28.5" cy="24.6" r="1.6" fill="${l.ec ?? O}"/>`;
    default:
      return `<circle cx="19.5" cy="24" r="1.7" fill="${O}"/><circle cx="28.5" cy="24" r="1.7" fill="${O}"/><circle cx="20" cy="23.4" r=".5" fill="#fff"/><circle cx="29" cy="23.4" r=".5" fill="#fff"/>`;
  }
}

function extra(l: Look): string {
  switch (l.extra) {
    case 'scar':
      return `<path d="M30 19l-3 9" stroke="#b0504a" stroke-width="1.2"/><path d="M27.5 21.5l2 .6M28.4 24.5l2 .6" stroke="#b0504a" stroke-width="1"/>`;
    case 'beard':
      return `<path d="M15 26c1 7 5 10 9 10s8-3 9-10c-2 3-5 3-9 3s-7 0-9-3z" fill="${l.head === 'halo' ? '#e8eef0' : '#6a4a30'}" ${S}/>`;
    case 'fangs':
      return `<path d="M21 30l1 2 1-2M25 30l1 2 1-2" fill="#fff" stroke="${O}" stroke-width=".8"/>`;
    default:
      return '';
  }
}

function chestExtra(l: Look): string {
  switch (l.extra) {
    case 'collar':
      return `<path d="M15 38l9 4 9-4-2-3-7 3-7-3z" fill="#e8eef0" ${S}/>`;
    case 'medal':
      return `<path d="M29 39l2 3 2-3" fill="#d95f54"/><circle cx="31" cy="44" r="2.6" fill="#ffd45e" ${S}/>`;
    case 'scarf':
      return `<path d="M15 36c5 3 13 3 18 0v4c-5 3-13 3-18 0z" fill="#d95f54" ${S}/><path d="M29 39l2 8 3-1-2-7z" fill="#d95f54" ${S}/>`;
    case 'gem':
      return `<path d="M24 38l3 3-3 3-3-3z" fill="#5fd0a8" ${S}/>`;
    default:
      return '';
  }
}

let uid = 0;

/** Medallion with the operative's bust. */
export function portraitSvg(a: AvatarDef): string {
  const l = LOOKS[a.id] ?? LOOKS.rookie!;
  const id = `pg${uid++}`;
  const showMouth = l.head !== 'mask' && l.extra !== 'beard';
  return `<svg class="portrait" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <radialGradient id="${id}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${a.colors[0]}"/><stop offset="1" stop-color="${a.colors[1]}"/></radialGradient>
      <clipPath id="${id}c"><circle cx="24" cy="24" r="23"/></clipPath>
    </defs>
    <circle cx="24" cy="24" r="23" fill="url(#${id})"/>
    <g clip-path="url(#${id}c)">
      <g opacity=".14" stroke="#fff" stroke-width="3">${Array.from({ length: 8 }, (_, i) => `<path d="M24 24L${24 + Math.cos((i / 8) * Math.PI * 2) * 40} ${24 + Math.sin((i / 8) * Math.PI * 2) * 40}"/>`).join('')}</g>
      ${headBack(l)}
      <path d="M6 50c1-9 8-14 18-14s17 5 18 14z" fill="${l.outfit}" ${S}/>
      <path d="M20 31h8v6h-8z" fill="${l.skin}" ${S}/>
      ${chestExtra(l)}
      <circle cx="24" cy="23" r="10.5" fill="${l.skin}" ${S}/>
      ${eyes(l)}
      ${showMouth ? `<path d="M21.5 29q2.5 1.6 5 0" fill="none" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/>` : ''}
      ${extra(l)}
      ${headFront(l)}
    </g>
    <circle cx="24" cy="24" r="22.3" fill="none" stroke="rgb(255 255 255 / .35)" stroke-width="1.4"/>
  </svg>`;
}
