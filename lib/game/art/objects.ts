import type { RoomObject } from '../types';

// Every object is authored in a local 100x100 box and placed onto the wall texture via a
// translate+scale transform, so the art always sits exactly on its hotspot rect — the
// click target and the drawing can never drift apart.

// Shared palette: muted woods, brass, bone, parchment. Kept room-agnostic; the wall
// backgrounds carry each room's color identity.
const wood = '#3a2a1c';
const woodDark = '#2a1d12';
const woodLight = '#4d3a26';
const brass = '#a8854a';
const iron = '#4a4a52';
const bone = '#b8a888';
const cloth = '#5a3a44';
const parch = '#cdbb95';

type Draw = string;

const ART: Record<string, Draw> = {
  // ---- antechamber: posters/sign/lever are drawn by the wall background (they need
  // undistorted text), so their object entries are empty hit areas.
  'welcome-sign': '',
  'rules-matching': '',
  'rules-traps': '',
  'rules-time': '',
  'start-lever': '',

  // ---- study
  'grandfather-clock': `<rect x="20" y="2" width="60" height="96" rx="6" fill="${wood}" stroke="${woodDark}" stroke-width="3"/>
    <circle cx="50" cy="22" r="16" fill="${parch}" stroke="${brass}" stroke-width="3"/>
    <path stroke="#3a2c1c" stroke-width="3" stroke-linecap="round" fill="none" d="M50 22 V12 M50 22 L58 26"/>
    <rect x="34" y="44" width="32" height="46" rx="3" fill="${woodDark}"/>
    <circle cx="50" cy="78" r="9" fill="${brass}"/>
    <line x1="50" y1="48" x2="50" y2="78" stroke="${brass}" stroke-width="3"/>`,
  'oil-painting': `<rect x="4" y="6" width="92" height="88" fill="${brass}" rx="3"/>
    <rect x="12" y="14" width="76" height="72" fill="#2c3142"/>
    <path fill="#1d212e" d="M12 86 L38 48 L52 66 L66 40 L88 86 Z"/>
    <circle cx="70" cy="28" r="8" fill="#d8d2bc" opacity="0.8"/>`,
  'umbrella-stand': `<path fill="${iron}" d="M30 30 H70 L64 96 H36 Z"/>
    <path stroke="${wood}" stroke-width="5" stroke-linecap="round" fill="none" d="M44 34 L52 4 M58 34 L60 8"/>
    <path fill="${cloth}" d="M52 4 C44 10 42 22 46 32 L58 30 C60 18 58 8 52 4 Z"/>`,
  'bookshelf-row': `<rect x="0" y="78" width="100" height="8" fill="${woodDark}"/>
    ${[8, 20, 30, 42, 52, 64, 76].map((x, i) => `<rect x="${x}" y="${14 + (i % 3) * 6}" width="${i % 2 ? 12 : 9}" height="${64 - (i % 3) * 6}" rx="1" fill="${['#5a3a30', '#3c4a3a', '#54422a', '#46324a'][i % 4]}" stroke="${woodDark}" stroke-width="1.5"/>`).join('')}
    <rect x="88" y="36" width="9" height="42" rx="1" fill="#5a3a30" transform="rotate(12 92 78)"/>`,
  globe: `<circle cx="50" cy="42" r="30" fill="#34465a" stroke="${brass}" stroke-width="3"/>
    <path fill="#4a5a3c" d="M34 28 C44 24 52 32 46 40 C40 48 30 44 32 34 Z M58 44 C68 40 72 52 62 56 C54 58 52 48 58 44 Z"/>
    <path stroke="${brass}" stroke-width="3" fill="none" d="M50 6 A40 40 0 0 1 50 78"/>
    <path fill="${wood}" d="M36 78 H64 L58 92 H42 Z"/>`,
  'skull-bookend': `<rect x="6" y="10" width="22" height="84" fill="${wood}"/>
    <path fill="${bone}" d="M38 38 C38 18 84 18 84 40 C84 52 76 56 74 60 L72 76 H50 L48 60 C42 54 38 48 38 38 Z"/>
    <circle cx="56" cy="42" r="7" fill="#1a120c"/>
    <circle cx="72" cy="42" r="7" fill="#1a120c"/>
    <path stroke="#1a120c" stroke-width="3" d="M54 76 V66 M62 76 V66 M70 76 V66"/>`,
  candlestick: `<path fill="${brass}" d="M38 92 H62 L56 80 H44 Z"/>
    <rect x="46" y="46" width="8" height="36" fill="${brass}"/>
    <rect x="42" y="34" width="16" height="14" rx="2" fill="#e8e0c8"/>
    <path fill="#ffb36b" d="M50 12 C58 22 56 32 50 32 C44 32 42 22 50 12 Z"/>`,
  'fireplace-poker': `<path stroke="${iron}" stroke-width="6" stroke-linecap="round" fill="none" d="M50 8 V88"/>
    <path stroke="${iron}" stroke-width="5" stroke-linecap="round" fill="none" d="M50 20 L66 34"/>
    <circle cx="50" cy="8" r="7" fill="${brass}"/>
    <path fill="${iron}" d="M42 88 H58 L54 98 H46 Z"/>`,
  'locked-chest': `<path fill="${wood}" d="M8 40 C8 22 92 22 92 40 V88 H8 Z"/>
    <path fill="none" stroke="${woodDark}" stroke-width="3" d="M8 40 C8 22 92 22 92 40"/>
    <rect x="8" y="52" width="84" height="6" fill="${iron}"/>
    <rect x="42" y="46" width="16" height="20" rx="2" fill="${brass}"/>
    <circle cx="50" cy="54" r="3" fill="#1a120c"/>`,
  'desk-inkwell': `<path fill="#1c2026" d="M30 50 C26 50 24 56 26 62 L30 88 H70 L74 62 C76 56 74 50 70 50 Z"/>
    <rect x="40" y="42" width="20" height="10" rx="2" fill="${brass}"/>
    <path stroke="${bone}" stroke-width="4" stroke-linecap="round" d="M62 44 L88 10"/>
    <path fill="${bone}" d="M86 6 L94 2 L90 12 Z"/>`,
  'armchair-cushion': `<rect x="6" y="18" width="88" height="64" rx="14" fill="${cloth}"/>
    <rect x="14" y="26" width="72" height="48" rx="10" fill="#6b4652"/>
    <path stroke="#3d2630" stroke-width="3" fill="none" d="M50 26 V74 M14 50 H86"/>
    <circle cx="50" cy="50" r="5" fill="${brass}"/>`,

  // ---- parlor
  'crystal-ball': `<path fill="${wood}" d="M28 78 H72 L62 94 H38 Z"/>
    <circle cx="50" cy="48" r="32" fill="#5a7a8c" opacity="0.85"/>
    <circle cx="50" cy="48" r="32" fill="none" stroke="#9fc4d4" stroke-width="2" opacity="0.6"/>
    <path fill="#cfe4ec" opacity="0.5" d="M34 32 C40 24 52 22 58 26 C50 28 40 32 38 42 Z"/>`,
  'tarot-deck': `<rect x="14" y="20" width="52" height="70" rx="4" fill="#2a2434" stroke="${brass}" stroke-width="2" transform="rotate(-8 40 55)"/>
    <rect x="34" y="14" width="52" height="70" rx="4" fill="#34283e" stroke="${brass}" stroke-width="2" transform="rotate(7 60 49)"/>
    <circle cx="62" cy="46" r="12" fill="none" stroke="${brass}" stroke-width="2" transform="rotate(7 60 49)"/>
    <path stroke="${brass}" stroke-width="2" d="M56 58 L68 36" transform="rotate(7 60 49)"/>`,
  'seance-chair': `<g transform="rotate(78 50 50)">
    <rect x="30" y="4" width="10" height="70" rx="3" fill="${wood}"/>
    <rect x="62" y="4" width="10" height="70" rx="3" fill="${wood}"/>
    <rect x="28" y="40" width="48" height="34" rx="4" fill="${cloth}"/>
    <rect x="30" y="8" width="44" height="26" rx="4" fill="#6b4652"/>
    <rect x="30" y="74" width="10" height="22" fill="${woodDark}"/>
    <rect x="62" y="74" width="10" height="22" fill="${woodDark}"/></g>`,
  'empty-frame': `<rect x="6" y="4" width="88" height="92" fill="${brass}" rx="3"/>
    <rect x="18" y="16" width="64" height="68" fill="#241a20"/>
    <path stroke="#16100e" stroke-width="2" fill="none" d="M18 16 L82 84 M82 16 L18 84"/>
    <path fill="none" stroke="#3a2c30" stroke-width="2" d="M22 20 C40 36 60 30 78 22"/>`,
  'spirit-cabinet': `<rect x="10" y="2" width="80" height="96" rx="4" fill="${wood}" stroke="${woodDark}" stroke-width="3"/>
    <rect x="18" y="10" width="28" height="80" fill="${woodDark}"/>
    <rect x="54" y="10" width="28" height="80" fill="${woodDark}"/>
    <circle cx="44" cy="50" r="3" fill="${brass}"/>
    <circle cx="56" cy="50" r="3" fill="${brass}"/>
    <path fill="#0e0a08" d="M54 10 H82 V52 C70 44 60 28 54 10 Z" opacity="0.7"/>`,
  gramophone: `<path fill="${wood}" d="M14 78 H86 V94 H14 Z"/>
    <path fill="${brass}" d="M44 70 C20 64 16 30 40 22 C36 44 44 58 60 62 Z"/>
    <circle cx="62" cy="68" r="12" fill="#1c1a18" stroke="${iron}" stroke-width="2"/>
    <path stroke="${iron}" stroke-width="3" fill="none" d="M62 68 L76 54"/>`,
  teacup: `<path fill="${parch}" d="M22 40 H70 C70 70 60 78 46 78 C32 78 22 70 22 40 Z"/>
    <path fill="none" stroke="${parch}" stroke-width="6" d="M70 46 C86 46 86 64 68 64"/>
    <path fill="none" stroke="#7a5a4a" stroke-width="2" d="M30 48 C38 54 56 54 64 48"/>
    <path stroke="#1a120c" stroke-width="2" fill="none" d="M40 44 L34 58 L46 52 L42 66"/>
    <ellipse cx="46" cy="88" rx="30" ry="6" fill="${parch}" opacity="0.8"/>`,
  'music-box': `<rect x="12" y="38" width="76" height="50" rx="4" fill="#54324a" stroke="${brass}" stroke-width="2"/>
    <rect x="12" y="30" width="76" height="12" rx="4" fill="#42263a"/>
    <path fill="${bone}" d="M46 8 C56 8 58 16 54 20 C60 18 64 24 58 30 L46 30 Z"/>
    <path stroke="${bone}" stroke-width="3" fill="none" d="M46 8 V30"/>
    <circle cx="50" cy="63" r="10" fill="none" stroke="${brass}" stroke-width="2"/>`,
  'ouija-board': `<rect x="4" y="10" width="92" height="80" rx="6" fill="${parch}" stroke="${wood}" stroke-width="4"/>
    <path stroke="#3a2c1c" stroke-width="3" fill="none" d="M18 36 C34 22 66 22 82 36"/>
    <text x="50" y="60" font-family="Georgia, serif" font-size="16" fill="#3a2c1c" text-anchor="middle">YES&#160;&#160;&#160;NO</text>
    <path fill="${wood}" opacity="0.9" d="M38 64 L62 64 L50 84 Z"/>
    <circle cx="50" cy="70" r="4" fill="${parch}"/>`,
  candelabra: `<path fill="${brass}" d="M34 92 H66 L60 84 H40 Z"/>
    <rect x="47" y="48" width="6" height="36" fill="${brass}"/>
    <path fill="none" stroke="${brass}" stroke-width="5" d="M50 60 C30 58 24 46 26 38 M50 60 C70 58 76 46 74 38"/>
    <rect x="22" y="26" width="9" height="12" fill="#e8e0c8"/><rect x="69" y="26" width="9" height="12" fill="#e8e0c8"/><rect x="45" y="32" width="10" height="16" fill="#e8e0c8"/>
    <path fill="#ffb36b" d="M26 14 C32 20 30 26 26 26 C22 26 20 20 26 14 Z M74 14 C80 20 78 26 74 26 C70 26 68 20 74 14 Z M50 18 C56 24 54 32 50 32 C46 32 44 24 50 18 Z"/>`,
  'velvet-curtain': `<path fill="${cloth}" d="M10 0 H90 V100 H10 Z"/>
    ${[22, 38, 54, 70].map((x) => `<path fill="#42262e" d="M${x} 0 C${x + 6} 30 ${x - 6} 70 ${x + 2} 100 H${x + 8} C${x + 2} 70 ${x + 12} 30 ${x + 8} 0 Z"/>`).join('')}
    <path fill="${brass}" d="M30 44 C44 52 56 52 70 44 L72 54 C56 62 44 62 28 54 Z"/>`,
  'wilted-bouquet': `<path fill="#4a5240" d="M44 50 C36 38 30 36 22 38 C32 44 38 50 42 58 Z M56 50 C64 38 70 36 78 38 C68 44 62 50 58 58 Z"/>
    <path stroke="#4a5240" stroke-width="3" fill="none" d="M50 60 C50 48 48 40 44 30 M50 60 C52 50 56 42 62 34"/>
    <circle cx="42" cy="28" r="6" fill="#6b4652"/><circle cx="64" cy="32" r="6" fill="#5a4a62"/>
    <path fill="#3c3428" d="M38 58 H62 L56 96 H44 Z"/>
    <path stroke="#2c2418" stroke-width="2" d="M46 96 C44 80 46 70 48 62"/>`,
  'framed-portrait': `<rect x="8" y="2" width="84" height="96" fill="${brass}" rx="4"/>
    <rect x="18" y="12" width="64" height="76" fill="#241e1a"/>
    <ellipse cx="50" cy="40" rx="14" ry="16" fill="#b8a288"/>
    <path fill="#2c2420" d="M36 40 C36 24 64 24 64 40 C64 30 60 24 50 24 C40 24 36 30 36 40 Z"/>
    <path fill="#3c3026" d="M28 88 C30 64 70 64 72 88 Z"/>
    <circle cx="44" cy="40" r="2.5" fill="#1a120c"/><circle cx="56" cy="40" r="2.5" fill="#1a120c"/>`,
  'wall-clock': `<circle cx="50" cy="50" r="44" fill="${wood}" stroke="${woodDark}" stroke-width="4"/>
    <circle cx="50" cy="50" r="34" fill="${parch}"/>
    <path stroke="#3a2c1c" stroke-width="4" stroke-linecap="round" fill="none" d="M50 50 V26 M50 50 L66 58"/>
    <circle cx="50" cy="50" r="4" fill="#3a2c1c"/>
    <path stroke="#3a2c1c" stroke-width="2" d="M50 18 V24 M50 76 V82 M18 50 H24 M76 50 H82"/>`,
  'incense-burner': `<path fill="${brass}" d="M26 60 C26 48 74 48 74 60 C74 74 60 80 50 80 C40 80 26 74 26 60 Z"/>
    <path fill="${brass}" d="M38 80 H62 L58 92 H42 Z"/>
    <path fill="none" stroke="#8a8a92" stroke-width="3" opacity="0.7" d="M44 44 C40 32 48 28 44 16 M58 44 C62 34 52 28 58 14"/>
    <circle cx="50" cy="54" r="5" fill="#ff8a50" opacity="0.9"/>`,
  'dusty-mirror': `<rect x="10" y="2" width="80" height="96" rx="40" fill="${brass}"/>
    <rect x="20" y="12" width="60" height="76" rx="30" fill="#3c4448"/>
    <path fill="#5a666c" opacity="0.5" d="M28 24 C40 16 52 18 44 34 C38 46 28 40 28 24 Z"/>
    <path fill="#2c3438" opacity="0.8" d="M20 50 C40 56 60 44 80 54 V88 H20 Z" />`,

  // ---- crypt
  'stone-sarcophagus': `<path fill="#2a2e36" d="M6 30 L50 18 L94 30 V86 H6 Z" stroke="#14161a" stroke-width="3"/>
    <path fill="#343a44" d="M6 30 L50 18 L94 30 L50 40 Z"/>
    <path stroke="#14161a" stroke-width="2" fill="none" d="M20 48 H80 M20 62 H80"/>
    <path fill="${bone}" opacity="0.6" d="M44 50 C44 44 56 44 56 50 C56 54 53 55 52 56 H48 C47 55 44 54 44 50 Z"/>`,
  'offering-bowl': `<path fill="#3c3428" d="M14 40 C14 64 86 64 86 40 C86 56 70 66 50 66 C30 66 14 56 14 40 Z"/>
    <path fill="#2c2418" d="M14 40 C14 30 86 30 86 40 C86 48 70 54 50 54 C30 54 14 48 14 40 Z"/>
    <circle cx="42" cy="38" r="5" fill="${bone}"/><circle cx="56" cy="36" r="4" fill="${brass}"/><circle cx="50" cy="42" r="4" fill="${bone}"/>
    <path fill="#3c3428" d="M40 66 H60 L56 80 H44 Z"/>`,
  'stone-angel': `<path fill="#3a4048" d="M30 96 L34 50 C26 44 24 30 34 24 C30 12 48 4 54 14 C66 10 74 22 66 32 C74 40 70 52 62 54 L66 96 Z"/>
    <circle cx="48" cy="22" r="10" fill="#454c56"/>
    <path fill="#454c56" d="M34 50 C18 44 12 28 20 16 C18 34 26 42 36 44 Z M62 52 C78 48 84 30 76 20 C78 36 70 46 60 46 Z"/>
    <path fill="#2c3138" d="M40 30 C44 36 52 36 56 30 C54 40 42 40 40 30 Z"/>`,
  'ossuary-box': `<rect x="8" y="28" width="84" height="62" rx="3" fill="#34302a" stroke="#1c1a16" stroke-width="3"/>
    <rect x="8" y="18" width="84" height="16" rx="3" fill="#403a32"/>
    <path stroke="${bone}" stroke-width="4" stroke-linecap="round" d="M28 52 L44 52 M36 44 V60"/>
    <circle cx="64" cy="52" r="8" fill="none" stroke="${bone}" stroke-width="3"/>
    <circle cx="61" cy="50" r="2" fill="${bone}"/><circle cx="67" cy="50" r="2" fill="${bone}"/>`,
  'skull-niche': `<path fill="#0e1014" d="M10 90 V40 C10 14 90 14 90 40 V90 Z"/>
    <path fill="${bone}" d="M32 48 C32 30 68 30 68 48 C68 58 62 62 60 66 L58 76 H42 L40 66 C36 62 32 56 32 48 Z"/>
    <circle cx="43" cy="50" r="6" fill="#0e1014"/><circle cx="57" cy="50" r="6" fill="#0e1014"/>
    <path stroke="#0e1014" stroke-width="2.5" d="M44 76 V68 M50 76 V68 M56 76 V68"/>`,
  urn: `<path fill="#46403a" d="M34 18 H66 L60 30 C74 36 76 60 64 72 C70 78 66 88 58 88 H42 C34 88 30 78 36 72 C24 60 26 36 40 30 Z"/>
    <path stroke="#28241e" stroke-width="2" fill="none" d="M32 48 C42 54 58 54 68 48"/>
    <path stroke="#16140e" stroke-width="3" fill="none" stroke-linecap="round" d="M50 34 L46 50 L56 58 L50 70"/>`,
  'burial-shroud': `<path fill="#9a9284" d="M28 4 C20 30 22 60 16 96 L52 96 C44 80 50 60 44 40 C56 50 60 70 58 96 L84 96 C76 64 70 30 56 4 Z"/>
    <path fill="#7a7264" d="M34 20 C32 36 34 50 30 68 C38 56 38 34 40 22 Z M62 30 C64 48 68 64 74 80 C70 60 68 42 64 28 Z"/>`,
  'rusted-lantern': `<path stroke="#5a4632" stroke-width="4" fill="none" d="M50 2 V12"/>
    <path fill="#5a4632" d="M30 16 H70 L64 24 H36 Z"/>
    <rect x="34" y="24" width="32" height="44" fill="#1c1a14" stroke="#5a4632" stroke-width="4"/>
    <path fill="#ffb36b" opacity="0.9" d="M50 36 C58 44 56 56 50 56 C44 56 42 44 50 36 Z"/>
    <path fill="#5a4632" d="M30 68 H70 L66 78 H34 Z"/>`,
  'chained-gate': `<rect x="6" y="4" width="88" height="92" fill="#0c0e12"/>
    ${[18, 34, 50, 66, 82].map((x) => `<rect x="${x - 3}" y="4" width="6" height="92" fill="${iron}"/>`).join('')}
    <rect x="6" y="30" width="88" height="8" fill="${iron}"/>
    <rect x="6" y="70" width="88" height="8" fill="${iron}"/>
    ${[24, 40, 56, 72].map((x, i) => `<circle cx="${x + (i % 2) * 4}" cy="${50 + (i % 2) * 6}" r="6" fill="none" stroke="#6a6a72" stroke-width="3"/>`).join('')}
    <circle cx="50" cy="54" r="9" fill="${brass}"/><rect x="46" y="54" width="8" height="12" fill="${brass}"/>`,
  gargoyle: `<path fill="#3a4048" d="M20 90 L26 56 C16 50 14 34 26 28 C28 14 48 12 54 22 C66 18 76 30 68 42 C76 50 72 64 60 66 L64 90 Z"/>
    <path fill="#454c56" d="M26 28 C12 22 8 10 16 4 C18 16 24 22 32 22 Z M54 22 C58 8 72 6 78 14 C68 14 60 20 58 26 Z"/>
    <circle cx="38" cy="36" r="4" fill="#c93f2e"/><circle cx="54" cy="34" r="4" fill="#c93f2e"/>
    <path stroke="#1c2026" stroke-width="3" fill="none" d="M36 50 C42 56 52 54 56 48"/>`,
  'iron-candle-stand': `<rect x="44" y="20" width="12" height="60" fill="${iron}"/>
    <path fill="${iron}" d="M28 92 H72 L62 80 H38 Z"/>
    <rect x="36" y="10" width="28" height="12" rx="2" fill="${iron}"/>
    <rect x="42" y="0" width="16" height="14" fill="#e8e0c8"/>
    <path fill="#ffb36b" d="M50 -8 C56 -2 54 4 50 4 C46 4 44 -2 50 -8 Z" opacity="0"/>
    <path fill="#d8c8a0" opacity="0.35" d="M44 22 C46 30 44 40 48 48 L52 48 C56 40 54 30 56 22 Z"/>`,
  'hanging-chains': `<path stroke="${iron}" stroke-width="3" fill="none" d="M30 0 V96 M70 0 V88 M50 0 V60"/>
    ${[10, 26, 42, 58, 74].map((y) => `<ellipse cx="30" cy="${y}" rx="6" ry="9" fill="none" stroke="#6a6a72" stroke-width="3"/>`).join('')}
    ${[14, 30, 46, 62].map((y) => `<ellipse cx="70" cy="${y}" rx="6" ry="9" fill="none" stroke="#6a6a72" stroke-width="3"/>`).join('')}
    <path fill="${iron}" d="M42 58 H58 L54 74 H46 Z"/>`,
  'bone-pile': `<ellipse cx="50" cy="78" rx="46" ry="18" fill="#1c1a16"/>
    <path stroke="${bone}" stroke-width="6" stroke-linecap="round" d="M20 70 L46 60 M58 56 L82 68 M36 80 L66 76"/>
    <circle cx="24" cy="68" r="5" fill="${bone}"/><circle cx="84" cy="66" r="5" fill="${bone}"/>
    <path fill="${bone}" d="M44 36 C44 24 66 24 66 36 C66 44 61 46 60 49 L58 56 H52 L50 49 C47 46 44 42 44 36 Z"/>
    <circle cx="51" cy="37" r="4" fill="#1c1a16"/><circle cx="60" cy="37" r="4" fill="#1c1a16"/>`,
  'carved-pillar': `<rect x="26" y="0" width="48" height="100" fill="#343a44"/>
    <rect x="20" y="0" width="60" height="8" fill="#3e4550"/>
    <rect x="20" y="92" width="60" height="8" fill="#3e4550"/>
    <path stroke="#23282f" stroke-width="3" fill="none" d="M38 14 V86 M50 14 V86 M62 14 V86"/>
    <path stroke="#1a1d22" stroke-width="2" fill="none" d="M26 34 H74 M26 64 H74"/>
    <circle cx="50" cy="50" r="8" fill="none" stroke="#586068" stroke-width="3"/>`,
  'crypt-plaque': `<rect x="6" y="14" width="88" height="72" rx="4" fill="#3e4550" stroke="#1a1d22" stroke-width="3"/>
    <rect x="14" y="22" width="72" height="56" fill="#2a2e36"/>
    <path stroke="#586068" stroke-width="3" stroke-linecap="round" d="M24 36 H76 M24 48 H64 M24 60 H72"/>
    <circle cx="12" cy="20" r="3" fill="#586068"/><circle cx="88" cy="20" r="3" fill="#586068"/><circle cx="12" cy="80" r="3" fill="#586068"/><circle cx="88" cy="80" r="3" fill="#586068"/>`,
  'coffin-lid': `<g transform="rotate(6 50 50)"><path fill="${wood}" stroke="${woodDark}" stroke-width="3" d="M30 2 L70 2 L80 30 L66 98 L34 98 L20 30 Z"/>
    <path stroke="${woodDark}" stroke-width="2" fill="none" d="M30 2 L34 98 M70 2 L66 98"/>
    <path stroke="${brass}" stroke-width="4" d="M50 26 V58 M38 38 H62"/></g>`,
  'black-coffin': `<path fill="#16141a" stroke="#2c2834" stroke-width="3" d="M34 0 L66 0 L74 26 L64 100 L36 100 L26 26 Z"/>
    <path stroke="#2c2834" stroke-width="2" fill="none" d="M30 30 H70"/>
    <circle cx="50" cy="50" r="7" fill="none" stroke="#4a3a52" stroke-width="3"/>`,
};

