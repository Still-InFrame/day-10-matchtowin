import type { RoomConfig } from '../types';

// Room 2: 6 pairs, 2 decoys, 2 traps (PLAN.md 2.4). Decoys reveal a cracked sigil with
// no twin — they exist to punish brute-force clicking and reward memory.
export const parlor: RoomConfig = {
  id: 'parlor',
  name: 'The Seance Parlor',
  timerMs: 180_000,
  revealMs: 2_000,
  objects: [
    // Wall 0 - the seance table
    { id: 'crystal-ball', name: 'the crystal ball', wall: 0, x: 0.42, y: 0.30, w: 0.12, h: 0.14, role: { kind: 'pair', sigil: 'moon' } },
    { id: 'tarot-deck', name: 'the tarot deck', wall: 0, x: 0.60, y: 0.28, w: 0.09, h: 0.08, role: { kind: 'pair', sigil: 'hand' } },
    { id: 'seance-chair', name: 'the overturned chair', wall: 0, x: 0.10, y: 0.08, w: 0.16, h: 0.30, role: { kind: 'pair', sigil: 'spider' } },
    { id: 'empty-frame', name: 'the empty picture frame', wall: 0, x: 0.70, y: 0.55, w: 0.15, h: 0.22, role: { kind: 'decoy' } },

    // Wall 1 - the spirit cabinet
    { id: 'spirit-cabinet', name: 'the spirit cabinet', wall: 1, x: 0.13, y: 0.10, w: 0.22, h: 0.60, role: { kind: 'pair', sigil: 'bell' } },
    { id: 'gramophone', name: 'the gramophone', wall: 1, x: 0.45, y: 0.25, w: 0.16, h: 0.22, role: { kind: 'pair', sigil: 'hourglass' } },
    { id: 'teacup', name: 'the cracked teacup', wall: 1, x: 0.70, y: 0.40, w: 0.07, h: 0.08, role: { kind: 'pair', sigil: 'candle' } },
    { id: 'music-box', name: 'the music box', wall: 1, x: 0.74, y: 0.18, w: 0.10, h: 0.10, role: { kind: 'trap', tell: 'twitch' } },

    // Wall 2 - the ouija wall
    { id: 'ouija-board', name: 'the ouija board', wall: 2, x: 0.38, y: 0.45, w: 0.22, h: 0.18, role: { kind: 'pair', sigil: 'hand' } },
    { id: 'candelabra', name: 'the candelabra', wall: 2, x: 0.12, y: 0.35, w: 0.12, h: 0.28, role: { kind: 'pair', sigil: 'candle' } },
    { id: 'velvet-curtain', name: 'the velvet curtain', wall: 2, x: 0.70, y: 0.10, w: 0.18, h: 0.70, role: { kind: 'pair', sigil: 'spider' } },
    { id: 'wilted-bouquet', name: 'the wilted bouquet', wall: 2, x: 0.13, y: 0.08, w: 0.09, h: 0.18, role: { kind: 'decoy' } },

    // Wall 3 - the portrait wall
    { id: 'framed-portrait', name: 'the staring portrait', wall: 3, x: 0.30, y: 0.50, w: 0.18, h: 0.30, role: { kind: 'pair', sigil: 'moon' } },
    { id: 'wall-clock', name: 'the stopped wall clock', wall: 3, x: 0.58, y: 0.60, w: 0.12, h: 0.16, role: { kind: 'pair', sigil: 'hourglass' } },
    { id: 'incense-burner', name: 'the incense burner', wall: 3, x: 0.15, y: 0.20, w: 0.08, h: 0.12, role: { kind: 'pair', sigil: 'bell' } },
    { id: 'dusty-mirror', name: 'the dusty mirror', wall: 3, x: 0.72, y: 0.30, w: 0.16, h: 0.40, role: { kind: 'trap', tell: 'red-shimmer' } },
  ],
};
