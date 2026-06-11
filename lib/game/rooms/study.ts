import type { RoomConfig } from '../types';

// Room 1, the teaching room: 5 pairs, 1 trap, no decoys, generous timer (PLAN.md 2.4).
// Placements are placeholders until the Phase 3 art pass fixes real positions.
export const study: RoomConfig = {
  id: 'study',
  name: 'The Study',
  timerMs: 150_000,
  revealMs: 2_000,
  objects: [
    // Wall 0 - the door wall
    { id: 'oil-painting', name: 'the oil painting', wall: 0, x: 0.66, y: 0.50, w: 0.22, h: 0.30, role: { kind: 'pair', sigil: 'moth' } },
    { id: 'umbrella-stand', name: 'the umbrella stand', wall: 0, x: 0.72, y: 0.08, w: 0.10, h: 0.25, role: { kind: 'pair', sigil: 'raven' } },

    // Wall 1 - the bookshelves
    { id: 'bookshelf-row', name: 'the crooked book row', wall: 1, x: 0.15, y: 0.55, w: 0.25, h: 0.18, role: { kind: 'pair', sigil: 'raven' } },
    { id: 'globe', name: 'the globe', wall: 1, x: 0.55, y: 0.25, w: 0.15, h: 0.22, role: { kind: 'pair', sigil: 'eye' } },
    { id: 'skull-bookend', name: 'the skull bookend', wall: 1, x: 0.73, y: 0.58, w: 0.10, h: 0.12, role: { kind: 'pair', sigil: 'serpent' } },

    // Wall 2 - the fireplace
    { id: 'candlestick', name: 'the candlestick', wall: 2, x: 0.18, y: 0.45, w: 0.08, h: 0.22, role: { kind: 'pair', sigil: 'serpent' } },
    { id: 'fireplace-poker', name: 'the fireplace poker', wall: 2, x: 0.24, y: 0.12, w: 0.07, h: 0.35, role: { kind: 'pair', sigil: 'key' } },
    // The cheap first lesson: one trap, tell visible in good light.
    { id: 'locked-chest', name: 'the locked chest', wall: 2, x: 0.68, y: 0.08, w: 0.20, h: 0.22, role: { kind: 'trap', tell: 'claw-marks' } },

    // Wall 3 - the desk
    // The clock lives here (not the door wall) so the souls plaque has the door wall's
    // left side to itself in every room.
    { id: 'grandfather-clock', name: 'the grandfather clock', wall: 3, x: 0.14, y: 0.10, w: 0.14, h: 0.65, role: { kind: 'pair', sigil: 'key' } },
    { id: 'desk-inkwell', name: 'the inkwell', wall: 3, x: 0.40, y: 0.32, w: 0.07, h: 0.10, role: { kind: 'pair', sigil: 'eye' } },
    { id: 'armchair-cushion', name: 'the armchair cushion', wall: 3, x: 0.70, y: 0.15, w: 0.18, h: 0.18, role: { kind: 'pair', sigil: 'moth' } },
  ],
};
