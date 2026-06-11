import { antechamber } from './antechamber';
import { study } from './study';
import { parlor } from './parlor';
import { crypt } from './crypt';
import { validateRoomConfig, type RoomConfig } from '../types';

export { antechamber, study, parlor, crypt };

// Run order. The antechamber is index -1 conceptually: it is not a game room and never
// counts toward room_reached or splits.
export const GAME_ROOMS: RoomConfig[] = [study, parlor, crypt];

export const ALL_ROOMS: RoomConfig[] = [antechamber, ...GAME_ROOMS];

// Fail fast in dev: an unwinnable room (odd sigil counts, bad placement) should crash the
// first render of a playtest, not surface twenty minutes into one.
if (process.env.NODE_ENV !== 'production') {
  const errors = ALL_ROOMS.flatMap(validateRoomConfig);
  if (errors.length > 0) {
    throw new Error(`Room config validation failed:\n${errors.join('\n')}`);
  }
}
