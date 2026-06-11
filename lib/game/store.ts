import { create } from 'zustand';
import { GAME_ROOMS, antechamber } from './rooms';
import type { RoomConfig, SigilId } from './types';

// Pure game logic: no three.js, no DOM. The zustand store is readable from both React
// renderers (DOM HUD and r3f canvas), which is why it exists instead of context.

export type GamePhase =
  | 'landing'
  | 'antechamber'
  | 'countdown'
  | 'playing'
  | 'transition'
  | 'escaped'
  | 'lockdown'
  | 'claimed'
  | 'surrendered';

export const WRONG_PAIR_PENALTY_MS = 10_000;
export const COUNTDOWN_MS = 5_000;
export const TRANSITION_MS = 1_800;
export const STARTING_HEARTS = 3;
export const SURRENDER_HOLD_MS = 2_000;

export interface Reveal {
  objectId: string;
  sigil: SigilId | 'decoy';
  until: number; // game-clock ms; pruned by tick
}

export type GameEvent = { kind: 'match' | 'mismatch' | 'trap' | 'decoy' | 'lock'; at: number };

interface GameStore {
  phase: GamePhase;
  runId: string | null;
  roomIndex: number;
  wallFacing: 0 | 1 | 2 | 3;
  timeLeftMs: number;
  countdownMs: number;
  transitionMs: number;
  hearts: number;
  mistakes: number;
  resolved: SigilId[];
  // The pending pick persists logically even after its reveal fades — remembering your
  // own first pick under time pressure IS the memory game.
  pendingPick: { objectId: string; sigil: SigilId } | null;
  reveals: Reveal[];
  sprungTraps: string[];
  splits: number[];
  clockMs: number;
  lastEvent: GameEvent | null;
  muted: boolean;

  toggleMute: () => void;
  enterManor: () => void;
  pullLever: () => void;
  turn: (dir: -1 | 1) => void;
  clickObject: (objectId: string) => void;
  surrender: () => void;
  tick: (deltaMs: number) => void;
  reset: () => void;
}

export function currentRoomConfig(s: {
  phase: GamePhase;
  roomIndex: number;
}): RoomConfig | null {
  if (s.phase === 'antechamber' || s.phase === 'countdown') return antechamber;
  if (s.phase === 'playing' || s.phase === 'transition') return GAME_ROOMS[s.roomIndex];
  return null;
}

export function pairCount(room: RoomConfig): number {
  return room.objects.filter((o) => o.role.kind === 'pair').length / 2;
}

