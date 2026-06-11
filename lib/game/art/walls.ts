import type { RoomConfig, RoomObject, WallIndex } from '../types';
import { drawObject } from './objects';

// Wall textures are 1024x683 SVGs rasterized by the browser. Backgrounds carry each
// room's identity; objects are stamped on top at their hotspot rects (drawObject), and a
// vignette unifies everything so flat shapes read as one candlelit surface.

const W = 1024;
const H = 683;

function rectOf(obj: RoomObject) {
  return { x: obj.x * W, y: (1 - obj.y - obj.h) * H, w: obj.w * W, h: obj.h * H };
}

const vignette = `<radialGradient id="vig" cx="50%" cy="46%" r="72%">
  <stop offset="55%" stop-color="#000" stop-opacity="0"/>
  <stop offset="100%" stop-color="#000" stop-opacity="0.6"/>
</radialGradient>
<rect width="${W}" height="${H}" fill="url(#vig)"/>`;

function sconce(x: number, y: number): string {
  return `<g>
    <circle cx="${x}" cy="${y - 18}" r="60" fill="url(#glow)"/>
    <rect x="${x - 5}" y="${y}" width="10" height="34" fill="#8a6a3c"/>
    <rect x="${x - 9}" y="${y - 10}" width="18" height="12" rx="2" fill="#e8e0c8"/>
    <path fill="#ffb36b" d="M${x} ${y - 32} C${x + 7} ${y - 22} ${x + 5} ${y - 12} ${x} ${y - 12} C${x - 5} ${y - 12} ${x - 7} ${y - 22} ${x} ${y - 32} Z"/>
  </g>`;
}

const glowDef = `<radialGradient id="glow"><stop offset="0%" stop-color="#ff9a4a" stop-opacity="0.28"/><stop offset="100%" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>`;

// The sealed exit door, drawn on wall 0 of every game room. Static art: lock progress
// lives in the HUD; the door opening is Phase 4 juice.
function exitDoor(fill: string, frame: string): string {
  const x = 392;
  const w = 240;
  return `<g>
    <path d="M${x - 18} ${H - 30} V210 C${x - 18} 120 ${x + w + 18} 120 ${x + w + 18} 210 V${H - 30} Z" fill="${frame}"/>
    <path d="M${x} ${H - 30} V218 C${x} 140 ${x + w} 140 ${x + w} 218 V${H - 30} Z" fill="${fill}"/>
    <line x1="${x + w / 2}" y1="160" x2="${x + w / 2}" y2="${H - 30}" stroke="#0d0806" stroke-width="4"/>
    ${[250, 350, 450, 550].map((y) => `<line x1="${x + 12}" y1="${y}" x2="${x + w - 12}" y2="${y}" stroke="#0d0806" stroke-width="2" opacity="0.6"/>`).join('')}
    <path stroke="#52525c" stroke-width="9" fill="none" d="M${x - 24} 300 L${x + w + 24} 420 M${x - 24} 420 L${x + w + 24} 300"/>
    <circle cx="${x + w / 2}" cy="360" r="26" fill="#7a7a84"/>
    <rect x="${x + w / 2 - 14}" y="360" width="28" height="36" rx="4" fill="#7a7a84"/>
    <circle cx="${x + w / 2}" cy="376" r="6" fill="#1a120c"/>
  </g>`;
}

function baseboardAndCrown(dark: string): string {
  return `<rect y="${H - 34}" width="${W}" height="34" fill="${dark}"/>
    <rect width="${W}" height="26" fill="${dark}"/>`;
}

// ---------------- study ----------------

