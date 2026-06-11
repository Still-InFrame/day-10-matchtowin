'use client';

import dynamic from 'next/dynamic';

// three touches window at module scope; never let the canvas tree near SSR.
const Game = dynamic(() => import('@/components/game/Game'), { ssr: false });

export default function Home() {
  return <Game />;
}
