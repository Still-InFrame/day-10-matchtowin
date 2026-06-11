'use client';

import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useGameStore, currentRoomConfig } from '@/lib/game/store';
import { wallTextureUrl } from '@/lib/game/art/walls';
import { sigilTextureUrl, GLYPHS, type SigilArt } from '@/lib/game/art/sigils';
import { soulsTextureUrl } from '@/lib/game/art/souls';
import { fetchSouls } from '@/lib/game/runs';
import type { RoomConfig, RoomObject, SigilId, WallIndex } from '@/lib/game/types';

const WALL_W = 4.8;
const WALL_H = 3.2;
const HALF = WALL_W / 2;

export const SIGIL_COLORS: Record<SigilId | 'decoy', string> = {
  serpent: '#7ddc8a',
  moth: '#cbb3f0',
  eye: '#7cc8f5',
  key: '#ffd567',
  raven: '#a98ee6',
  hourglass: '#ffaa80',
  bell: '#f5e163',
  hand: '#f7a8c8',
  moon: '#d8f4f8',
  candle: '#ffc176',
  spider: '#c79b82',
  crown: '#ffe084',
  decoy: '#9e9e9e',
};

// Glyph textures are tiny; warming them all at module load means the first reveal of a
// run never pops in late.
if (typeof window !== 'undefined') {
  (Object.keys(GLYPHS) as SigilArt[]).forEach((s) =>
    useLoader.preload(THREE.TextureLoader, sigilTextureUrl(s)),
  );
  if (process.env.NODE_ENV !== 'production') {
    const w = window as unknown as Record<string, unknown>;
    w.__wallUrl = wallTextureUrl;
    w.__sigilUrl = sigilTextureUrl;
    // Malformed XML (e.g. a duplicated attribute) fails an entire SVG texture with only a
    // generic "could not load" — parse every glyph up front so art bugs name themselves.
    const parser = new DOMParser();
    (Object.keys(GLYPHS) as SigilArt[]).forEach((s) => {
      const doc = parser.parseFromString(
        decodeURIComponent(sigilTextureUrl(s).replace('data:image/svg+xml,', '')),
        'image/svg+xml',
      );
      if (doc.querySelector('parsererror')) {
        console.error(`sigil "${s}" texture SVG is malformed:`, doc.querySelector('parsererror')?.textContent);
      }
    });
  }
}

// Wall i faces the camera when camera yaw = -i * 90deg.
const WALL_PLACEMENTS: { pos: [number, number, number]; rotY: number }[] = [
  { pos: [0, 0, -HALF], rotY: 0 },
  { pos: [HALF, 0, 0], rotY: -Math.PI / 2 },
  { pos: [0, 0, HALF], rotY: Math.PI },
  { pos: [-HALF, 0, 0], rotY: Math.PI / 2 },
];

// Map wall-local 0..1 placement (origin bottom-left) to a world transform on that wall.
function wallTransform(
  obj: RoomObject,
  inset = 0.04,
): { pos: [number, number, number]; rotY: number; size: [number, number] } {
  const { rotY, pos: base } = WALL_PLACEMENTS[obj.wall];
  const cx = (obj.x + obj.w / 2 - 0.5) * WALL_W;
  const cy = (obj.y + obj.h / 2 - 0.5) * WALL_H;
  const local = new THREE.Vector3(cx, cy, inset).applyEuler(new THREE.Euler(0, rotY, 0));
  return {
    pos: [base[0] + local.x, base[1] + local.y, base[2] + local.z],
    rotY,
    size: [obj.w * WALL_W, obj.h * WALL_H],
  };
}

function Walls({ room }: { room: RoomConfig }) {
  const urls = useMemo(
    () => ([0, 1, 2, 3] as WallIndex[]).map((i) => wallTextureUrl(room, i)),
    [room],
  );
  const textures = useLoader(THREE.TextureLoader, urls);
  useMemo(() => {
    for (const t of textures) t.colorSpace = THREE.SRGBColorSpace;
  }, [textures]);

  return (
    <>
      {WALL_PLACEMENTS.map((p, i) => (
        <mesh key={i} position={p.pos} rotation={[0, p.rotY, 0]}>
          <planeGeometry args={[WALL_W, WALL_H]} />
          <meshStandardMaterial map={textures[i]} />
        </mesh>
      ))}
      <mesh position={[0, -WALL_H / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_W, WALL_W]} />
        <meshStandardMaterial color="#120c09" />
      </mesh>
      <mesh position={[0, WALL_H / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_W, WALL_W]} />
        <meshStandardMaterial color="#0c0806" />
      </mesh>
    </>
  );
}

