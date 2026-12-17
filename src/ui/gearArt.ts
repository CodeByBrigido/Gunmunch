/**
 * Gear art for the hub: one SVG icon per gear kind (6 per slot). Original art.
 */
import type { GearSlot } from '../meta/gear';
import { kindColor } from '../meta/heroLook';

const O = '#1c2a30';
const S = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const svg = (body: string): string => `<svg class="ico gear-ico" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

/** Kind icons, 24×24. `c` is the kind colour. */
const ART: Record<GearSlot, ReadonlyArray<(c: string) => string>> = {
  weapon: [
    (c) => `<path d="M3 8h14l2 2v3H9l-1 6H4l1-6H3z" fill="${c}" ${S}/><path d="M17 9.5h4" stroke="${O}" stroke-width="2.2"/><circle cx="12" cy="10.5" r="1" fill="#ffd45e"/>`,
    (c) => `<path d="M2 9h17v3H11l-1 2H7l-1-2H2z" fill="${c}" ${S}/><path d="M19 10h3M9 14l-1 5h3l1-5" fill="#4a5a62" ${S}/><path d="M2 9l-0 3" stroke="${O}"/>`,
    (c) => `<path d="M2 8h18v2H2zM2 11h18v2H2z" fill="#4a5a62" ${S}/><path d="M2 8l-0 5 7 0 -3 7H2z" fill="${c}" ${S}/>`,
    (c) => `<path d="M2 10h19v3H2z" fill="#3a4a52" ${S}/><path d="M4 8h14M4 15h14" stroke="${c}" stroke-width="2"/><circle cx="8" cy="11.5" r="2.4" fill="${c}" ${S}/><path d="M21 11.5h2" stroke="${c}" stroke-width="2"/>`,
    (c) => `<path d="M19 3l2 2-11 11-2-2z" fill="${c}" ${S}/><path d="M6 14l4 4M5 17l2 2" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M4.5 18.5l-2 2" stroke="#a0703f" stroke-width="3" stroke-linecap="round"/>`,
    (c) => `<rect x="5" y="6" width="15" height="7" rx="3" fill="${c}" ${S}/><rect x="18" y="5" width="4" height="9" rx="1.5" fill="#4a5a62" ${S}/><circle cx="8" cy="17" r="4" fill="#8a6040" ${S}/><circle cx="8" cy="17" r="1.2" fill="${O}"/>`,
  ],
  armor: [
    (c) => `<path d="M7 3l2 3h6l2-3 4 3-2 5v10H5V11L3 6z" fill="${c}" ${S}/><path d="M12 6v15" stroke="${O}" stroke-width="1.4"/><rect x="7" y="13" width="3" height="3" fill="#ffd45e" ${S}/>`,
    (c) => `<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="${c}" ${S}/><path d="M7 9h10M7 13h10" stroke="#e8eef0" stroke-width="1.4" opacity=".7"/>`,
    (c) => `<path d="M8 2h8l1 4 3 2v14H4V8l3-2z" fill="${c}" ${S}/><path d="M8 2l4 7 4-7M12 9v13" fill="none" stroke="${O}" stroke-width="1.4"/>`,
    (c) => `<path d="M5 4h14l1 8-3 9H7l-3-9z" fill="${c}" ${S}/><circle cx="12" cy="10" r="3.2" fill="#7fe3ff" ${S}/><path d="M7 16h10" stroke="${O}" stroke-width="1.4"/>`,
    (c) => `<path d="M12 2c3 0 5 2 5 5l4 15H3L7 7c0-3 2-5 5-5z" fill="${c}" ${S}/><path d="M9 8a3 3 0 006 0" fill="${O}"/>`,
    (c) => `<path d="M12 2l9 5v10l-9 5-9-5V7z" fill="${c}" ${S}/><path d="M12 6l5 3v6l-5 3-5-3V9z" fill="none" stroke="#fff3c4" stroke-width="1.3" opacity=".8"/>`,
  ],
  helmet: [
    (c) => `<path d="M4 14a8 8 0 0116 0z" fill="${c}" ${S}/><path d="M12 14h10l-1 2.5H12z" fill="${c}" ${S}/><circle cx="12" cy="6.5" r="1.2" fill="${O}"/>`,
    (c) => `<path d="M4 15a8 8 0 0116 0v3H4z" fill="${c}" ${S}/><path d="M6 12h12v3H6z" fill="#72c4a0" ${S}/>`,
    (c) => `<path d="M5 9a7 7 0 0114 0v11H5z" fill="${c}" ${S}/><path d="M8 12h8" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M12 2v6" stroke="#d95f54" stroke-width="2.6"/>`,
    (c) => `<path d="M12 2c5 0 8 4 8 9v10h-4v-6a4 4 0 00-8 0v6H4V11c0-5 3-9 8-9z" fill="${c}" ${S}/>`,
    (c) => `<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="${c}" ${S}/><circle cx="12" cy="14.5" r="1.6" fill="#d95f54"/><circle cx="7" cy="15" r="1" fill="#5aa8e6"/><circle cx="17" cy="15" r="1" fill="#5aa8e6"/>`,
    (c) => `<path d="M4 6c5-3 11-3 16 0v7c0 5-4 8-8 9-4-1-8-4-8-9z" fill="${c}" ${S}/><path d="M7 10l3 1.5M17 10l-3 1.5" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><path d="M9 17h6" stroke="${O}" stroke-width="1.4"/>`,
  ],
  gloves: [
    (c) => `<path d="M7 21v-9l-2-4 2-1 2 3V4h2v6V3h2v7V4h2v7l1-3h2l-1 7-2 6z" fill="${c}" ${S}/>`,
    (c) => `<path d="M7 21v-9l-2-4 2-1 2 3V8h8v7l-2 6z" fill="${c}" ${S}/><path d="M9 8V5M11.5 8V4M14 8V5M16.5 8V6" stroke="#e8c39a" stroke-width="2.2" stroke-linecap="round"/>`,
    (c) => `<path d="M6 21v-9l-1-4 3-1 1 3V4h3v6V3h3v7V5h3v8l-2 8z" fill="${c}" ${S}/><path d="M6 15h11" stroke="${O}" stroke-width="1.4"/>`,
    (c) => `<path d="M6 21v-8h12v8z" fill="${c}" ${S}/><path d="M8 13l-1-9M12 13V3M16 13l1-9" stroke="#e8eef0" stroke-width="2" stroke-linecap="round"/><path d="M8 13l-1-9M12 13V3M16 13l1-9" stroke="${O}" stroke-width="0.6"/>`,
    (c) => `<path d="M7 21v-9l-2-4 2-1 2 3V5h8v10l-2 6z" fill="${c}" ${S}/><path d="M9 8h8M9 11h8M8 14h9M8 17h8" stroke="#a0703f" stroke-width="1.2"/>`,
    (c) => `<rect x="5" y="6" width="14" height="10" rx="4" fill="${c}" ${S}/><path d="M9 6v5M12.5 6v5M16 6v5" stroke="${O}" stroke-width="1.3"/><path d="M7 16h10v5H7z" fill="${c}" ${S}/>`,
  ],
  boots: [
    (c) => `<path d="M6 4h6v9l7 3v4H4V14z" fill="${c}" ${S}/><path d="M4 18h15" stroke="#d95f54" stroke-width="2"/><path d="M8 8h3M8 11h3" stroke="${O}" stroke-width="1.3"/>`,
    (c) => `<path d="M6 4h6v9l7 3v2H5V14z" fill="${c}" ${S}/><rect x="3" y="18" width="18" height="3.5" rx="1.7" fill="#2b3438" ${S}/><circle cx="7" cy="19.75" r=".9" fill="#8fa3ad"/><circle cx="12" cy="19.75" r=".9" fill="#8fa3ad"/><circle cx="17" cy="19.75" r=".9" fill="#8fa3ad"/>`,
    (c) => `<path d="M6 3h6v9l7 3v3H5V13z" fill="${c}" ${S}/><path d="M7 18l1.5 4 1.5-4M13 18l1.5 4 1.5-4" fill="#ff8a3d" stroke="#ffd45e" stroke-width="1"/>`,
    (c) => `<path d="M7 2h6v12l6 3v4H5V15z" fill="${c}" ${S}/><path d="M7 6h6M7 10h6" stroke="#d99c43" stroke-width="1.6"/>`,
    (c) => `<path d="M6 3h6v9l7 3v3H5V13z" fill="${c}" ${S}/><circle cx="8" cy="20" r="2" fill="#2b3438" ${S}/><circle cx="16" cy="20" r="2" fill="#2b3438" ${S}/>`,
    (c) => `<path d="M6 3h7v9l6 3v5H4V13z" fill="${c}" ${S}/><path d="M6 7l7 0M6 10l7 0" stroke="${O}" stroke-width="1.4"/><path d="M13 12l3 3" stroke="#e8eef0" stroke-width="1.4"/>`,
  ],
  charm: [
    (c) => `<circle cx="12" cy="12" r="9" fill="#2a3a42" ${S}/><path d="M13 4l-6 9h5l-1 7 6-9h-5z" fill="${c}" ${S}/>`,
    (c) => `<path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0112 6a4.5 4.5 0 019 2.5C21 12 19 16 12 21z" fill="${c}" ${S}/><path d="M7 8.5a2 2 0 012-2" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`,
    (c) => `<path d="M12 2l8 5v10l-8 5-8-5V7z" fill="${c}" ${S}/><path d="M12 7l4 2.5v5L12 17l-4-2.5v-5z" fill="#e8fff4" opacity=".55"/>`,
    (c) => `<path d="M12 21c-4-3-6-7-5-12 4 0 7 3 5 12z" fill="${c}" ${S}/><path d="M12 21c4-3 6-8 5-14-4 1-6 5-5 14z" fill="${c}" ${S}/><path d="M12 21V11" stroke="${O}" stroke-width="1.3"/>`,
    (c) => `<path d="M2 12c3-5 7-7 10-7s7 2 10 7c-3 5-7 7-10 7s-7-2-10-7z" fill="#f4ead2" ${S}/><circle cx="12" cy="12" r="4" fill="${c}" ${S}/><circle cx="12" cy="12" r="1.6" fill="${O}"/>`,
    (c) => `<path d="M8 2h8v6l2 2v12H6V10l2-2z" fill="${c}" ${S}/><path d="M9 13l2 1M15 13l-2 1M10 18h4" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`,
  ],
};

export function gearIco(slot: GearSlot, kind: number): string {
  const list = ART[slot];
  const draw = list[kind] ?? list[0]!;
  return svg(draw(kindColor(slot, kind)));
}
