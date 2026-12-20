'use client';
import { useEffect, useRef, useState } from 'react';
import Stage from '../Stage';
import Scene from './Scene';
import Hud from './Hud';
import { useApt } from './store';

export default function ApartmanClient() {
  const controls = useRef(null);
  // ?shot=1: kontrol arayüzü olmadan temiz görüntü (kart küçük resmi için)
  const [clean] = useState(() => new URLSearchParams(window.location.search).has('shot'));
  useEffect(() => { if (clean) useApt.setState({ labels: false, noLights: true }); }, [clean]);
  const shot = () => {
    const c = document.querySelector('canvas');
    const a = document.createElement('a');
    a.download = 'apartman-tesisati.png';
    a.href = c.toDataURL('image/png');
    a.click();
  };
  return (
    <div className="relative h-[calc(100svh-4rem)] min-h-[560px] w-full overflow-hidden bg-[#0e1b12]">
      <Stage controlsRef={controls} camera={[17, 11.5, 22]}>
        <Scene controlsRef={controls} />
      </Stage>
      {!clean && <Hud shot={shot} />}
    </div>
  );
}
