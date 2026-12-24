/**
 * Downloads the headline fonts of the store art as subsets that hold only the
 * characters copy.ts uses (Google Fonts `text=`), into store/fonts/.
 * Run after changing a headline: node scripts/store-art/fonts.mjs
 * (Node 23+ reads copy.ts directly.) All fonts are SIL OFL.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUTO_AIM, COPY, LANG_FONT, TAGLINE } from './copy.ts';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../store/fonts');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';

/** CSS family in index.html → Google Fonts family and weight. Fredoka (the logo font) is a full file, not listed. */
const FONTS = {
  FredokaX: 'Fredoka:wght@700',
  RoundedJP: 'M PLUS Rounded 1c:wght@800',
  NotoSC: 'Noto Sans SC:wght@900',
  NotoTC: 'Noto Sans TC:wght@900',
  Baloo: 'Baloo 2:wght@800',
  BalooVI: 'Baloo 2:wght@800',
  BalooAR: 'Baloo Bhaijaan 2:wght@800',
  Jua: 'Jua',
  Mitr: 'Mitr:wght@700',
};

const curl = (url) => execFileSync('curl', ['-sSfL', '-A', UA, url], { maxBuffer: 64 << 20 });

for (const [css, family] of Object.entries(FONTS)) {
  const langs = Object.keys(LANG_FONT).filter((l) => LANG_FONT[l] === css);
  if (!langs.length) continue;
  const chars = new Set(' 0123456789!&-');
  for (const l of langs) for (const s of [...COPY[l].flat(), AUTO_AIM[l], TAGLINE[l]]) for (const ch of s) chars.add(ch);
  const text = encodeURIComponent([...chars].join(''));
  const sheet = curl(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}&text=${text}`).toString();
  const urls = [...sheet.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
  if (urls.length !== 1) throw new Error(`${css}: expected one font file, got ${urls.length}`);
  writeFileSync(join(OUT, `${css}.woff2`), curl(urls[0]));
  console.log(css, langs.join(','), chars.size, 'chars');
}