function studyWall(wall: WallIndex): string {
  const base = `<rect width="${W}" height="${H}" fill="#241812"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 128 + 10}" y="60" width="108" height="${H - 150}" fill="none" stroke="#1a0f0a" stroke-width="3"/>`).join('')}
    <rect y="470" width="${W}" height="8" fill="#160d08"/>
    ${baseboardAndCrown('#160d08')}`;

  if (wall === 0) {
    return `${base}${exitDoor('#2e2017', '#1a1208')}${sconce(180, 300)}${sconce(860, 300)}`;
  }
  if (wall === 1) {
    // bookcase backdrop behind the shelf objects
    return `${base}
      <rect x="48" y="64" width="928" height="${H - 160}" fill="#1d130d" stroke="#140c07" stroke-width="6"/>
      ${[170, 290, 410].map((y) => `<rect x="60" y="${y}" width="904" height="10" fill="#140c07"/>`).join('')}
      ${[80, 360, 660].map((x, i) => `<g opacity="0.5">${[0, 1, 2, 3, 4, 5].map((b) => `<rect x="${x + b * 34}" y="${188 + (i % 2) * 120}" width="26" height="${92 - (b % 3) * 8}" fill="${['#43302a', '#2e3a2e', '#403424'][b % 3]}"/>`).join('')}</g>`).join('')}
      ${sconce(990, 240)}`;
  }
  if (wall === 2) {
    return `${base}
      <rect x="330" y="240" width="364" height="${H - 270}" fill="#3a3026"/>
      <rect x="318" y="216" width="388" height="30" fill="#46382a"/>
      <rect x="376" y="290" width="272" height="${H - 320}" fill="#0d0806"/>
      <circle cx="512" cy="${H - 80}" r="120" fill="url(#glow)"/>
      <path fill="#ff7a3a" opacity="0.75" d="M462 ${H - 40} C470 ${H - 110} 490 ${H - 96} 500 ${H - 140} C516 ${H - 96} 530 ${H - 116} 548 ${H - 40} Z"/>
      <path fill="#ffb36b" opacity="0.8" d="M488 ${H - 40} C494 ${H - 86} 506 ${H - 80} 512 ${H - 104} C520 ${H - 78} 526 ${H - 86} 534 ${H - 40} Z"/>`;
  }
  return `${base}
    <path fill="#101820" d="M700 90 H950 V470 H700 Z"/>
    <path fill="none" stroke="#1e2a36" stroke-width="6" d="M825 90 V470 M700 280 H950"/>
    <circle cx="880" cy="180" r="40" fill="#d8d2bc" opacity="0.85"/>
    <path fill="#241812" opacity="0.9" d="M690 80 H730 V480 H690 Z M920 80 H960 V480 H920 Z"/>
    <rect x="80" y="${H - 200}" width="480" height="170" fill="#1a1208"/>
    <rect x="60" y="${H - 214}" width="520" height="20" fill="#241810"/>
    ${sconce(320, 220)}`;
}

// ---------------- parlor ----------------

function parlorWall(wall: WallIndex): string {
  const damask = Array.from({ length: 11 }, (_, row) =>
    Array.from({ length: 17 }, (_, col) => {
      const x = col * 64 + (row % 2) * 32;
      const y = row * 62 + 18;
      return `<path d="M${x} ${y} l13 17 l-13 17 l-13 -17 Z" fill="none" stroke="#2c1a24" stroke-width="2" opacity="0.55"/>`;
    }).join(''),
  ).join('');
  const base = `<rect width="${W}" height="${H}" fill="#20131b"/>
    ${damask}
    <rect y="470" width="${W}" height="10" fill="#140a10"/>
    <rect y="480" width="${W}" height="${H - 480}" fill="#1a0f15"/>
    ${baseboardAndCrown('#140a10')}`;

  if (wall === 0) {
    return `${base}${exitDoor('#2a1a22', '#140a10')}
      <ellipse cx="512" cy="${H - 70}" rx="300" ry="48" fill="#241318"/>
      <ellipse cx="512" cy="${H - 86}" rx="300" ry="44" fill="#33202a"/>
      <rect x="496" y="${H - 130}" width="32" height="36" fill="#e8e0c8"/>
      <path fill="#ffb36b" d="M512 ${H - 156} C521 ${H - 144} 518 ${H - 132} 512 ${H - 132} C506 ${H - 132} 503 ${H - 144} 512 ${H - 156} Z"/>
      <circle cx="512" cy="${H - 160}" r="80" fill="url(#glow)"/>`;
  }
  if (wall === 1) {
    return `${base}<rect x="50" y="50" width="340" height="${H - 130}" fill="#170d12"/>${sconce(520, 250)}${sconce(960, 250)}`;
  }
  if (wall === 2) {
    return `${base}
      <path fill="#42262e" d="M0 26 C170 96 340 96 512 60 C684 96 854 96 1024 26 V0 H0 Z"/>
      ${[150, 512, 874].map((x) => `<path fill="#33202a" d="M${x - 16} 30 C${x - 22} 70 ${x - 10} 96 ${x} 110 C${x + 10} 96 ${x + 22} 70 ${x + 16} 30 Z"/>`).join('')}
      ${sconce(80, 280)}`;
  }
  return `${base}
    <rect y="96" width="${W}" height="6" fill="#140a10"/>
    ${[120, 560].map((x) => `<rect x="${x}" y="140" width="150" height="190" fill="none" stroke="#2c1a24" stroke-width="5" opacity="0.7"/>`).join('')}
    ${sconce(940, 300)}`;
}

// ---------------- crypt ----------------

function cryptWall(wall: WallIndex): string {
  const blocks = Array.from({ length: 10 }, (_, row) =>
    Array.from({ length: 9 }, (_, col) => {
      const bw = 128;
      const x = col * bw - (row % 2) * 64;
      const y = row * 70;
      const tone = (row + col) % 3 === 0 ? '#1a1d22' : (row + col) % 3 === 1 ? '#171a1f' : '#1c2026';
      return `<rect x="${x}" y="${y}" width="${bw - 4}" height="66" fill="${tone}" stroke="#0b0c10" stroke-width="3"/>`;
    }).join(''),
  ).join('');
  const moss = `<path fill="#2f3a2c" opacity="0.25" d="M0 ${H} C60 ${H - 120} 30 ${H - 60} 110 ${H} Z M${W} ${H} C${W - 80} ${H - 150} ${W - 40} ${H - 70} ${W - 140} ${H} Z"/>`;
  const base = `<rect width="${W}" height="${H}" fill="#131519"/>${blocks}${moss}
    <rect y="${H - 40}" width="${W}" height="40" fill="#0d0e12"/>`;

  if (wall === 0) {
    return `${base}${exitDoor('#23282f', '#0d0e12')}${sconce(150, 320)}${sconce(880, 320)}`;
  }
  if (wall === 1) {
    return `${base}
      ${[90, 420, 750].map((x) => `<path fill="#0c0d10" d="M${x} ${H - 60} V260 C${x} 170 ${x + 200} 170 ${x + 200} 260 V${H - 60} Z"/>`).join('')}
      ${sconce(345, 260)}${sconce(1000, 260)}`;
  }
  if (wall === 2) {
    return `${base}
      <path stroke="#23282f" stroke-width="3" fill="none" opacity="0.8" d="M60 0 C70 60 50 110 66 170 M200 0 C190 40 210 80 198 130 M840 0 C850 70 830 120 846 190"/>
      <path stroke="#3a4048" stroke-width="2" fill="none" opacity="0.5" d="M0 40 C120 90 200 60 300 100 M${W} 60 C900 110 820 80 720 120"/>
      ${sconce(180, 340)}`;
  }
  return `${base}
    <rect y="120" width="${W}" height="44" fill="#1c1a16" opacity="0.85"/>
    ${[80, 240, 400, 560, 720, 880].map((x) => `<circle cx="${x}" cy="142" r="14" fill="#8a7c64" opacity="0.8"/>`).join('')}
    ${sconce(520, 300)}`;
}

// ---------------- antechamber ----------------

function posterArt(r: { x: number; y: number; w: number; h: number }, title: string, lines: string[]): string {
  const cx = r.x + r.w / 2;
  return `<g>
    <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="5" fill="#cdbb95" stroke="#6b5a3c" stroke-width="5"/>
    <rect x="${r.x + 10}" y="${r.y + 10}" width="${r.w - 20}" height="${r.h - 20}" rx="3" fill="none" stroke="#a8946c" stroke-width="2"/>
    <text x="${cx}" y="${r.y + 48}" font-family="Georgia, serif" font-size="20" font-weight="bold" fill="#3a2c1c" text-anchor="middle" letter-spacing="1">${title}</text>
    ${lines.map((l, i) => `<text x="${cx}" y="${r.y + 88 + i * 27}" font-family="Georgia, serif" font-size="17" fill="#4a3a26" text-anchor="middle">${l}</text>`).join('')}
  </g>`;
}

function antechamberWall(wall: WallIndex, room: RoomConfig): string {
  const objAt = (id: string) => room.objects.find((o) => o.id === id);
  const base = `<rect width="${W}" height="${H}" fill="#221c14"/>
    <path stroke="#191409" stroke-width="2" fill="none" opacity="0.8" d="M120 0 C130 90 110 150 126 240 M700 40 C690 120 710 180 698 260 M880 0 C886 50 872 90 882 140"/>
    <rect y="440" width="${W}" height="10" fill="#15100a"/>
    <rect y="450" width="${W}" height="${H - 450}" fill="#1b1610"/>
    ${baseboardAndCrown('#15100a')}`;

  if (wall === 0) {
    const sign = objAt('welcome-sign');
    const r = sign ? rectOf(sign) : { x: 430, y: 355, w: 164, h: 123 };
    return `${base}
      <g>
        <path d="M330 ${H - 30} V190 C330 100 694 100 694 190 V${H - 30} Z" fill="#15100a"/>
        <path d="M348 ${H - 30} V198 C348 120 676 120 676 198 V${H - 30} Z" fill="#2c2218"/>
        <line x1="512" y1="140" x2="512" y2="${H - 30}" stroke="#0d0806" stroke-width="5"/>
        <rect x="356" y="330" width="312" height="26" fill="#3c3024"/>
        <circle cx="488" cy="400" r="9" fill="#6b5a3c"/><circle cx="536" cy="400" r="9" fill="#6b5a3c"/>
      </g>
      <g>
        <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="6" fill="#3a2c1c" stroke="#191409" stroke-width="4"/>
        <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - 10}" font-family="Georgia, serif" font-size="16" fill="#cdbb95" text-anchor="middle">READ THE WALLS,</text>
        <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 14}" font-family="Georgia, serif" font-size="16" fill="#cdbb95" text-anchor="middle">THEN THE LEVER</text>
      </g>
      ${sconce(160, 300)}${sconce(870, 300)}`;
  }
  if (wall === 1) {
    const p = objAt('rules-matching');
    return `${base}${posterArt(p ? rectOf(p) : { x: 307, y: 171, w: 410, h: 239 }, 'THE SIGILS COME IN PAIRS', [
      'touch a thing to wake its sigil',
      'find its twin to break a lock',
      'break every lock before the clock dies',
    ])}${sconce(120, 280)}${sconce(910, 280)}`;
  }
  if (wall === 2) {
    const p = objAt('rules-traps');
    const lev = objAt('start-lever');
    const r = lev ? rectOf(lev) : { x: 594, y: 239, w: 123, h: 205 };
    const lx = r.x + r.w / 2;
    return `${base}${posterArt(p ? rectOf(p) : { x: 102, y: 171, w: 328, h: 239 }, 'THE MANOR BITES', [
      'some things are trapped:',
      'claw marks. a red sheen. a tremble.',
      'each bite costs a heart',
      'three bites and you are taken',
    ])}
      <g>
        <rect x="${r.x + 8}" y="${r.y}" width="${r.w - 16}" height="${r.h - 56}" rx="8" fill="#3c3024" stroke="#15100a" stroke-width="4"/>
        <rect x="${lx - 7}" y="${r.y + 22}" width="14" height="${r.h - 110}" rx="7" fill="#0d0a06"/>
        <line x1="${lx}" y1="${r.y + r.h - 92}" x2="${lx + 34}" y2="${r.y + 34}" stroke="#a8854a" stroke-width="11" stroke-linecap="round"/>
        <circle cx="${lx + 36}" cy="${r.y + 30}" r="15" fill="#c9a227"/>
        <rect x="${r.x - 30}" y="${r.y + r.h - 44}" width="${r.w + 60}" height="44" rx="4" fill="#cdbb95" stroke="#6b5a3c" stroke-width="3"/>
        <text x="${lx}" y="${r.y + r.h - 26}" font-family="Georgia, serif" font-size="12" fill="#4a3a26" text-anchor="middle">ONLY THE FIRST TO ENTER</text>
        <text x="${lx}" y="${r.y + r.h - 9}" font-family="Georgia, serif" font-size="12" fill="#4a3a26" text-anchor="middle">MAY PULL THE LEVER</text>
      </g>${sconce(900, 300)}`;
  }
  const p = objAt('rules-time');
  return `${base}${posterArt(p ? rectOf(p) : { x: 307, y: 171, w: 410, h: 239 }, 'THE CLOCK DOES NOT NEGOTIATE', [
    'a wrong pair costs ten seconds',
    'when time dies, the room seals',
    'and the manor keeps what it catches',
  ])}${sconce(120, 280)}${sconce(910, 280)}`;
}

// ---------------- composer ----------------

const BACKGROUNDS: Record<RoomConfig['id'], (wall: WallIndex, room: RoomConfig) => string> = {
  antechamber: antechamberWall,
  study: (w) => studyWall(w),
  parlor: (w) => parlorWall(w),
  crypt: (w) => cryptWall(w),
};

const cache = new Map<string, string>();

export function wallTextureUrl(room: RoomConfig, wall: WallIndex): string {
  const key = `${room.id}-${wall}`;
  let url = cache.get(key);
  if (url) return url;
  const bg = BACKGROUNDS[room.id](wall, room);
  const objects = room.objects
    .filter((o) => o.wall === wall)
    .map((o) => drawObject(o, W, H))
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>${glowDef}</defs>
  ${bg}${objects}${vignette}
</svg>`;
  url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  cache.set(key, url);
  return url;
}
