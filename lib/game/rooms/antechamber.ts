import type { RoomConfig } from '../types';

// The safe room: lobby, tutorial, and implicit mode select (PLAN.md 2.2).
// No timer, no traps. Rules live on the walls; the lever starts the run.
// Wall 0 is where the player spawns facing; walls go clockwise.
export const antechamber: RoomConfig = {
  id: 'antechamber',
  name: 'The Antechamber',
  timerMs: null,
  revealMs: 0,
  objects: [
    // The nudge: a small sign by the spawn point telling you to turn and read the walls.
    { id: 'welcome-sign', name: 'a small sign', wall: 0, x: 0.42, y: 0.30, w: 0.16, h: 0.18, role: { kind: 'note' } },
    { id: 'rules-matching', name: 'a framed set of rules', wall: 1, x: 0.30, y: 0.40, w: 0.40, h: 0.35, role: { kind: 'note' } },
    { id: 'rules-traps', name: 'a warning placard', wall: 2, x: 0.10, y: 0.40, w: 0.32, h: 0.35, role: { kind: 'note' } },
    { id: 'rules-time', name: 'an etched countdown warning', wall: 3, x: 0.30, y: 0.40, w: 0.40, h: 0.35, role: { kind: 'note' } },
    // "Only the first to enter may pull the lever."
    { id: 'start-lever', name: 'the lever', wall: 2, x: 0.58, y: 0.35, w: 0.12, h: 0.30, role: { kind: 'lever' } },
  ],
};
