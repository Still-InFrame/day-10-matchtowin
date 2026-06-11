'use client';

import { useEffect, useRef, useState } from 'react';
import {
  useGameStore,
  currentRoomConfig,
  pairCount,
  formatMs,
  SURRENDER_HOLD_MS,
} from '@/lib/game/store';

const WALL_NAMES = ['NORTH', 'EAST', 'SOUTH', 'WEST'];

function SurrenderButton() {
  const surrender = useGameStore((s) => s.surrender);
  const [progress, setProgress] = useState(0);
  const holdStart = useRef<number | null>(null);
  const raf = useRef(0);

  const stop = () => {
    holdStart.current = null;
    cancelAnimationFrame(raf.current);
    setProgress(0);
  };

  const loop = () => {
    if (holdStart.current === null) return;
    const held = performance.now() - holdStart.current;
    setProgress(Math.min(1, held / SURRENDER_HOLD_MS));
    if (held >= SURRENDER_HOLD_MS) {
      stop();
      surrender();
      return;
    }
    raf.current = requestAnimationFrame(loop);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <button
      onPointerDown={() => {
        holdStart.current = performance.now();
        raf.current = requestAnimationFrame(loop);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      style={{
        ...chipStyle,
        position: 'relative',
        overflow: 'hidden',
        minWidth: 110,
      }}
      aria-label="hold to surrender"
    >
      {/* the fill communicates "keep holding" without a tutorial */}
      <span
        style={{
          position: 'absolute',
          inset: 0,
          width: `${progress * 100}%`,
          background: 'rgba(120, 20, 20, 0.55)',
          transition: progress === 0 ? 'width 0.2s' : 'none',
        }}
      />
      <span style={{ position: 'relative' }}>{progress > 0 ? 'hold...' : 'Surrender'}</span>
    </button>
  );
}

const HUD_KEYFRAMES = `
@keyframes hudPulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.5; } }
@keyframes hudTrapFlash { 0% { opacity: 0.75; } 100% { opacity: 0; } }
`;

export default function Hud() {
  const phase = useGameStore((s) => s.phase);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const timeLeftMs = useGameStore((s) => s.timeLeftMs);
  const hearts = useGameStore((s) => s.hearts);
  const resolved = useGameStore((s) => s.resolved);
  const wallFacing = useGameStore((s) => s.wallFacing);
  const turn = useGameStore((s) => s.turn);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const lastEvent = useGameStore((s) => s.lastEvent);

  const inRoom = phase === 'antechamber' || phase === 'playing';
  if (!inRoom) return null;

  const room = currentRoomConfig({ phase, roomIndex });
  const playing = phase === 'playing';
  const locksLeft = playing && room ? pairCount(room) - resolved.length : 0;
  const lowTime = playing && timeLeftMs < 30_000;

  return (
    <>
      <style>{HUD_KEYFRAMES}</style>

      {/* heartbeat-paced red vignette when the clock runs low */}
      {lowTime && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(150,20,10,0.55) 100%)',
            animation: 'hudPulse 0.86s ease-in-out infinite',
          }}
        />
      )}

      {/* one-shot red wash when a trap bites; keyed so each bite re-fires it */}
      {lastEvent?.kind === 'trap' && (
        <div
          key={lastEvent.at}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: 'radial-gradient(ellipse at center, rgba(170,20,10,0.5), rgba(60,0,0,0.8))',
            animation: 'hudTrapFlash 0.65s ease-out both',
          }}
        />
      )}
      {/* top bar: run vitals */}
      {playing && (
        <div style={topBarStyle}>
          <span
            style={{
              ...chipStyle,
              color: lowTime ? '#ff5544' : '#c8b090',
              borderColor: lowTime ? '#7a2018' : '#4a3526',
              fontVariantNumeric: 'tabular-nums',
              fontSize: 22,
            }}
          >
            {formatMs(timeLeftMs)}
          </span>
          <span style={chipStyle}>
            {'♥'.repeat(hearts)}
            <span style={{ opacity: 0.25 }}>{'♥'.repeat(Math.max(0, 3 - hearts))}</span>
          </span>
          <span style={chipStyle}>
            {locksLeft} lock{locksLeft === 1 ? '' : 's'} remain
          </span>
          <span style={{ ...chipStyle, opacity: 0.8 }}>{room?.name}</span>
          <SurrenderButton />
        </div>
      )}

      {/* bottom bar: navigation */}
      <div style={bottomBarStyle}>
        <button onClick={() => turn(-1)} style={btnStyle} aria-label="turn left">
          ◀
        </button>
        <span style={{ minWidth: 90, textAlign: 'center', letterSpacing: 2, color: '#a89070' }}>
          {WALL_NAMES[wallFacing]}
        </span>
        <button onClick={() => turn(1)} style={btnStyle} aria-label="turn right">
          ▶
        </button>
      </div>

      <button
        onClick={() =>
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen?.().catch(() => {})
        }
        style={{ ...btnStyle, position: 'absolute', top: 16, right: 16 }}
        aria-label="toggle fullscreen"
      >
        ⛶
      </button>
      <button
        onClick={toggleMute}
        style={{ ...btnStyle, position: 'absolute', top: 16, right: 72, opacity: muted ? 0.5 : 1 }}
        aria-label={muted ? 'unmute' : 'mute'}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </>
  );
}

const topBarStyle: React.CSSProperties = {
  position: 'absolute',
  top: 16,
  left: 0,
  right: 64,
  display: 'flex',
  justifyContent: 'center',
  gap: 12,
  alignItems: 'center',
  fontFamily: 'Georgia, serif',
  userSelect: 'none',
  pointerEvents: 'none',
};

const bottomBarStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 24,
  left: 0,
  right: 0,
  display: 'flex',
  justifyContent: 'center',
  gap: 16,
  alignItems: 'center',
  fontFamily: 'Georgia, serif',
  userSelect: 'none',
};

const chipStyle: React.CSSProperties = {
  background: 'rgba(20, 13, 9, 0.75)',
  border: '1px solid #4a3526',
  color: '#c8b090',
  padding: '6px 14px',
  borderRadius: 4,
  fontFamily: 'Georgia, serif',
  pointerEvents: 'auto',
  cursor: 'default',
  fontSize: 15,
};

const btnStyle: React.CSSProperties = {
  background: 'rgba(30,20,14,0.7)',
  border: '1px solid #4a3526',
  color: '#c8b090',
  fontSize: 20,
  padding: '8px 16px',
  cursor: 'pointer',
  borderRadius: 4,
};
