'use client';

import { useCallback, useEffect, useState } from 'react';
import { useGameStore, formatMs, totalRunMs } from '@/lib/game/store';
import { audio } from '@/lib/game/audio';
import {
  submitRun,
  fetchLeaderboard,
  fetchTrappedCount,
  type LeaderboardRow,
} from '@/lib/game/runs';

// Full-screen DOM overlays for every non-room phase, plus the arcade initials flow.

const KEYFRAMES = `
@keyframes manorSlamIn { 0% { transform: scale(2.1); opacity: 0; } 55% { transform: scale(0.97); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
@keyframes manorFadeUp { 0% { transform: translateY(18px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
@keyframes manorCount { 0% { transform: scale(1.6); opacity: 0.2; } 30% { transform: scale(1); opacity: 1; } 100% { transform: scale(0.92); opacity: 0.75; } }
@keyframes manorRedWash { 0% { opacity: 0.85; } 100% { opacity: 0; } }
`;

function Shroud({
  children,
  opacity = 0.92,
  onClick,
}: {
  children: React.ReactNode;
  opacity?: number;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        position: 'absolute',
        inset: 0,
        background: `rgba(0,0,0,${opacity})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: onClick ? 'pointer' : 'default',
        color: '#c8b090',
        fontFamily: 'Georgia, serif',
        textAlign: 'center',
        padding: 24,
        overflowY: 'auto',
      }}
    >
      {children}
    </div>
  );
}

const END_COPY: Record<string, { title: string; sub: string }> = {
  escaped: { title: 'YOU ESCAPED THE MANOR', sub: 'The front door closes politely behind you.' },
  lockdown: { title: 'THE MANOR KEEPS YOU', sub: 'The clock died. So did your way out.' },
  claimed: { title: 'THE MANOR TAKES YOU', sub: 'You touched the wrong thing one too many times.' },
  surrendered: { title: 'THE MANOR ACCEPTS YOUR SURRENDER', sub: 'No one simply leaves.' },
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function InitialsEntry({
  prompt,
  onDone,
}: {
  prompt: string;
  onDone: (initials: string | null) => void;
}) {
  const [letters, setLetters] = useState(['A', 'A', 'A']);
  const [idx, setIdx] = useState(0);

  const cycle = useCallback((slot: number, dir: 1 | -1) => {
    setLetters((ls) => {
      const next = [...ls];
      const cur = LETTERS.indexOf(next[slot]);
      next[slot] = LETTERS[(cur + dir + 26) % 26];
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[a-zA-Z]$/.test(e.key)) {
        setLetters((ls) => {
          const next = [...ls];
          next[idx] = e.key.toUpperCase();
          return next;
        });
        setIdx((i) => Math.min(2, i + 1));
      } else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
        setIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        setIdx((i) => Math.min(2, i + 1));
      } else if (e.key === 'ArrowUp') {
        cycle(idx, 1);
      } else if (e.key === 'ArrowDown') {
        cycle(idx, -1);
      } else if (e.key === 'Enter') {
        onDone(letters.join(''));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [idx, letters, cycle, onDone]);

  return (
    <div style={{ marginTop: 30, animation: 'manorFadeUp 0.8s ease-out both' }}>
      <p style={{ letterSpacing: 3, opacity: 0.8, fontSize: 15 }}>{prompt}</p>
      <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 14 }}>
        {letters.map((l, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <button style={tinyBtn} onClick={() => { setIdx(i); cycle(i, 1); }} aria-label={`slot ${i + 1} up`}>▲</button>
            <div
              onClick={() => setIdx(i)}
              style={{
                width: 54,
                height: 64,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 38,
                color: '#e8d8b0',
                background: 'rgba(30,20,14,0.8)',
                border: `2px solid ${i === idx ? '#c9a227' : '#4a3526'}`,
                borderRadius: 4,
                cursor: 'pointer',
                userSelect: 'none',
              }}
            >
              {l}
            </div>
            <button style={tinyBtn} onClick={() => { setIdx(i); cycle(i, -1); }} aria-label={`slot ${i + 1} down`}>▼</button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginTop: 22, alignItems: 'center' }}>
        <button style={bigBtn} onClick={() => onDone(letters.join(''))}>
          ETCH YOUR INITIALS
        </button>
        <button
          style={{ ...tinyBtn, fontSize: 12, opacity: 0.55, padding: '6px 10px' }}
          onClick={() => onDone(null)}
        >
          slip away unrecorded
        </button>
      </div>
    </div>
  );
}

function Leaderboard({ rows, highlightMs }: { rows: LeaderboardRow[]; highlightMs?: number }) {
  if (rows.length === 0) {
    return <p style={{ opacity: 0.5, marginTop: 18 }}>No one has escaped yet. The manor is undefeated.</p>;
  }
  return (
    <div style={{ marginTop: 18, minWidth: 320 }}>
      <p style={{ letterSpacing: 4, opacity: 0.7, fontSize: 14 }}>FASTEST ESCAPES</p>
      {rows.map((r, i) => {
        const mine = highlightMs !== undefined && Math.abs(r.total_ms - highlightMs) < 1500;
        return (
          <div
            key={`${r.initials}-${r.created_at}`}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 24,
              padding: '5px 14px',
              fontSize: 17,
              color: mine ? '#ffd567' : '#c8b090',
              background: mine ? 'rgba(201,162,39,0.12)' : 'transparent',
              borderRadius: 3,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <span style={{ opacity: 0.6, width: 24, textAlign: 'right' }}>{i + 1}.</span>
            <span style={{ letterSpacing: 4, flex: 1, textAlign: 'left' }}>{r.initials}</span>
            <span>{formatMs(r.total_ms)}</span>
            <span style={{ opacity: 0.55, fontSize: 14 }}>
              {'♥'.repeat(r.hearts_left)} · {r.mistakes} miss
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function Screens() {
  const phase = useGameStore((s) => s.phase);
  const countdownMs = useGameStore((s) => s.countdownMs);
  const splits = useGameStore((s) => s.splits);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const timeLeftMs = useGameStore((s) => s.timeLeftMs);
  const mistakes = useGameStore((s) => s.mistakes);
  const hearts = useGameStore((s) => s.hearts);
  const enterManor = useGameStore((s) => s.enterManor);
  const reset = useGameStore((s) => s.reset);

  // landing data
  const [trapped, setTrapped] = useState<number | null>(null);
  const [board, setBoard] = useState<LeaderboardRow[] | null>(null);
  useEffect(() => {
    if (phase === 'landing') {
      fetchTrappedCount().then(setTrapped);
      fetchLeaderboard(5).then(setBoard);
    }
  }, [phase]);

  // end-screen submission flow; reset whenever the phase changes
  const [recorded, setRecorded] = useState<'pending' | 'saving' | 'done' | 'skipped' | 'failed'>('pending');
  const [endBoard, setEndBoard] = useState<LeaderboardRow[] | null>(null);
  useEffect(() => {
    setRecorded('pending');
    setEndBoard(null);
  }, [phase]);

  const isEnd = phase === 'escaped' || phase === 'lockdown' || phase === 'claimed' || phase === 'surrendered';
  const total = totalRunMs({ splits, phase, roomIndex, timeLeftMs });

  const handleInitials = useCallback(
    async (initials: string | null) => {
      if (initials === null) {
        setRecorded('skipped');
        return;
      }
      setRecorded('saving');
      const ok = await submitRun({
        initials,
        outcome: phase as 'escaped' | 'lockdown' | 'claimed' | 'surrendered',
        totalMs: total,
        heartsLeft: hearts,
        mistakes,
        roomReached: roomIndex + 1,
        splits,
      });
      setRecorded(ok ? 'done' : 'failed');
      if (ok && phase === 'escaped') {
        setEndBoard(await fetchLeaderboard(10));
      }
    },
    [phase, total, hearts, mistakes, roomIndex, splits],
  );

  if (phase === 'landing') {
    return (
      <Shroud
        opacity={1}
        onClick={() => {
          // One gesture buys fullscreen AND the AudioContext (autoplay policy).
          document.documentElement.requestFullscreen?.().catch(() => {});
          audio.unlock();
          enterManor();
        }}
      >
        <style>{KEYFRAMES}</style>
        <h1 style={{ fontSize: 44, letterSpacing: 8, margin: 0 }}>MATCHTOWIN</h1>
        <p style={{ opacity: 0.65, marginTop: 14, maxWidth: 420, lineHeight: 1.6 }}>
          Three rooms. Hidden sigils. A clock that does not negotiate.
        </p>
        {trapped !== null && trapped > 0 && (
          <p style={{ color: '#b05040', letterSpacing: 2, marginTop: 18, animation: 'manorFadeUp 1.2s ease-out both' }}>
            {trapped} soul{trapped === 1 ? '' : 's'} held by the manor
          </p>
        )}
        {board && board.length > 0 && (
          <div onClick={(e) => e.stopPropagation()} style={{ cursor: 'default' }}>
            <Leaderboard rows={board} />
          </div>
        )}
        <p style={{ marginTop: 36, letterSpacing: 3, fontSize: 18 }}>ENTER THE MANOR</p>
      </Shroud>
    );
  }

  if (phase === 'countdown') {
    const n = Math.ceil(countdownMs / 1000);
    return (
      <Shroud opacity={1}>
        <style>{KEYFRAMES}</style>
        <div
          key={n}
          style={{ fontSize: 120, fontVariantNumeric: 'tabular-nums', animation: 'manorCount 0.95s ease-out both' }}
        >
          {n}
        </div>
        <p style={{ opacity: 0.5, letterSpacing: 3 }}>the dark is counting</p>
      </Shroud>
    );
  }

  if (phase === 'transition') {
    return (
      <Shroud opacity={0.75}>
        <p style={{ fontSize: 26, letterSpacing: 3 }}>The locks release.</p>
        <p style={{ opacity: 0.6 }}>Another door opens deeper in the manor...</p>
      </Shroud>
    );
  }

  if (isEnd) {
    const copy = END_COPY[phase];
    const violent = phase === 'lockdown' || phase === 'claimed';
    return (
      <Shroud>
        <style>{KEYFRAMES}</style>
        {violent && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at center, rgba(120,10,5,0.7), rgba(40,0,0,0.95))',
              animation: 'manorRedWash 1.6s ease-out both',
              pointerEvents: 'none',
            }}
          />
        )}
        <h1
          style={{
            fontSize: 34,
            letterSpacing: 5,
            margin: 0,
            color: phase === 'escaped' ? '#d8c9a3' : '#b05040',
            animation: violent ? 'manorSlamIn 0.55s ease-out both' : 'manorFadeUp 1.4s ease-out both',
          }}
        >
          {copy.title}
        </h1>
        <p style={{ opacity: 0.65, marginTop: 10, animation: 'manorFadeUp 1.4s ease-out 0.4s both' }}>{copy.sub}</p>
        <div style={{ marginTop: 22, opacity: 0.85, lineHeight: 2 }}>
          <div>time in the manor: {formatMs(total)}</div>
          <div>
            mistakes: {mistakes} · hearts left: {hearts}
          </div>
          {phase === 'escaped' && splits.length === 3 && (
            <div style={{ opacity: 0.6, fontSize: 14 }}>
              splits — study {formatMs(splits[0])} · parlor {formatMs(splits[1])} · crypt {formatMs(splits[2])}
            </div>
          )}
        </div>

        {recorded === 'pending' && (
          <InitialsEntry
            prompt={phase === 'escaped' ? 'CARVE YOUR NAME AMONG THE LIVING' : 'THE WALL DEMANDS A NAME'}
            onDone={handleInitials}
          />
        )}
        {recorded === 'saving' && <p style={{ marginTop: 26, opacity: 0.6 }}>the chisel scrapes...</p>}
        {recorded === 'done' && phase !== 'escaped' && (
          <p style={{ marginTop: 26, opacity: 0.8, animation: 'manorFadeUp 0.8s ease-out both' }}>
            The wall remembers you now.
          </p>
        )}
        {recorded === 'failed' && (
          <p style={{ marginTop: 26, opacity: 0.6, color: '#b05040' }}>
            The ledger is unreachable. Your run goes unrecorded.
          </p>
        )}
        {recorded === 'done' && endBoard && <Leaderboard rows={endBoard} highlightMs={total} />}

        {recorded !== 'pending' && recorded !== 'saving' && (
          <button onClick={reset} style={{ ...bigBtn, marginTop: 32 }}>
            RETURN TO THE GATES
          </button>
        )}
      </Shroud>
    );
  }

  return null;
}

const tinyBtn: React.CSSProperties = {
  background: 'rgba(30,20,14,0.7)',
  border: '1px solid #4a3526',
  color: '#c8b090',
  fontSize: 14,
  padding: '4px 12px',
  cursor: 'pointer',
  borderRadius: 4,
  fontFamily: 'Georgia, serif',
};

const bigBtn: React.CSSProperties = {
  background: 'rgba(30,20,14,0.7)',
  border: '1px solid #4a3526',
  color: '#c8b090',
  fontSize: 16,
  fontFamily: 'Georgia, serif',
  letterSpacing: 2,
  padding: '12px 28px',
  cursor: 'pointer',
  borderRadius: 4,
};
