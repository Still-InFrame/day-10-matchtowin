import type { SigilId } from '../types';

// Every glyph is authored in a 100x100 box, white strokes on transparent, and tinted at
// the material level (SIGIL_COLORS) — one texture per sigil serves every color need.

export type SigilArt = SigilId | 'cracked';

// Width is a parameter because a duplicated stroke-width attribute is malformed XML, and
// SVG loaded through <img> fails the entire texture on it (browsers do not error-recover).
const S = (w = 7) =>
  `stroke="#fff" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;

export const GLYPHS: Record<SigilArt, string> = {
  serpent: `<path ${S()} d="M30 24 C76 16 80 42 50 48 C20 54 24 82 72 76"/>
    <circle cx="30" cy="24" r="7" fill="#fff"/>
    <path ${S(4)} d="M72 76 L82 72 M72 76 L80 84"/>`,
  moth: `<path ${S()} d="M50 32 V74"/>
    <path ${S()} d="M50 44 C22 18 10 54 48 60"/>
    <path ${S()} d="M50 44 C78 18 90 54 52 60"/>
    <path ${S(4)} d="M50 32 L40 20 M50 32 L60 20"/>`,
  eye: `<path ${S()} d="M14 50 C34 24 66 24 86 50 C66 76 34 76 14 50 Z"/>
    <circle cx="50" cy="50" r="11" fill="#fff"/>`,
  key: `<circle ${S()} cx="32" cy="36" r="14"/>
    <path ${S()} d="M42 46 L74 78 M62 66 L74 54 M70 74 L82 62"/>`,
  raven: `<path fill="#fff" d="M22 64 C28 40 52 30 58 38 C60 28 72 28 75 35 L88 38 L74 44 C80 58 62 74 38 70 L22 80 Z"/>
    <circle cx="66" cy="38" r="2.5" fill="#000"/>`,
  hourglass: `<path ${S()} d="M28 20 H72 M28 80 H72"/>
    <path ${S()} d="M33 22 C33 42 67 56 67 78 M67 22 C67 42 33 56 33 78"/>
    <circle cx="50" cy="50" r="4" fill="#fff"/>`,
  bell: `<path ${S()} d="M50 22 C32 24 34 46 30 58 C28 64 25 67 25 69 H75 C75 67 72 64 70 58 C66 46 68 24 50 22 Z"/>
    <circle cx="50" cy="78" r="6" fill="#fff"/>
    <path ${S(5)} d="M46 18 C46 12 54 12 54 18"/>`,
  hand: `<path fill="#fff" d="M32 78 C28 50 30 36 38 36 C38 27 46 27 46 34 L46 30 C46 23 54 23 54 30 L54 33 C54 26 62 27 62 34 C68 34 71 42 70 52 L66 78 Z"/>
    <path stroke="#000" stroke-width="3" fill="none" d="M46 40 V56 M54 40 V56"/>`,
  moon: `<path fill="#fff" d="M64 18 A34 34 0 1 0 64 82 A27 27 0 1 1 64 18 Z"/>`,
  candle: `<rect ${S()} x="40" y="42" width="20" height="36" rx="3"/>
    <path fill="#fff" d="M50 18 C60 28 58 40 50 40 C42 40 40 28 50 18 Z"/>
    <path ${S(4)} d="M50 40 V44"/>`,
  spider: `<circle cx="50" cy="58" r="12" fill="#fff"/>
    <circle cx="50" cy="40" r="7" fill="#fff"/>
    <path ${S(5)} d="M40 48 L20 34 M38 56 L16 56 M40 64 L22 78 M46 68 L40 86 M60 48 L80 34 M62 56 L84 56 M60 64 L78 78 M54 68 L60 86"/>`,
  crown: `<path ${S()} d="M24 68 V40 L38 52 L50 30 L62 52 L76 40 V68 Z"/>
    <circle cx="38" cy="62" r="3" fill="#fff"/>
    <circle cx="50" cy="62" r="3" fill="#fff"/>
    <circle cx="62" cy="62" r="3" fill="#fff"/>`,
  cracked: `<circle ${S()} stroke-dasharray="10 7" cx="50" cy="50" r="30"/>
    <path ${S()} d="M50 22 L44 42 L58 50 L45 62 L53 80"/>`,
};

const urlCache = new Map<SigilArt, string>();

// A soft blur glow baked under the strokes; tinting happens on the mesh material.
export function sigilTextureUrl(sigil: SigilArt): string {
  let url = urlCache.get(sigil);
  if (url) return url;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">
  <defs><filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5"/></filter></defs>
  <g filter="url(#g)" opacity="0.85">${GLYPHS[sigil]}</g>
  ${GLYPHS[sigil]}
</svg>`;
  url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  urlCache.set(sigil, url);
  return url;
}
