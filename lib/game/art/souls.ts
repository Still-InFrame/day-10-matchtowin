import type { SoulRow } from '../runs';

// The etched-names plaque that haunts each game room's door wall. Rendered as its own
// small texture (not baked into the wall) because it is the one piece of wall art that
// changes between runs.

const CAUSE: Record<string, string> = {
  lockdown: 'ran out of time',
  claimed: 'taken by the manor',
  surrendered: 'surrendered',
};

// Four names per wall keeps the plaque compact enough to fit every room's free space;
// the landing-screen counter carries the full body count.
export const SOULS_PER_WALL = 4;

export function soulsTextureUrl(souls: SoulRow[]): string {
  const rows = souls
    .slice(0, SOULS_PER_WALL)
    .map(
      (s, i) =>
        `<text x="36" y="${150 + i * 46}" font-family="Georgia, serif" font-size="26" fill="#8a8276" opacity="0.85" letter-spacing="2">${s.initials}</text>
         <text x="130" y="${150 + i * 46}" font-family="Georgia, serif" font-size="19" font-style="italic" fill="#6b6358" opacity="0.8">— ${CAUSE[s.outcome] ?? 'lost'}</text>`,
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="${Math.max(200, 170 + Math.min(souls.length, SOULS_PER_WALL) * 46)}">
  <text x="36" y="60" font-family="Georgia, serif" font-size="22" fill="#7a7266" letter-spacing="3">THIS ROOM KEPT:</text>
  <line x1="36" y1="78" x2="320" y2="78" stroke="#5a5248" stroke-width="2" opacity="0.7"/>
  ${rows}
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
