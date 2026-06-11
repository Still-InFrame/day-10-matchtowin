import { createClient } from '@/lib/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { RunOutcome } from './types';

// All reads/writes for the matchtowin_runs table. Every function degrades gracefully —
// if the table is missing or the network is down, the game plays on and the social
// layer simply does not render.

export interface LeaderboardRow {
  initials: string;
  total_ms: number;
  hearts_left: number;
  mistakes: number;
  created_at: string;
}

export interface SoulRow {
  initials: string;
  outcome: RunOutcome;
}

let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  if (!client) client = createClient();
  return client;
}

export async function submitRun(run: {
  initials: string;
  outcome: RunOutcome;
  totalMs: number;
  heartsLeft: number;
  mistakes: number;
  roomReached: number;
  splits: number[];
}): Promise<boolean> {
  try {
    const { error } = await sb().from('matchtowin_runs').insert({
      initials: run.initials.toUpperCase(),
      outcome: run.outcome,
      // an instant surrender can legally be under the constraint floor; clamp, not reject
      total_ms: Math.min(3_600_000, Math.max(1_000, Math.round(run.totalMs))),
      hearts_left: run.heartsLeft,
      mistakes: Math.min(200, run.mistakes),
      room_reached: run.roomReached,
      splits: run.splits.map((s) => Math.round(s)),
    });
    if (error) console.warn('submitRun:', error.message);
    return !error;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(limit = 10): Promise<LeaderboardRow[] | null> {
  try {
    const { data, error } = await sb()
      .from('matchtowin_runs')
      .select('initials,total_ms,hearts_left,mistakes,created_at')
      .eq('outcome', 'escaped')
      .order('total_ms', { ascending: true })
      .order('hearts_left', { ascending: false })
      .order('mistakes', { ascending: true })
      .limit(limit);
    if (error) return null;
    return data as LeaderboardRow[];
  } catch {
    return null;
  }
}

// The souls etched on a given room's wall: every run that ended there, however it ended.
export async function fetchSouls(roomReached: number, limit = 9): Promise<SoulRow[]> {
  try {
    const { data, error } = await sb()
      .from('matchtowin_runs')
      .select('initials,outcome')
      .neq('outcome', 'escaped')
      .eq('room_reached', roomReached)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) return [];
    return data as SoulRow[];
  } catch {
    return [];
  }
}

export async function fetchTrappedCount(): Promise<number | null> {
  try {
    const { count, error } = await sb()
      .from('matchtowin_runs')
      .select('*', { count: 'exact', head: true })
      .neq('outcome', 'escaped');
    if (error) return null;
    return count;
  } catch {
    return null;
  }
}
