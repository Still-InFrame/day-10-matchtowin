'use client';

import { useEffect } from 'react';
import GameScene from './GameScene';
import Hud from './Hud';
import Screens from './Screens';
import { useGameStore } from '@/lib/game/store';
import { audio } from '@/lib/game/audio';

export default function Game() {
  const runId = useGameStore((s) => s.runId);
  const turn = useGameStore((s) => s.turn);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') turn(-1);
      if (e.key === 'ArrowRight' || e.key === 'd') turn(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn]);

  // Audio reacts to store changes from outside React: one subscriber maps game events,
  // phase changes, and the low-time threshold onto the synthesized soundscape.
  useEffect(() => {
    return useGameStore.subscribe((s, prev) => {
      if (s.muted !== prev.muted) audio.setMuted(s.muted);

      if (s.lastEvent && s.lastEvent !== prev.lastEvent) {
        const sound = { lock: 'clunk', mismatch: 'buzz', trap: 'trap', decoy: 'crack', match: 'clunk' } as const;
        audio.play(sound[s.lastEvent.kind]);
      }
      if (s.reveals.length > prev.reveals.length) audio.play('shimmer');

      if (s.phase !== prev.phase) {
        if (s.phase === 'playing') audio.play('creak');
        if (s.phase === 'transition') audio.play('creak');
        if (s.phase === 'lockdown') audio.play('slam');
        if (s.phase === 'claimed') audio.play('slam');
        if (s.phase === 'escaped') audio.play('chord');
        if (s.phase === 'surrendered') audio.play('wind');
      }

      // one tick per remaining second of the countdown
      if (s.phase === 'countdown' && Math.ceil(s.countdownMs / 1000) !== Math.ceil(prev.countdownMs / 1000)) {
        audio.play('tick');
      }

      const dread =
        s.phase === 'countdown' || (s.phase === 'playing' && s.timeLeftMs < 30_000);
      const prevDread =
        prev.phase === 'countdown' || (prev.phase === 'playing' && prev.timeLeftMs < 30_000);
      if (dread && !prevDread) audio.startHeartbeat();
      if (!dread && prevDread) audio.stopHeartbeat();
    });
  }, []);

  // The run id lives in the URL from day one so the Phase 7 invite link has something to
  // point at; until then it is inert.
  useEffect(() => {
    if (runId) history.replaceState(null, '', `?r=${runId}`);
    else history.replaceState(null, '', location.pathname);
  }, [runId]);

  // Dev-only handles for driving the engine from the console / automated playtests.
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const w = window as unknown as Record<string, unknown>;
      w.__game = useGameStore;
      import('@/lib/game/rooms').then((m) => {
        w.__rooms = m.ALL_ROOMS;
      });
    }
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000' }}>
      <GameScene />
      <Hud />
      <Screens />
    </div>
  );
}