function GlyphPlane({
  obj,
  sigil,
  opacity,
}: {
  obj: RoomObject;
  sigil: SigilArt | 'decoy';
  opacity: number;
}) {
  const art: SigilArt = sigil === 'decoy' ? 'cracked' : sigil;
  const texture = useLoader(THREE.TextureLoader, sigilTextureUrl(art));
  const { pos, rotY, size } = useMemo(() => wallTransform(obj, 0.09), [obj]);
  const s = Math.min(size[0], size[1]) * 0.95;
  const tint = sigil === 'decoy' ? SIGIL_COLORS.decoy : SIGIL_COLORS[sigil as SigilId];
  return (
    <mesh position={pos} rotation={[0, rotY, 0]}>
      <planeGeometry args={[s, s]} />
      <meshBasicMaterial map={texture} transparent opacity={opacity} color={tint} depthWrite={false} />
    </mesh>
  );
}

// The animated half of the red-shimmer tell; the static half is baked into the wall art.
function ShimmerPulse({ obj }: { obj: RoomObject }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const { pos, rotY, size } = useMemo(() => wallTransform(obj, 0.06), [obj]);
  useFrame((state) => {
    if (mat.current) {
      mat.current.opacity = 0.05 + 0.05 * (1 + Math.sin(state.clock.elapsedTime * 2.1)) * 0.5;
    }
  });
  return (
    <mesh position={pos} rotation={[0, rotY, 0]}>
      <planeGeometry args={[size[0] * 1.15, size[1] * 1.15]} />
      <meshBasicMaterial ref={mat} color="#c93f2e" transparent opacity={0.05} depthWrite={false} />
    </mesh>
  );
}

