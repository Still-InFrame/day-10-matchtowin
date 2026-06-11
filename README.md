# matchtowin

**Live:** https://matchtowin.100dayaichallenge.com

A first-person escape-room memory game. You wake locked inside a Victorian manor: three rooms, each bound by hidden sigil pairs. Touch an object to wake its sigil, find its twin to break a lock, break every lock before the clock dies. Some objects are trapped — claw marks, a red sheen, a tremble are your only warnings — and the manor only gives you three hearts.

Day 10 of the 100 Day AI Build Challenge (one app per day, built with Claude).

## Features

- **Real WebGL rooms** (react-three-fiber): four-wall first-person view with eased camera turns, mouse-look parallax, flickering candlelight, and fog that closes in as time runs out
- **Three rooms, escalating dread** — The Study teaches you, The Séance Parlor adds decoy sigils that punish brute-force clicking, The Crypt's candles die wall by wall in the final 30 seconds (revealed sigils still glow in the dark; trap warnings don't)
- **Traps and hearts**: every trap is telegraphed if you look closely; three bites and the manor takes you
- **Four endings**: escape, lockdown (time), claimed (traps), or surrender (hold the button — there is no neutral exit)
- **Arcade leaderboard + souls walls** (Supabase): escaped runs race for fastest time; failed runs get their initials *etched on the wall of the room that killed them*, visible to every future player, with cause of death
- **Fully synthesized audio** — every sound (heartbeat, lock-thunk, trap-snap, the lockdown slam) is generated in code with WebAudio; the repo ships zero audio assets
- **A diegetic tutorial**: the rules are painted on the walls of the antechamber; the run starts when you pull the lever

## Screenshot

![screenshot](./public/screenshot.png)

## Install

```bash
git clone https://github.com/Still-InFrame/day-10-matchtowin.git
cd day-10-matchtowin
npm install
npm run dev
```

The game runs fully offline out of the box. For the leaderboard and souls walls, add a Supabase project to `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor — without it the social layer simply hides itself.

## Stack

Next.js (App Router) · TypeScript · react-three-fiber / three.js · zustand · Tailwind · Supabase · all art is code-generated SVG rasterized to WebGL textures, all audio is synthesized WebAudio

## Links

- Live demo: https://matchtowin.100dayaichallenge.com
- Challenge tracker: https://www.100dayaichallenge.com/share/savion