export function formatMs(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

const initialRunState = {
  roomIndex: 0,
  wallFacing: 0 as const,
  timeLeftMs: 0,
  countdownMs: 0,
  transitionMs: 0,
  hearts: STARTING_HEARTS,
  mistakes: 0,
  resolved: [] as SigilId[],
  pendingPick: null,
  reveals: [] as Reveal[],
  sprungTraps: [] as string[],
  splits: [] as number[],
  lastEvent: null,
};

export const useGameStore = create<GameStore>()((set, get) => {
  // Elapsed time in the room currently being played; valid only while playing.
  const elapsedThisRoom = () => {
    const s = get();
    const room = GAME_ROOMS[s.roomIndex];
    return room.timerMs! - s.timeLeftMs;
  };

  const endRun = (phase: 'lockdown' | 'claimed' | 'surrendered') => {
    const s = get();
    set({ phase, splits: [...s.splits, elapsedThisRoom()] });
  };

  const completeRoom = () => {
    const s = get();
    const splits = [...s.splits, elapsedThisRoom()];
    if (s.roomIndex === GAME_ROOMS.length - 1) {
      set({ phase: 'escaped', splits });
    } else {
      set({ phase: 'transition', transitionMs: TRANSITION_MS, splits });
    }
  };

  return {
    phase: 'landing',
    runId: null,
    clockMs: 0,
    muted: false,
    ...initialRunState,

    toggleMute: () => set({ muted: !get().muted }),

    enterManor: () => {
      // The run id exists from the very first moment so the future invite link has
      // something to point at (PLAN.md 2.2).
      set({ phase: 'antechamber', runId: crypto.randomUUID().slice(0, 8) });
    },

    pullLever: () => {
      if (get().phase !== 'antechamber') return;
      set({ phase: 'countdown', countdownMs: COUNTDOWN_MS });
    },

    turn: (dir) => {
      const s = get();
      if (s.phase !== 'antechamber' && s.phase !== 'playing') return;
      set({ wallFacing: ((s.wallFacing + dir + 4) % 4) as 0 | 1 | 2 | 3 });
    },

    clickObject: (objectId) => {
      const s = get();
      const room = currentRoomConfig(s);
      if (!room) return;
      const obj = room.objects.find((o) => o.id === objectId);
      if (!obj) return;

      if (s.phase === 'antechamber') {
        if (obj.role.kind === 'lever') get().pullLever();
        return; // notes are safe, everything else inert in the safe room
      }
      if (s.phase !== 'playing') return;

      switch (obj.role.kind) {
        case 'trap': {
          // A trap springs once: its damage is done, double-clicks must not double-kill.
          if (s.sprungTraps.includes(objectId)) return;
          const hearts = s.hearts - 1;
          set({
            sprungTraps: [...s.sprungTraps, objectId],
            hearts,
            lastEvent: { kind: 'trap', at: s.clockMs },
          });
          if (hearts <= 0) endRun('claimed');
          return;
        }

        case 'decoy': {
          const reveal: Reveal = { objectId, sigil: 'decoy', until: s.clockMs + room.revealMs };
          if (s.pendingPick) {
            // A decoy can never complete a pair, so pairing into one is a mismatch.
            const timeLeftMs = s.timeLeftMs - WRONG_PAIR_PENALTY_MS;
            set({
              reveals: [...s.reveals, reveal],
              pendingPick: null,
              mistakes: s.mistakes + 1,
              timeLeftMs,
              lastEvent: { kind: 'mismatch', at: s.clockMs },
            });
            if (timeLeftMs <= 0) endRun('lockdown');
          } else {
            set({ reveals: [...s.reveals, reveal], lastEvent: { kind: 'decoy', at: s.clockMs } });
          }
          return;
        }

        case 'pair': {
          const sigil = obj.role.sigil;
          if (s.resolved.includes(sigil)) return;
          if (s.pendingPick?.objectId === objectId) return;
          const reveal: Reveal = { objectId, sigil, until: s.clockMs + room.revealMs };

          if (!s.pendingPick) {
            set({ pendingPick: { objectId, sigil }, reveals: [...s.reveals, reveal] });
            return;
          }
          if (s.pendingPick.sigil === sigil) {
            const resolved = [...s.resolved, sigil];
            set({
              resolved,
              pendingPick: null,
              reveals: [...s.reveals, reveal],
              lastEvent: { kind: 'lock', at: s.clockMs },
            });
            if (resolved.length === pairCount(room)) completeRoom();
          } else {
            const timeLeftMs = s.timeLeftMs - WRONG_PAIR_PENALTY_MS;
            set({
              pendingPick: null,
              mistakes: s.mistakes + 1,
              reveals: [...s.reveals, reveal],
              timeLeftMs,
              lastEvent: { kind: 'mismatch', at: s.clockMs },
            });
            if (timeLeftMs <= 0) endRun('lockdown');
          }
          return;
        }

        default:
          return;
      }
    },

    surrender: () => {
      const s = get();
      if (s.phase !== 'playing') return;
      endRun('surrendered');
    },

    tick: (deltaMs) => {
      // Clamp so a backgrounded tab doesn't dump one giant delta into the timer.
      const d = Math.min(deltaMs, 100);
      const s = get();
      const clockMs = s.clockMs + d;
      const reveals = s.reveals.filter((r) => r.until > clockMs);

      if (s.phase === 'countdown') {
        const countdownMs = s.countdownMs - d;
        if (countdownMs <= 0) {
          // Every room starts facing its exit door, antechamber orientation discarded.
          set({ clockMs, reveals, phase: 'playing', roomIndex: 0, timeLeftMs: GAME_ROOMS[0].timerMs!, wallFacing: 0 });
        } else {
          set({ clockMs, reveals, countdownMs });
        }
        return;
      }

      if (s.phase === 'transition') {
        const transitionMs = s.transitionMs - d;
        if (transitionMs <= 0) {
          const roomIndex = s.roomIndex + 1;
          set({
            clockMs,
            phase: 'playing',
            roomIndex,
            timeLeftMs: GAME_ROOMS[roomIndex].timerMs!,
            wallFacing: 0,
            resolved: [],
            pendingPick: null,
            reveals: [],
            sprungTraps: [],
          });
        } else {
          set({ clockMs, reveals, transitionMs });
        }
        return;
      }

      if (s.phase === 'playing') {
        const timeLeftMs = s.timeLeftMs - d;
        if (timeLeftMs <= 0) {
          set({ clockMs, reveals, timeLeftMs: 0, phase: 'lockdown', splits: [...s.splits, GAME_ROOMS[s.roomIndex].timerMs!] });
        } else {
          set({ clockMs, reveals, timeLeftMs });
        }
        return;
      }

      set({ clockMs, reveals });
    },

    reset: () => set({ phase: 'landing', runId: null, ...initialRunState }),
  };
});

// Total time the run consumed across rooms; for a live run includes the current room.
export function totalRunMs(s: { splits: number[]; phase: GamePhase; roomIndex: number; timeLeftMs: number }): number {
  const banked = s.splits.reduce((a, b) => a + b, 0);
  if (s.phase === 'playing') {
    return banked + (GAME_ROOMS[s.roomIndex].timerMs! - s.timeLeftMs);
  }
  return banked;
}
