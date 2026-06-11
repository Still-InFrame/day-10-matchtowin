-- matchtowin schema for the shared 100-day-sandbox project.
-- One table: failed runs ARE the souls wall, escaped runs ARE the leaderboard.
-- Open insert by design (arcade board, no auth) — the check constraints are the bouncer.

create table if not exists matchtowin_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  initials text not null check (initials ~ '^[A-Z]{3}$'),
  outcome text not null check (outcome in ('escaped','lockdown','claimed','surrendered')),
  -- lower bound is loose because an instant surrender is a legal, very short run
  total_ms int not null check (total_ms between 1000 and 3600000),
  hearts_left int not null check (hearts_left between 0 and 3),
  mistakes int not null check (mistakes between 0 and 200),
  room_reached int not null check (room_reached between 1 and 3),
  splits jsonb
);

alter table matchtowin_runs enable row level security;

drop policy if exists "matchtowin public read" on matchtowin_runs;
create policy "matchtowin public read"
  on matchtowin_runs for select using (true);

drop policy if exists "matchtowin public insert" on matchtowin_runs;
create policy "matchtowin public insert"
  on matchtowin_runs for insert with check (true);

create index if not exists matchtowin_runs_leaderboard
  on matchtowin_runs (outcome, total_ms asc, hearts_left desc, mistakes asc);

create index if not exists matchtowin_runs_souls
  on matchtowin_runs (room_reached, created_at desc) where outcome <> 'escaped';
