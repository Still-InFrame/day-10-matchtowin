import type { RoomConfig } from '../types';

// Room 3: 7 pairs, 3 traps, fast-fading sigils (PLAN.md 2.4). Below 0:30 the candles die
// wall by wall, hiding sigils AND trap tells — the run's designed climax.
export const crypt: RoomConfig = {
  id: 'crypt',
  name: 'The Crypt',
  timerMs: 210_000,
  revealMs: 1_200,
  objects: [
    // Wall 0 - the sarcophagus
    { id: 'stone-sarcophagus', name: 'the sarcophagus', wall: 0, x: 0.25, y: 0.08, w: 0.45, h: 0.30, role: { kind: 'pair', sigil: 'crown' } },
    { id: 'offering-bowl', name: 'the offering bowl', wall: 0, x: 0.14, y: 0.12, w: 0.10, h: 0.10, role: { kind: 'pair', sigil: 'moon' } },
    { id: 'stone-angel', name: 'the weeping angel', wall: 0, x: 0.70, y: 0.25, w: 0.15, h: 0.45, role: { kind: 'pair', sigil: 'eye' } },
    { id: 'ossuary-box', name: 'the ossuary box', wall: 0, x: 0.13, y: 0.50, w: 0.13, h: 0.14, role: { kind: 'trap', tell: 'claw-marks' } },

    // Wall 1 - the niches
    { id: 'skull-niche', name: 'the skull niche', wall: 1, x: 0.15, y: 0.55, w: 0.14, h: 0.16, role: { kind: 'pair', sigil: 'serpent' } },
    { id: 'urn', name: 'the cracked urn', wall: 1, x: 0.40, y: 0.30, w: 0.10, h: 0.16, role: { kind: 'pair', sigil: 'hourglass' } },
    { id: 'burial-shroud', name: 'the burial shroud', wall: 1, x: 0.60, y: 0.15, w: 0.18, h: 0.40, role: { kind: 'pair', sigil: 'raven' } },
    { id: 'rusted-lantern', name: 'the rusted lantern', wall: 1, x: 0.76, y: 0.55, w: 0.09, h: 0.14, role: { kind: 'pair', sigil: 'spider' } },

    // Wall 2 - the gate
    { id: 'chained-gate', name: 'the chained gate', wall: 2, x: 0.30, y: 0.10, w: 0.35, h: 0.65, role: { kind: 'pair', sigil: 'moon' } },
    { id: 'gargoyle', name: 'the gargoyle', wall: 2, x: 0.12, y: 0.45, w: 0.14, h: 0.22, role: { kind: 'pair', sigil: 'serpent' } },
    { id: 'iron-candle-stand', name: 'the iron candle stand', wall: 2, x: 0.75, y: 0.10, w: 0.10, h: 0.45, role: { kind: 'pair', sigil: 'crown' } },
    { id: 'hanging-chains', name: 'the hanging chains', wall: 2, x: 0.79, y: 0.40, w: 0.08, h: 0.50, role: { kind: 'trap', tell: 'twitch' } },

    // Wall 3 - the bone wall
    { id: 'bone-pile', name: 'the bone pile', wall: 3, x: 0.10, y: 0.06, w: 0.22, h: 0.18, role: { kind: 'pair', sigil: 'raven' } },
    { id: 'carved-pillar', name: 'the carved pillar', wall: 3, x: 0.42, y: 0.10, w: 0.12, h: 0.70, role: { kind: 'pair', sigil: 'eye' } },
    { id: 'crypt-plaque', name: 'the memorial plaque', wall: 3, x: 0.55, y: 0.50, w: 0.16, h: 0.14, role: { kind: 'pair', sigil: 'hourglass' } },
    { id: 'coffin-lid', name: 'the leaning coffin lid', wall: 3, x: 0.72, y: 0.08, w: 0.14, h: 0.60, role: { kind: 'pair', sigil: 'spider' } },
    { id: 'black-coffin', name: 'the black coffin', wall: 3, x: 0.12, y: 0.30, w: 0.08, h: 0.45, role: { kind: 'trap', tell: 'red-shimmer' } },
  ],
};
