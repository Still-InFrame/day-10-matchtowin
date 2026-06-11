# MATCHTOWIN — Design & Build Plan

Day 10 of the 100 Day AI Build Challenge. First-person WebGL escape-room memory-matching game.
Tagline: "Match to win... or be trapped forever."

## 1. Concept

You wake locked inside a Victorian manor. Three rooms stand between you and the front door.
Each room's locks are bound by paired sigils hidden in the objects around you. Match every
pair before the clock dies — and watch what you touch, because the manor bites back.

Two resources, two skills, two fail states:

| Resource | Punishes | Fail state |
|---|---|---|
| Timer (per room) | Slow matching, bad memory | LOCKDOWN — "the manor keeps you" |
| Hearts (3 per run) | Careless clicking (traps) | CLAIMED — "the manor takes you" |

There is no neutral exit: the HUD Surrender control (hold 2s to confirm) ends the run as a
third death, "surrendered" — the manor accepts. Every failed run etches your initials onto
that room's wall with cause of death (ran out of time / taken by the manor / surrendered),
visible to every future player. Escape all three rooms to post a leaderboard time.

## 2. Game design

### 2.1 Run structure

Landing beat (logo, souls-trapped counter, leaderboard, ENTER THE MANOR button; the click
triggers fullscreen + audio) -> Antechamber (diegetic lobby + tutorial) -> start lever ->
total darkness + 5-second countdown -> Study -> Parlor -> Crypt -> Escape -> initials
entry -> leaderboard.

Score = sum of time used in each room (lower is better). Tiebreakers: hearts remaining
(desc), then mistakes (asc). Only escaped runs rank; failed runs feed the souls wall.

### 2.2 The antechamber (lobby, tutorial, and implicit mode select)

A fourth, safe room the player spawns into before the game. No timer, no traps.

- Game rules are painted on the walls; a small sign near spawn directs the player to turn
  and read them. Teaches the core verb (turn, look, click) diegetically — no text overlays.
- A start lever begins the run: slam to total darkness, heartbeat, 5-second countdown,
  then the Study fades in with the clock already running.
- Mode is implicit, not a menu: whoever is in the antechamber when the lever is pulled is
  the run's party. One soul = solo. Several (joined via invite link) = co-op.
