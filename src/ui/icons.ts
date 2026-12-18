/**
 * Original SVG icon set for the hub and menus (24×24, filled, dark outline).
 * `ico(name)` returns markup to drop into templates.
 */
const O = '#1c2a30';
const S = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;

const ICONS: Record<string, string> = {
  // Talent icons (Phase 8)
  t_damage: `<path d="M15 3l6 0 0 6-9 9-3-3z" fill="#e8eef0" ${S}/><path d="M6 13l5 5M4 20l3-3" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M4.5 19.5l2-2" stroke="#e8574b" stroke-width="2.6" stroke-linecap="round"/><path d="M17 5l-7 7" stroke="#fff" stroke-width="1.2" opacity=".7"/>`,
  t_hp: `<path d="M12 21C5 16 3 12 3 8.5A4.5 4.5 0 0112 6a4.5 4.5 0 019 2.5C21 12 19 16 12 21z" fill="#e8574b" ${S}/><path d="M12 9v7M8.5 12.5h7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
  t_rate: `<circle cx="12" cy="13" r="8" fill="#f4ead2" ${S}/><path d="M12 13V8.5M12 13l3 2" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/><path d="M10 3h4M19 6l1.5-1.5" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/><path d="M3 9h3M2 13h3M3 17h3" stroke="#ffd45e" stroke-width="1.8" stroke-linecap="round"/>`,
  t_crit: `<circle cx="12" cy="12" r="9" fill="#2a1a1a" ${S}/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#e8574b" stroke-width="1.8"/><path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5" stroke="#f4ead2" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.8" fill="#ffd45e"/>`,
  t_critdmg: `<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 21 12 17.3 6.5 21 8 13.4 3 9l6.4-.6z" fill="#ff8a3d" ${S}/><path d="M12 7l1.3 3.4 3.4.2-2.6 2.2.8 3.4L12 14.3l-2.9 1.9.8-3.4-2.6-2.2 3.4-.2z" fill="#fff1b8"/>`,
  t_regen: `<path d="M12 21c-5-2-8-6-8-11 3-1 6 0 8 3 2-3 5-4 8-3 0 5-3 9-8 11z" fill="#72c4a0" ${S}/><path d="M12 13v8" stroke="${O}" stroke-width="1.4"/><path d="M12 3v5M9.5 5.5h5" stroke="#9dffb0" stroke-width="2" stroke-linecap="round"/>`,
  t_atk: `<rect x="5" y="9" width="14" height="10" rx="4" fill="#d9a77a" ${S}/><path d="M9 9v4M12.5 9v4M16 9v4" stroke="${O}" stroke-width="1.3"/><path d="M5 13h3" stroke="${O}" stroke-width="1.3"/><path d="M4 4l3 3M12 2v4M20 4l-3 3" stroke="#ffd45e" stroke-width="2" stroke-linecap="round"/>`,
  t_def: `<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#5aa8e6" ${S}/><path d="M12 5.5l5 2v4c0 3.4-2.3 6-5 7.4-2.7-1.4-5-4-5-7.4v-4z" fill="#bfe3ff" opacity=".55"/><path d="M12 5.5v13.4" stroke="#fff" stroke-width="1.2" opacity=".7"/>`,
  t_speed: `<path d="M8 4h6v8l6 3v4H5V13z" fill="#72c4a0" ${S}/><path d="M5 17h15" stroke="#fff" stroke-width="1.6"/><path d="M1 8h4M2 11h3" stroke="#f4ead2" stroke-width="1.8" stroke-linecap="round"/>`,
  t_xp: `<path d="M12 2l6 7-6 13L6 9z" fill="#7fe3ff" ${S}/><path d="M6 9h12M12 2v20" stroke="#2b8fbf" stroke-width="1.2"/><path d="M8.5 6l-1.5 2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`,
  t_magnet: `<path d="M5 4h5v8a2 2 0 004 0V4h5v8a7 7 0 01-14 0z" fill="#e8574b" ${S}/><path d="M5 4h5v3H5zM14 4h5v3h-5z" fill="#e8eef0" ${S}/><circle cx="6" cy="20" r="1.4" fill="#72c4a0"/><circle cx="18" cy="20" r="1.4" fill="#72c4a0"/>`,
  t_gold: `<ellipse cx="12" cy="17" rx="8" ry="3.5" fill="#b97a26" ${S}/><ellipse cx="12" cy="14" rx="8" ry="3.5" fill="#f0bb52" ${S}/><ellipse cx="12" cy="10" rx="8" ry="3.5" fill="#f0bb52" ${S}/><path d="M9 9.5h6" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round"/>`,
  t_apex: `<path d="M12 1.5l3 5.5 6 1-4.3 4.3 1 6.2L12 15.6 6.3 18.5l1-6.2L3 8l6-1z" fill="#ffd45e" ${S}/><circle cx="12" cy="10.5" r="3" fill="#e8574b" ${S}/><path d="M5 21h14" stroke="#ffd45e" stroke-width="2.4" stroke-linecap="round"/>`,

  cog: `<path d="M10.3 2h3.4l.6 2.7 2 .9 2.4-1.5 2.4 2.4-1.5 2.4.9 2 2.7.6v3.4l-2.7.6-.9 2 1.5 2.4-2.4 2.4-2.4-1.5-2 .9-.6 2.7h-3.4l-.6-2.7-2-.9-2.4 1.5-2.4-2.4 1.5-2.4-.9-2L2 13.7v-3.4l2.7-.6.9-2-1.5-2.4 2.4-2.4 2.4 1.5 2-.9z" fill="#c9d6dc" ${S}/><circle cx="12" cy="12" r="3.6" fill="#3a4f59" ${S}/>`,
  globe: `<circle cx="12" cy="12" r="9.5" fill="#5aa8e6" ${S}/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19M4.5 7h15M4.5 17h15" fill="none" stroke="#e0f2ff" stroke-width="1.3"/>`,
  coin: `<circle cx="12" cy="12" r="9" fill="#f0bb52" ${S}/><circle cx="12" cy="12" r="5.6" fill="none" stroke="#b97a26" stroke-width="1.6"/><path d="M9.5 8.5l2.5-1 2.5 1" fill="none" stroke="#fff3c4" stroke-width="1.4" stroke-linecap="round"/>`,
  gem: `<path d="M6 4h12l4 6-10 11L2 10z" fill="#5fd0a8" ${S}/><path d="M2 10h20M8.5 4L12 10l3.5-6M12 10v11" fill="none" stroke="#2c7d61" stroke-width="1.2"/><path d="M6.5 6l-1.6 3" stroke="#d6fff0" stroke-width="1.4" stroke-linecap="round"/>`,
  rune: `<path d="M12 2l8 5v10l-8 5-8-5V7z" fill="#5aa8e6" ${S}/><path d="M12 6v12M8.5 9.5L12 12l3.5-2.5M9 15l3 2 3-2" fill="none" stroke="#e0f2ff" stroke-width="1.6" stroke-linecap="round"/>`,
  star: `<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z" fill="#ffd45e" ${S}/>`,
  play: `<path d="M7 4.5v15l12.5-7.5z" fill="#f4ead2" ${S}/>`,
  video: `<rect x="2" y="5" width="15" height="14" rx="3" fill="#f4ead2" ${S}/><path d="M17 10l5-3v10l-5-3z" fill="#f4ead2" ${S}/><path d="M8 9v6l5-3z" fill="#d95f54"/>`,
  chest: `<path d="M3 10h18v9a2 2 0 01-2 2H5a2 2 0 01-2-2z" fill="#b86b2e" ${S}/><path d="M3 10a6 5 0 0118 0z" fill="#d9893f" ${S}/><path d="M3 12.5h18" stroke="${O}" stroke-width="1.6"/><rect x="10" y="10.5" width="4" height="5" rx="1" fill="#ffd45e" ${S}/>`,
  door: `<path d="M5 21V8a7 7 0 0114 0v13z" fill="#5c4a6e" ${S}/><path d="M8 21V9a4 4 0 018 0v12z" fill="#241a2e" ${S}/><circle cx="14" cy="15" r="1" fill="#ffd45e"/><path d="M3 21h18" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`,
  battle: `<path d="M4 3l10 10-2 2L2 5V3zM20 3h2v2L12 15l-2-2z" fill="#e8eef0" ${S}/><path d="M6 15l3 3M15 18l3-3M5 19l2 2M17 21l2-2" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M7.5 16.5l-3 3M16.5 16.5l3 3" stroke="#d99c43" stroke-width="2.4" stroke-linecap="round"/>`,
  tree: `<circle cx="12" cy="5" r="3" fill="#72c4a0" ${S}/><circle cx="5" cy="17" r="3" fill="#d99c43" ${S}/><circle cx="19" cy="17" r="3" fill="#5aa8e6" ${S}/><path d="M12 8v4M12 12l-5 3M12 12l5 3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6" fill="#f4ead2" ${S}/>`,
  shop: `<path d="M4 8h16l-1.3 12.2a1 1 0 01-1 .8H6.3a1 1 0 01-1-.8z" fill="#d95f54" ${S}/><path d="M8.5 10V7a3.5 3.5 0 017 0v3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/><path d="M4.6 12h14.8" stroke="#f08a7e" stroke-width="1.4"/>`,
  armor: `<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#7fa0ae" ${S}/><path d="M12 5v14" stroke="#c7dde5" stroke-width="1.4"/>`,
  trophy: `<path d="M7 3h10v5a5 5 0 01-10 0z" fill="#f0bb52" ${S}/><path d="M7 5H4a3 3 0 003 4M17 5h3a3 3 0 01-3 4" fill="none" stroke="${O}" stroke-width="1.6"/><path d="M10 13h4v3h-4z" fill="#b97a26" ${S}/><path d="M7.5 20.5h9l-1-4h-7z" fill="#d99c43" ${S}/>`,
  quests: `<rect x="4" y="3" width="16" height="18" rx="2.5" fill="#f4ead2" ${S}/><path d="M8 3v-.5h8V3" stroke="${O}" stroke-width="1.6"/><path d="M7.5 9l1.5 1.5 3-3M7.5 15l1.5 1.5 3-3" fill="none" stroke="#3f9a72" stroke-width="1.8" stroke-linecap="round"/><path d="M14 9.5h3M14 15.5h3" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/>`,
  flame: `<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 2-7 1.5 1 2 2.5 2 4 1.5-2 2-5 2-9z" fill="#ff8a3d" ${S}/><path d="M12 13c1 1.5 2.5 2.5 2.5 4.5a2.5 2.5 0 01-5 0c0-1.5 1.5-2.5 2.5-4.5z" fill="#ffd45e"/>`,
  crown: `<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd45e" ${S}/><circle cx="12" cy="14.5" r="1.4" fill="#d95f54"/>`,
  skull: `<path d="M12 3a8 8 0 00-5 14.2V20h10v-2.8A8 8 0 0012 3z" fill="#f4ead2" ${S}/><circle cx="9" cy="11.5" r="2" fill="${O}"/><circle cx="15" cy="11.5" r="2" fill="${O}"/><path d="M10 20v-2.5M14 20v-2.5" stroke="${O}" stroke-width="1.4"/>`,
  boss: `<path d="M4 6l3 3 2-5 3 4 3-4 2 5 3-3-1 9H5z" fill="#c9655a" ${S}/><path d="M5 15h14v3a3 3 0 01-3 3H8a3 3 0 01-3-3z" fill="#a8493f" ${S}/><circle cx="9.5" cy="17.5" r="1.3" fill="#ffd45e"/><circle cx="14.5" cy="17.5" r="1.3" fill="#ffd45e"/>`,
  lock: `<rect x="5" y="10" width="14" height="11" rx="2.5" fill="#d99c43" ${S}/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="${O}" stroke-width="2"/><circle cx="12" cy="15.5" r="1.6" fill="${O}"/>`,
  check: `<path d="M4.5 12.5l5 5 10-11" fill="none" stroke="#72c4a0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18" stroke="#f4ead2" stroke-width="2.8" stroke-linecap="round"/>`,
  plus: `<path d="M12 4v16M4 12h16" stroke="#72c4a0" stroke-width="3.4" stroke-linecap="round"/>`,
  heart: `<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15.4 12 20 12 20z" fill="#e8574b" ${S}/><path d="M7.5 8.5a2 2 0 00-1.5 2" stroke="#ffb3aa" stroke-width="1.4" stroke-linecap="round"/>`,
  bolt: `<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffd45e" ${S}/>`,
  sword: `<path d="M19.5 2.5L21.5 4.5 10 16 8 14z" fill="#e8eef0" ${S}/><path d="M6 12l6 6M4.5 19.5L8 16" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><path d="M6 12l6 6" stroke="#d99c43" stroke-width="1.6" stroke-linecap="round"/>`,
  shield: `<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#5aa8e6" ${S}/><path d="M12 6l1.5 3 3.2.4-2.4 2.2.6 3.2L12 13.3l-2.9 1.5.6-3.2-2.4-2.2 3.2-.4z" fill="#e0f2ff"/>`,
  helmet: `<path d="M4 15a8 8 0 0116 0v3H4z" fill="#7fa0ae" ${S}/><path d="M7 15h10v2.5H7z" fill="#2f4752" ${S}/><path d="M12 7v5" stroke="#c7dde5" stroke-width="1.6"/>`,
  glove: `<path d="M7 21v-6L5 11a1.5 1.5 0 012.6-1.5L9 11V5a1.5 1.5 0 013 0v5V4a1.5 1.5 0 013 0v6-4a1.5 1.5 0 013 0v9a6 6 0 01-6 6z" fill="#c9895a" ${S}/><path d="M7 18h11" stroke="${O}" stroke-width="1.4"/>`,
  boot: `<path d="M6 3h7v9l6 3a2 2 0 011 1.8V20H4v-3l2-2z" fill="#8a6a4c" ${S}/><path d="M4 18h16" stroke="${O}" stroke-width="1.6"/><path d="M6 8h7" stroke="#c9a27c" stroke-width="1.4"/>`,
  charm: `<path d="M12 3v3" stroke="${O}" stroke-width="1.6"/><circle cx="12" cy="4" r="1.6" fill="none" stroke="${O}" stroke-width="1.4"/><path d="M12 6l6 6-6 9-6-9z" fill="#b071e8" ${S}/><path d="M12 6v15M6 12h12" stroke="#e5ccff" stroke-width="1.2"/>`,
  magnet: `<path d="M5 4h4v8a3 3 0 006 0V4h4v8a7 7 0 01-14 0z" fill="#d95f54" ${S}/><path d="M5 4h4v3H5zM15 4h4v3h-4z" fill="#e8eef0" ${S}/>`,
  up: `<path d="M12 3l8 9h-5v9H9v-9H4z" fill="#72c4a0" ${S}/>`,
  key: `<path d="M11 10.2h10.2v3.6h-1.6v2.6h-3v-2.6H11z" fill="#ffd45e" ${S}/><circle cx="7.5" cy="12" r="5" fill="#ffd45e" ${S}/><circle cx="7.5" cy="12" r="1.8" fill="${O}"/>`,
  clock: `<circle cx="12" cy="12" r="9" fill="#f4ead2" ${S}/><path d="M12 7v5l3.5 2" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`,
  back: `<path d="M15 4l-8 8 8 8" fill="none" stroke="#f4ead2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  user: `<circle cx="12" cy="8.5" r="4.5" fill="#d99c43" ${S}/><path d="M3.5 21a8.5 8.5 0 0117 0z" fill="#3f6a78" ${S}/>`,
  map: `<path d="M3 6l6-2.5 6 2.5 6-2.5v14.5L15 20.5 9 18l-6 2.5z" fill="#e9dcb8" ${S}/><path d="M9 3.5V18M15 6v14.5" stroke="${O}" stroke-width="1.4"/><path d="M5.5 14c2-1 3-3 5.5-3s3 2.5 5.5 1.5" fill="none" stroke="#d95f54" stroke-width="1.6" stroke-dasharray="2 2" stroke-linecap="round"/><circle cx="17.5" cy="11" r="1.8" fill="#d95f54" ${S}/>`,
  edit: `<path d="M4 20l1-4.5L15.5 5a2 2 0 013 0l.5.5a2 2 0 010 3L8.5 19z" fill="#f0bb52" ${S}/><path d="M14 6.5l3.5 3.5" stroke="${O}" stroke-width="1.6"/><path d="M4 20l1-4.5 3.5 3.5z" fill="#f4ead2" ${S}/>`,
  cloud: `<path d="M7 19a5 5 0 01-.6-10A6.5 6.5 0 0118.8 10 4.5 4.5 0 0118 19z" fill="#e8f1f6" ${S}/><path d="M9.5 14l2 2 3.5-4" fill="none" stroke="#3f9a72" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  playstore: `<path d="M4 3.5l10 8.5L4 20.5z" fill="#4fc3f7" ${S}/><path d="M4 3.5l13 7.2-3 1.3z" fill="#72c4a0" ${S}/><path d="M4 20.5l13-7.2-3-1.3z" fill="#d95f54" ${S}/><path d="M17 10.7l3 1.3-3 1.3-3-1.3z" fill="#ffd45e" ${S}/>`,
  medal: `<path d="M8 2h3l2 6H10zM13 2h3l-2 6h-3z" fill="#d95f54" ${S}/><circle cx="12" cy="15" r="6.5" fill="#ffd45e" ${S}/><path d="M12 11.5l1.1 2.2 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z" fill="#b97a26"/>`,
  gift: `<rect x="3" y="9" width="18" height="12" rx="2" fill="#d95f54" ${S}/><rect x="2" y="6" width="20" height="4.5" rx="1.5" fill="#e8574b" ${S}/><path d="M12 6v15" stroke="#ffd45e" stroke-width="3"/><path d="M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0" fill="none" stroke="${O}" stroke-width="1.6"/>`,
  recycle: `<path d="M7 9l3-5h4l2 3M17 13l2 4-2 3h-5M8 20H6l-3-5 2-3" fill="none" stroke="#72c4a0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  medal1: `<circle cx="12" cy="13" r="7.5" fill="#ffd45e" ${S}/><path d="M12 9.5v7M10.5 10.5L12 9.5" stroke="${O}" stroke-width="2" stroke-linecap="round"/>`,
  medal2: `<circle cx="12" cy="13" r="7.5" fill="#d8e0e4" ${S}/><path d="M9.5 11a2.5 2.5 0 015 0c0 2-5 3-5 5.5h5" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`,
  medal3: `<circle cx="12" cy="13" r="7.5" fill="#d9893f" ${S}/><path d="M9.5 10h5l-2.5 3a2.5 2.5 0 11-2.5 3" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`,
  music: `<path d="M9 17V5l11-2v12" fill="none" stroke="#f4ead2" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.5" rx="3.5" ry="3" fill="#f4ead2" ${S}/><ellipse cx="17.5" cy="15.5" rx="3.5" ry="3" fill="#f4ead2" ${S}/>`,
  paw: `<ellipse cx="12" cy="16" rx="5" ry="4.2" fill="#f0bb52" ${S}/><circle cx="5.5" cy="10.5" r="2.2" fill="#f0bb52" ${S}/><circle cx="9.5" cy="6.5" r="2.2" fill="#f0bb52" ${S}/><circle cx="14.5" cy="6.5" r="2.2" fill="#f0bb52" ${S}/><circle cx="18.5" cy="10.5" r="2.2" fill="#f0bb52" ${S}/>`,
  vibrate: `<rect x="7.5" y="3" width="9" height="18" rx="2" fill="#f4ead2" ${S}/><path d="M10.5 18h3" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/><path d="M4.5 8.5l-1.5 1.5 1.5 1.5-1.5 1.5 1.5 1.5M19.5 8.5l1.5 1.5-1.5 1.5 1.5 1.5-1.5 1.5" fill="none" stroke="#f4ead2" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  sound: `<path d="M4 9h4l5-4v14l-5-4H4z" fill="#f4ead2" ${S}/><path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" fill="none" stroke="#f4ead2" stroke-width="1.8" stroke-linecap="round"/>`,
};

export type IconName = keyof typeof ICONS;

/** SVG markup for `name` (empty box if unknown). */
export function ico(name: string, cls = ''): string {
  const body = ICONS[name] ?? '';
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

/** Icon for a gear slot. */
export const SLOT_ICON: Record<string, string> = {
  weapon: 'sword',
  armor: 'armor',
  helmet: 'helmet',
  gloves: 'glove',
  boots: 'boot',
  charm: 'charm',
};
