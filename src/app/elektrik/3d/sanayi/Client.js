'use client';
import { useRef } from 'react';
import Stage from '../Stage';
import Scene from './Scene';
import Hud from './Hud';
import Shell from '../Shell';

export default function SanayiClient() {
  const controls = useRef(null);
  const shot = () => {
    const a = document.createElement('a');
    a.download = 'sanayi-tesisi.png';
    a.href = document.querySelector('canvas').toDataURL('image/png');
    a.click();
  };
  return (
    <Shell wind hum={0.35}>
      <Stage controlsRef={controls} camera={[26, 17, 32]}>
        <Scene controlsRef={controls} />
      </Stage>
      <Hud shot={shot} />
    </Shell>
  );
}