// Tells are composited over the object art, in the same local 100x100 space, so a trap's
// warning always sits exactly on the trap.
function tellArt(obj: RoomObject): string {
  if (obj.role.kind !== 'trap') return '';
  switch (obj.role.tell) {
    case 'claw-marks':
      return `<g stroke="#c8b8a0" stroke-width="2.5" stroke-linecap="round" opacity="0.75">
        <path d="M12 22 L34 52 M22 18 L44 48 M32 16 L52 44"/></g>`;
    case 'red-shimmer':
      // The static base of the tell; the scene adds a faint animated pulse on top.
      return `<radialGradient id="shim-${obj.id}"><stop offset="0%" stop-color="#a82a1e" stop-opacity="0.4"/><stop offset="100%" stop-color="#a82a1e" stop-opacity="0"/></radialGradient>
        <rect x="-10" y="-10" width="120" height="120" fill="url(#shim-${obj.id})"/>`;
    case 'twitch':
      return `<g stroke="#d8c8a8" stroke-width="2" fill="none" opacity="0.7">
        <path d="M8 18 C4 14 4 10 8 6 M14 22 C9 17 9 11 14 6 M92 18 C96 14 96 10 92 6 M86 22 C91 17 91 11 86 6"/></g>`;
  }
}

// A twitch-trap reads as unnervingly crooked even before its motion lines register.
function objectTransform(obj: RoomObject): string {
  if (obj.role.kind === 'trap' && obj.role.tell === 'twitch') return 'rotate(-4 50 50)';
  return '';
}

const FALLBACK = `<rect x="10" y="20" width="80" height="70" fill="${wood}" stroke="${woodDark}" stroke-width="3"/>`;

// Maps an object's wall-local 0..1 rect (origin bottom-left) into SVG pixel space
// (origin top-left) and draws it there.
export function drawObject(obj: RoomObject, svgW: number, svgH: number): string {
  const sx = obj.x * svgW;
  const sy = (1 - obj.y - obj.h) * svgH;
  const sw = obj.w * svgW;
  const sh = obj.h * svgH;
  const art = ART[obj.id] ?? FALLBACK;
  if (art === '') return '';
  return `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)}) scale(${(sw / 100).toFixed(3)} ${(sh / 100).toFixed(3)})">
    <g transform="${objectTransform(obj)}">${art}</g>${tellArt(obj)}
  </g>`;
}