function Hotspot({ obj }: { obj: RoomObject }) {
  const [hover, setHover] = useState(false);
  const clickObject = useGameStore((s) => s.clickObject);
  const reveal = useGameStore((s) => s.reveals.find((r) => r.objectId === obj.id));
  const resolvedSigil = useGameStore(
    (s) => obj.role.kind === 'pair' && s.resolved.includes(obj.role.sigil),
  );
  const sprung = useGameStore((s) => s.sprungTraps.includes(obj.id));

  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : 'default';
    return () => {
      document.body.style.cursor = 'default';
    };
  }, [hover]);

  const { pos, rotY, size } = useMemo(() => wallTransform(obj), [obj]);

  return (
    <group>
      {/* the hit area; art lives on the wall texture, so this stays invisible until hover */}
      <mesh
        position={pos}
        rotation={[0, rotY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          clickObject(obj.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
      >
        <planeGeometry args={size} />
        <meshBasicMaterial
          transparent
          opacity={hover ? 0.12 : 0}
          color="#ffcf9a"
          depthWrite={false}
        />
      </mesh>

      {sprung && (
        <mesh position={pos} rotation={[0, rotY, 0]}>
          <planeGeometry args={size} />
          <meshBasicMaterial color="#1c0404" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      )}

      {obj.role.kind === 'trap' && obj.role.tell === 'red-shimmer' && !sprung && (
        <ShimmerPulse obj={obj} />
      )}

      <Suspense fallback={null}>
        {reveal ? (
          <GlyphPlane obj={obj} sigil={reveal.sigil} opacity={1} />
        ) : resolvedSigil && obj.role.kind === 'pair' ? (
          <GlyphPlane obj={obj} sigil={obj.role.sigil} opacity={0.4} />
        ) : null}
      </Suspense>
    </group>
  );
}

function CameraRig() {
  const wall = useGameStore((s) => s.wallFacing);
  const yaw = useRef(0);
  useFrame((state, delta) => {
    const target = (-wall * Math.PI) / 2;
    let diff = target - yaw.current;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    yaw.current += diff * Math.min(1, delta * 5);

    const t = state.clock.elapsedTime;
    const sway = Math.sin(t * 0.5) * 0.008;
    state.camera.rotation.order = 'YXZ';
    state.camera.rotation.y = yaw.current - state.pointer.x * 0.07;
    state.camera.rotation.x = state.pointer.y * 0.05 + sway;

    // Impact shake: traps hit hard, mismatches sting. Read non-reactively — this runs
    // every frame and must not re-render anything.
    const g = useGameStore.getState();
    if (g.lastEvent) {
      const since = g.clockMs - g.lastEvent.at;
      const dur = 450;
      const amp =
        g.lastEvent.kind === 'trap' ? 0.035 : g.lastEvent.kind === 'mismatch' ? 0.012 : 0;
      if (since < dur && amp > 0) {
        const decay = 1 - since / dur;
        state.camera.rotation.x += (Math.random() - 0.5) * amp * decay;
        state.camera.rotation.y += (Math.random() - 0.5) * amp * decay;
      }
    }
  });
  return null;
}

// Fog tightens once a room enters its final minute; the room itself closes in.
function FogRamp() {
  useFrame((state, delta) => {
    const fog = state.scene.fog as THREE.Fog | null;
    if (!fog) return;
    const g = useGameStore.getState();
    const closing = g.phase === 'playing' && g.timeLeftMs < 60_000;
    const k = Math.min(1, delta * 0.8);
    fog.near += ((closing ? 1.3 : 2.5) - fog.near) * k;
    fog.far += ((closing ? 6.5 : 10) - fog.far) * k;
  });
  return null;
}

// The Crypt's endgame: below 0:30 the candles die one wall at a time. Door wall goes
// last so the exit stays as a dim beacon. Revealed glyphs sit in FRONT of the dark
// planes by design — "click into the dark" still answers you; the tells do not.
const DEATH_ORDER = [1, 3, 2, 0];

function CryptDarkness() {
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([null, null, null, null]);
  useFrame((_, delta) => {
    const g = useGameStore.getState();
    DEATH_ORDER.forEach((wallIdx, order) => {
      const m = mats.current[wallIdx];
      if (!m) return;
      const threshold = 30_000 - order * 7_000;
      const active = g.phase === 'playing' && g.roomIndex === 2 && g.timeLeftMs < threshold;
      m.opacity += ((active ? 0.88 : 0) - m.opacity) * Math.min(1, delta * 1.5);
    });
  });
  return (
    <>
      {WALL_PLACEMENTS.map((p, i) => (
        <mesh
          key={i}
          position={[p.pos[0] * 0.97, 0, p.pos[2] * 0.97]}
          rotation={[0, p.rotY, 0]}
        >
          <planeGeometry args={[WALL_W, WALL_H]} />
          <meshBasicMaterial
            ref={(el) => {
              mats.current[i] = el;
            }}
            color="#000"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

function CandleLight() {
  const ref = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const flicker =
      7 + Math.sin(t * 7.3) * 0.9 + Math.sin(t * 13.7) * 0.5 + (Math.random() - 0.5) * 0.7;
    // The Crypt's endgame also starves the central light, not just the walls.
    const g = useGameStore.getState();
    const dying =
      g.phase === 'playing' && g.roomIndex === 2 && g.timeLeftMs < 30_000
        ? 0.35 + 0.65 * (g.timeLeftMs / 30_000)
        : 1;
    ref.current.intensity = flicker * dying;
  });
  return <pointLight ref={ref} position={[0, 0.5, 0]} distance={14} decay={1.4} color="#ffb36b" />;
}

function TimerDriver() {
  const tick = useGameStore((s) => s.tick);
  useFrame((_, delta) => tick(delta * 1000));
  return null;
}

// The names of everyone who died in this room, etched on the door wall. Fetched on room
// entry; failures just mean a bare wall. Position is per-room (each door wall has a
// different free patch) and the plane is anchored by its TOP edge with height derived
// from the texture's real aspect, so the name count never distorts the lettering.
const SOULS_SPOTS: { x: number; top: number; w: number }[] = [
  { x: -1.45, top: 0.85, w: 1.05 }, // study: left of the door
  { x: -1.45, top: 0.85, w: 1.0 }, // parlor: above the overturned chair
  { x: -1.55, top: 1.28, w: 0.9 }, // crypt: high, clear of the ossuary trap
];

function SoulsPlane({ roomIndex }: { roomIndex: number }) {
  const [plaque, setPlaque] = useState<{ tex: THREE.Texture; aspect: number } | null>(null);

  useEffect(() => {
    let alive = true;
    setPlaque(null);
    fetchSouls(roomIndex + 1).then((souls) => {
      if (!alive || souls.length === 0) return;
      new THREE.TextureLoader().load(soulsTextureUrl(souls), (tex) => {
        if (!alive) return;
        tex.colorSpace = THREE.SRGBColorSpace;
        setPlaque({ tex, aspect: tex.image.height / tex.image.width });
      });
    });
    return () => {
      alive = false;
    };
  }, [roomIndex]);

  if (!plaque) return null;
  const spot = SOULS_SPOTS[roomIndex] ?? SOULS_SPOTS[0];
  const h = spot.w * plaque.aspect;
  return (
    <mesh position={[spot.x, spot.top - h / 2, -HALF + 0.03]}>
      <planeGeometry args={[spot.w, h]} />
      <meshBasicMaterial map={plaque.tex} transparent opacity={0.9} depthWrite={false} />
    </mesh>
  );
}

function RoomContents() {
  const phase = useGameStore((s) => s.phase);
  const roomIndex = useGameStore((s) => s.roomIndex);
  const room = currentRoomConfig({ phase, roomIndex });
  if (!room) return null;
  return (
    <>
      <Walls room={room} />
      {room.objects.map((obj) => (
        <Hotspot key={obj.id} obj={obj} />
      ))}
      {room.id !== 'antechamber' && <SoulsPlane roomIndex={roomIndex} />}
    </>
  );
}

export default function GameScene() {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 72, position: [0, 0, 0.001] }}>
      <fog attach="fog" args={['#0a0605', 2.5, 10]} />
      {/* lifted well above "realistic" so authored art survives; mood comes from the
          palette and vignette, not from crushing the exposure */}
      <ambientLight intensity={0.5} color="#7a6a55" />
      <CandleLight />
      <Suspense fallback={null}>
        <RoomContents />
      </Suspense>
      <CryptDarkness />
      <FogRamp />
      <CameraRig />
      <TimerDriver />
    </Canvas>
  );
}
