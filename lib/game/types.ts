// Room configs are pure data so the renderer stays swappable: today the data places
// hotspot meshes in front of flat textured walls; a future full-3D version feeds the
// same data to real models (PLAN.md 3.3). Game logic never imports anything from three.

export type WallIndex = 0 | 1 | 2 | 3; // camera yaw = wallIndex * 90deg

export type SigilId =
  | 'serpent'
  | 'moth'
  | 'eye'
  | 'key'
  | 'raven'
  | 'hourglass'
  | 'bell'
  | 'hand'
  | 'moon'
  | 'candle'
  | 'spider'
  | 'crown';

export type TrapTell = 'claw-marks' | 'red-shimmer' | 'twitch';

export type ObjectRole =
  | { kind: 'pair'; sigil: SigilId }
  | { kind: 'decoy' } // reveals a cracked sigil that has no twin
  | { kind: 'trap'; tell: TrapTell }
  | { kind: 'lever' } // antechamber start lever (admin-only once co-op exists)
  | { kind: 'note' }; // antechamber signage; safe to click, purely informational

export interface RoomObject {
  id: string;
  // Diegetic label; later doubles as the co-op chat callout ("serpent on the skull").
  name: string;
  wall: WallIndex;
  // Wall-local placement, 0..1 from bottom-left of the wall the player faces.
  x: number;
  y: number;
  w: number;
  h: number;
  role: ObjectRole;
}

export interface RoomConfig {
  id: 'antechamber' | 'study' | 'parlor' | 'crypt';
  name: string;
  timerMs: number | null; // null = untimed (antechamber only)
  revealMs: number; // how long a clicked sigil stays visible
  objects: RoomObject[];
}

export type RunOutcome = 'escaped' | 'lockdown' | 'claimed' | 'surrendered';

// Authoring guard: a sigil appearing once (or three times) makes a room unwinnable, and
// that bug would only surface deep into a playtest. Run over every config in dev.
export function validateRoomConfig(room: RoomConfig): string[] {
  const errors: string[] = [];

  const sigilCounts = new Map<SigilId, number>();
  for (const obj of room.objects) {
    if (obj.role.kind === 'pair') {
      sigilCounts.set(obj.role.sigil, (sigilCounts.get(obj.role.sigil) ?? 0) + 1);
    }
  }
  for (const [sigil, count] of sigilCounts) {
    if (count !== 2) {
      errors.push(`${room.id}: sigil "${sigil}" appears ${count} time(s), needs exactly 2`);
    }
  }

  const ids = new Set<string>();
  for (const obj of room.objects) {
    if (ids.has(obj.id)) errors.push(`${room.id}: duplicate object id "${obj.id}"`);
    ids.add(obj.id);
    if (obj.x < 0 || obj.x + obj.w > 1 || obj.y < 0 || obj.y + obj.h > 1) {
      errors.push(`${room.id}: object "${obj.id}" placement leaves the wall`);
    }
  }

  const hasLever = room.objects.some((o) => o.role.kind === 'lever');
  if (room.id === 'antechamber' && !hasLever) {
    errors.push('antechamber: missing the start lever');
  }
  if (room.id !== 'antechamber' && room.timerMs === null) {
    errors.push(`${room.id}: game rooms must have a timer`);
  }

  return errors;
}