- The first player to enter is the admin; only their lever works ("only the first to enter
  may pull the lever" — access rule as lore).
- Every run gets a shareable room id in the URL from day one (the future invite hook).
  The invite link dies when the countdown starts; latecomers find the door sealed
  ("the seance has begun") with an offer to start their own manor.
- Solo core ships with NO visible invite affordance. If Phase 7 lands, an "Invite other
  souls" plaque appears on the antechamber wall (copies the link) plus presence for seeing
  companions arrive. Multiplayer is purely additive; nothing advertises it until it exists.

### 2.3 Core loop (per game room)

- First-person view, 4 walls, turn with left/right arrows (or A/D). Camera rotates inside
  a real 3D room.
- 10-14 clickable objects spread across the walls. Click an object -> its sigil glows for
  ~2s, then fades.
- Each sigil has exactly one twin in the room. Reveal two matching sigils back-to-back ->
  pair resolves -> one lock on the door opens (audible clunk, chain count on door).
- Wrong pair -> -10s and a light flicker.
- All pairs resolved -> door opens -> next room.

### 2.4 The three rooms

| # | Room | Objects | Pairs | Decoys | Traps | Timer | Gimmick |
|---|---|---|---|---|---|---|---|
| 1 | The Study | 11 | 5 | 0 | 1 | 2:30 | Teaching room: learn the loop and the trap tell cheaply |
| 2 | The Seance Parlor | 16 | 6 | 2 | 2 | 3:00 | Decoy objects with no twin punish brute-force clicking |
| 3 | The Crypt | 17 | 7 | 0 | 3 | 3:30 | Sigils fade faster (~1.2s); below 0:30 candles die wall by wall |

Decoys: clicking reveals a "dead" sigil (cracked, no twin exists). Costs the click time only.
Traps: clicking costs 1 heart + red flash + camera shake + nasty sound.

Key emergent moment (by design): in the Crypt's endgame, dying candles hide both sigils AND
trap tells — click into the dark and risk a heart, or burn clock waiting.

### 2.5 Traps and tells

Every trap is telegraphed with a subtle, always-present visual tell so deaths feel earned:
claw marks near a handle, a faint red shimmer, an object that twitches. Sharp players finish
untouched; that skill expression is what makes "one more run" work. Tell types rotate so
players can't pattern-match a single cue forever.

Hearts persist across the whole run (3 total, no refills) so risk compounds into the Crypt.

### 2.6 Immersion layer

- Hybrid WebGL: react-three-fiber scene; the room is a box whose walls are flat SVG-art
  textures. Real perspective camera, real lighting on flat art.
- Candle point lights with intensity jitter (dread for free). Fog thickens as the timer
  drops. Crypt endgame extinguishes lights sequentially.
- Mouse-look parallax: camera tilts a few degrees toward the cursor.
- Idle camera sway so standing still never feels static.
- Fullscreen on entry (user-gesture requirement satisfied by the ENTER button), fullscreen
  toggle in HUD, Esc always exits (browser-enforced).
- HUD stays React DOM over the canvas: timer, hearts, lock count, wall arrows, mute,
  fullscreen toggle, and Surrender (hold 2s to confirm — a misclick must never end a run).
  No in-canvas text rendering.
- iPhone Safari has no Fullscreen API: game still runs edge-to-edge in viewport. Acceptable;
  this is a desktop-leaning game.

### 2.7 Sigil set

Single-color glyph SVGs, high contrast against dark walls: serpent, moth, eye, key, raven,
hourglass, bell, hand, moon, candle, spider, crown. Decoy sigil: a cracked/broken variant.

### 2.8 Audio

Small CC0/generated set with mute toggle: ambient manor loop, sigil reveal shimmer, lock
clunk, wrong-pair buzz, trap strike, heartbeat under 0:30, lockdown slam, door creak,
countdown beat, surrender whispers.
All gated behind the same ENTER gesture as fullscreen (autoplay policy).

## 3. Technical architecture

### 3.1 Stack

- Next.js App Router; the whole game is a client component tree on one route. No routing
  between game states — a state machine drives screens.
- three + @react-three/fiber + @react-three/drei.
- zustand for game state. Chosen specifically because the r3f Canvas is a separate React
  renderer: React context does not cross that boundary without bridging, but a zustand
  store works identically on both sides (DOM HUD and 3D scene read the same store).
- Supabase JS client (already wired via .env.local to the 100-day-sandbox project).

### 3.2 Game state machine

states: landing -> antechamber -> countdown(5s darkness) -> playing(room n) ->
        roomTransition -> escaped | lockdown | claimed | surrendered
        escaped -> initialsEntry -> leaderboard -> landing
        lockdown / claimed / surrendered -> initialsEntry (soul) -> landing

Store shape (sketch): phase, runId (shareable, the future invite hook), currentRoom,
timeLeftMs, hearts, mistakes, resolvedPairs, revealedObject (the one awaiting its twin),
splits[], muted, fullscreen.

### 3.3 Room data is declarative (the full-3D upgrade door)

Each room is a config object, not JSX: objects with id, name, wall index, x/y/w/h placement,
role (pair id | decoy | trap), tell type. Today this data places invisible hotspot meshes in
front of flat walls; a future full-3D version feeds the same data to GLTF models. The
renderer is swappable; the game is not rewritten.

### 3.4 Rendering plan

- Walls: SVG art authored as React components, serialized to data:image/svg+xml URLs,
  loaded as THREE textures. (Fallback if texture quality disappoints: export PNGs.)
- Hotspots: transparent plane meshes slightly in front of the wall, r3f onClick/onPointerOver.
  Hover = subtle glow + cursor change.
- Sigil reveals: emissive glyph planes that bloom in and fade out at the object's position.
- Trap tells: small overlay decals (claw marks, shimmer) rendered as additional planes, or
  baked into wall art where static.
- Camera: fixed at room center, yaw rotates 90 degrees per wall with easing; parallax adds
  small offsets on top.
- Perf guards: cap devicePixelRatio at 2, max 2-3 point lights live per room, no shadows
  (faked with art), no postprocessing pass unless Phase 4 has slack.

### 3.5 Supabase schema (shared sandbox, prefixed)

One table; souls are derived, not duplicated:

    matchtowin_runs (
      id uuid pk default gen_random_uuid(),
      created_at timestamptz default now(),
      initials text not null check (char_length(initials) = 3),
      outcome text not null check (outcome in ('escaped','lockdown','claimed','surrendered')),
      total_ms int not null check (total_ms between 1000 and 3600000),
      hearts_left int not null check (hearts_left between 0 and 3),
      mistakes int not null check (mistakes >= 0),
      room_reached int not null check (room_reached between 1 and 3),
      splits jsonb
    )

- Leaderboard: outcome='escaped' order by total_ms asc, hearts_left desc, mistakes asc limit 20.
- Souls wall per room: initials + outcome where outcome != 'escaped' and room_reached = N.
- Title counter: count(*) where outcome != 'escaped' ("N souls trapped").
- RLS: public select; public insert (anon key) guarded by the check constraints. Arcade
  board in a sandbox — constraints over auth, accepted tradeoff.

### 3.6 Co-op design (stretch only; engine is co-op-ready from day one)

- Reveal visibility is per-player state in the engine even in solo (solo = one player sees
  everything). This is the one architectural decision that makes co-op cheap later.
- The antechamber IS the lobby. Phase 7 adds: the "Invite other souls" plaque (copies the
  share link), Realtime presence (companions visibly arrive), and the admin-only lever
  whose pull broadcasts one synchronized 5-second countdown to everyone — the countdown
  is the start-sync primitive.
- Co-op = Supabase Realtime channel per run id: broadcast clicks/matches/chat, shared
  timer and locks, each player sees only their own reveals -> chat becomes the bridge
  ("serpent on the skull, west wall").
- A surrendering player is claimed individually; the others fight on. Shared fate would
  punish the wrong people.
- Not started until Phases 1-6 are done and deployed.

## 4. Build phases

Gate rule: each phase produces something runnable. Juice and art never start before the
phase gating them is met.

### Phase 0 — Setup (~15 min)
Install three/@react-three/fiber/@react-three/drei/zustand. Define room-config TypeScript
types and the four room data files (antechamber + three game rooms) with placeholder
placements. Update CLAUDE.md (In flight, one-liner, key files).

### Phase 1 — WebGL spike (TIMEBOXED ~75 min, go/no-go gate)
One box room, placeholder textured walls, camera turn between 4 walls, flickering point
light, one clickable hotspot logging to console, fullscreen on click.
- GO: commit and proceed.
- NO-GO at timebox: fall back to 2.5D CSS-transform box (same SVG assets, same room data,
  camera becomes a CSS perspective rotation). Decision is final for the day; no revisiting.

### Phase 2 — Game engine (~90 min)
zustand store + state machine (landing/antechamber/countdown included), match logic,
timer, hearts, traps, decoys, wrong-pair penalty, surrender hold, room progression. The
Study fully playable with placeholder rectangle walls.
Definition of done: can win, can lockdown, can be claimed, can surrender — all by playing.

### Phase 3 — Art pass (~3-3.5 hrs, biggest chunk)
Sigil glyph set; antechamber (rule posters, sign, lever — simplest room, do it after the
Study proves the pipeline); 4 walls x 3 rooms of SVG art (shared palette + wall framework reused
across rooms, furniture differs); object placement tuned per wall; trap tells drawn.
Budget guard: Study gets full love first; Parlor/Crypt reuse structure with re-dressing.

### Phase 4 — Juice (~90 min)
Audio set + mute. Darkness drop + 5-count start. Lockdown, claimed, and surrender
sequences. Fog ramp, sub-0:30 red pulse + heartbeat,
Crypt candle-death, camera sway, room-transition door animation, lock chain counter on door.

### Phase 5 — Supabase (~75 min)
Create matchtowin_runs in sandbox SQL editor + RLS. Initials entry screen (arcade 3-letter
picker). Leaderboard screen. Souls etched on room walls (fetched per room). Title counter.

### Phase 6 — Polish + ship (~60 min)
Title screen art, viewport/mobile sanity pass, perf check, lighthouse-of-the-eyeball on a
clean run, ./deploy.sh, test live on the subdomain, log on the tracker.

### Phase 7 — STRETCH: Co-op
Only if real hours remain after deploy. Invite plaque in the antechamber, Realtime
presence, admin-only lever broadcasting the synced countdown, chat panel, per-player
reveals, shared timer/locks. Purely additive: solo path must not regress.

## 5. Risks and mitigations

| Risk | Mitigation |
|---|---|
| r3f spike fights us | Hard timebox + CSS 2.5D fallback using identical assets/data |
| Art pass overruns (most likely risk) | Shared wall framework re-dressed per room; Study-first budget; placeholder-ship rule (a playable game with plain rooms beats an unplayable pretty one) |
| SVG->texture quality/CORS quirks | Fallback: export wall PNGs to /public |
| Shader/fog tinkering quicksand | Juice phase is strictly after playable end-to-end; perf guards fixed in advance |
| Audio sourcing eats time | Cap at 30 min; ship with 3 sounds (clunk, trap, lockdown) if needed |
| Open-insert leaderboard abuse | Check constraints + sandbox isolation; accepted for an arcade board |

## 6. Decisions log

- Solo-first; co-op is stretch (engine co-op-ready via per-player reveal visibility).
- 3 rooms, escalating gimmicks (decoys, fade speed, dying lights).
- Theme: occult Victorian manor.
- Identity: arcade 3-letter initials, no auth.
- Immersion: hybrid WebGL (r3f + flat SVG walls), chosen over 2.5D CSS and full 3D.
- Full-3D upgrade path preserved via declarative room data + r3f scene graph.
- Fullscreen + audio triggered by the ENTER gesture; iPhone gets viewport-only.
- Damage model: separate hearts (3/run, persist across rooms), traps always telegraphed.
- One Supabase table (runs); souls derived from failed runs, not a second table.
- Antechamber replaces the mode menu: implicit mode (the party = whoever is present at
  lever pull), first-in is admin, run id in URL from day one, invite affordance hidden
  until Phase 7 lands. No dead buttons.
- Quit = Surrender: hold-to-confirm HUD control, third death outcome, etched on the wall
  like the rest. No neutral exit from the manor.
- Timer/penalty/reveal-duration values in 2.4 are starting points, tuned during Phase 4.
