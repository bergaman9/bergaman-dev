'use client';
import { useMemo } from 'react';
import { Box, Cyl, Cable, Hot, Label, Tree, Ground, Tag } from '../parts';
import { TEX } from '../textures';
import { useCameraTo } from '../Stage';
import { useApt, VIEWS, PHASE_COL } from './store';

const FH = 3, FLOORS = 4;
const flatPos = (i) => ({ x: i % 2 === 0 ? -2.1 : 2.1, y: (Math.floor(i / 2) + 1) * FH, z: 0.1 });

function Building() {
  const s = useApt();
  const facade = useMemo(() => TEX.facade(4, 5), []);
  const wood = useMemo(() => TEX.wood(2, 2), []);
  const conc = useMemo(() => TEX.concrete(3, 1), []);
  const op = s.ghost ? 0.18 : 1;
  const wall = { transparent: true, opacity: op, depthWrite: !s.ghost, map: facade, roughness: 0.9 };
  const W = 8, D = 5, T = FH * FLOORS;
  return (
    <group>
      <Box size={[W + 0.6, 0.3, D + 0.6]} position={[0, -0.15, 0]} color="#aaaca8" mat={{ map: conc }} />
      {/* dış duvarlar */}
      <Box size={[W, T, 0.2]} position={[0, T / 2, -D / 2]} color="#cfc6b4" mat={wall} />
      <Box size={[W, T, 0.2]} position={[0, T / 2, D / 2]} color="#cfc6b4" mat={wall} />
      <Box size={[0.2, T, D]} position={[-W / 2, T / 2, 0]} color="#cfc6b4" mat={wall} />
      <Box size={[0.2, T, D]} position={[W / 2, T / 2, 0]} color="#cfc6b4" mat={wall} />
      {/* ortak duvar (daireleri ayırır) */}
      {[1, 2, 3].map((f) => <Box key={f} size={[0.15, FH, D]} position={[0, f * FH + FH / 2, 0]} color="#e7e2d6" mat={{ transparent: true, opacity: op + 0.1 }} />)}
      {/* döşemeler */}
      {Array.from({ length: FLOORS + 1 }, (_, f) => (
        <Box key={f} size={[W, 0.2, D]} position={[0, f * FH, 0]} color="#d8d2c2" mat={f > 0 ? { map: wood } : undefined} />
      ))}
      {/* çatı */}
      <Box size={[W + 0.8, 0.3, D + 0.8]} position={[0, T + 0.15, 0]} color="#8f4a3c" />
    </group>
  );
}

function Flats() {
  const s = useApt();
  return s.flats.map((f, i) => {
    const { x, y, z } = flatPos(i);
    const on = s.on[i] && s.mainOn;
    const sel = s.sel === i;
    return (
      <group key={f.id} position={[x, y, z]}>
        <Hot onClick={() => { s.select(i); s.show('daire'); }} onHint={s.setHint} hint={`${f.name}: ${f.P} W, ${f.phase} · hesabı göstermek için tıklayın`}>
          <Box size={[3.4, 2.5, 4.4]} position={[0, 1.4, 0]} color="#fff" mat={{ transparent: true, opacity: 0.001, depthWrite: false }} shadow={false} />
        </Hot>
        {/* oda içi: koltuk ve masa */}
        <Box size={[1.5, 0.45, 0.7]} position={[0, 0.35, 1.2]} color="#6f7f9a" />
        <Box size={[0.9, 0.05, 0.9]} position={[0, 0.4, -0.5]} color="#9a7b55" />
        {/* tavan lambası */}
        <Cyl r={0.2} h={0.05} position={[0, 2.7, 0]} color="#fff1c9" mat={{ emissive: on ? '#ffd36a' : '#000', emissiveIntensity: on ? 2.4 : 0 }} seg={24} />
        {on && !s.noLights && <pointLight position={[0, 2.3, 0]} intensity={9} distance={7} decay={2} color="#ffe0b0" />}
        {/* ön pencere */}
        <Box size={[1.6, 1.2, 0.06]} position={[0, 1.5, 2.3]} color="#a9d4f5" mat={{ transparent: true, opacity: 0.5, emissive: on ? '#ffd9a0' : '#000', emissiveIntensity: on ? 0.8 : 0, roughness: 0.05 }} shadow={false} />
        {sel && <Box size={[3.4, 0.05, 4.4]} position={[0, 0.12, 0]} color="#e8c547" mat={{ emissive: '#e8c547', emissiveIntensity: 1, transparent: true, opacity: 0.6 }} shadow={false} />}
        {s.labels && <Label position={[0, 2.2, 0]}>{`${f.name} · ${f.phase}`}</Label>}
        {/* kat girişinden daireye bağlantı kablosu */}
        <Cable pts={[[(x < 0 ? 1.6 : -1.6) - x * 0, 0.5, -2.2 - z], [(x < 0 ? 0.9 : -0.9), 0.5, -2.2 - z], [x < 0 ? -0.2 : 0.2, 1.2, -1 - z]]} r={0.015} color={PHASE_COL[f.phase]} mat={{ transparent: true, opacity: on ? 1 : 0.4 }} />
      </group>
    );
  });
}

function Riser() {
  const s = useApt();
  const on = s.mainOn;
  const col = (c) => ({ color: c, mat: { transparent: true, opacity: on ? 1 : 0.4 } });
  const T = FH * FLOORS;
  return (
    <group>
      {Object.entries(PHASE_COL).map(([ph, c], i) => <Cable key={ph} pts={[[-0.15 + i * 0.1, 1.9, -2.3], [-0.15 + i * 0.1, T - 0.3, -2.3]]} r={0.04} {...col(c)} onClick={() => s.show('kolon')} onHint={s.setHint} hint={`Kolon hattı ${ph}: bilgi için tıklayın`} />)}
      <Cable pts={[[0.25, 1.9, -2.3], [0.25, T - 0.3, -2.3]]} r={0.04} {...col('#3b82f6')} />
      <Cable pts={[[0.35, 1.9, -2.3], [0.35, T - 0.3, -2.3]]} r={0.025} {...col('#d4c83a')} />
      {[1, 2, 3].map((f) => <Box key={f} size={[0.7, 0.5, 0.15]} position={[0.1, f * FH + 0.8, -2.3]} color="#d2d8dd" mat={{ metalness: 0.3 }} />)}
      {/* kat besleme: kolondan daireye faz kablosu */}
      {s.flats.map((f, i) => {
        const y = Math.floor(i / 2 + 1) * FH + 0.8, x = i % 2 === 0 ? -1.6 : 1.6;
        return <Cable key={i} pts={[[0.1, y, -2.25], [x * 0.5, y, -2.1], [x, 0.6 + y - 0.8 + 0.2, -1.8]]} r={0.012} color={PHASE_COL[f.phase]} mat={{ transparent: true, opacity: s.on[i] && on ? 1 : 0.35 }} />;
      })}
      {s.labels && <Label position={[0.1, T + 0.6, -2.3]}>Kolon hattı</Label>}
    </group>
  );
}

function MeterRoom() {
  const s = useApt();
  const rows = [[-2.5, 1.3], [-2.5, 1.9], [-1.0, 1.3], [-1.0, 1.9], [0.5, 1.3], [0.5, 1.9]];
  return (
    <group position={[0, 0, -2.0]}>
      <Hot position={[-1.2, 1.55, 0]} onClick={() => s.show('sayac')} onHint={s.setHint} hint="Sayaç panosu: bilgi için tıklayın">
        <Box size={[4.4, 1.5, 0.18]} color="#e9ebe9" mat={{ metalness: 0.3, roughness: 0.4 }} />
      </Hot>
      {s.flats.map((f, i) => {
        const [x, y] = rows[i];
        return (
          <group key={f.id} position={[x + 0.3, y - 0.1 + (i % 2 === 0 ? 0.1 : 0), 0.15]}>
            <Box size={[0.35, 0.28, 0.1]} color="#d2d8dd" />
            <Box size={[0.2, 0.08, 0.01]} position={[0, 0.06, 0.056]} color="#a8f0b4" mat={{ emissive: '#2fbf56', emissiveIntensity: s.on[i] && s.mainOn ? 1.4 : 0 }} shadow={false} />
            <Tag position={[0, -0.06, 0.056]} size={0.03} color="#fff">{`D${i + 1} ${f.phase}`}</Tag>
            <Hot position={[0.28, -0.02, 0.03]} onClick={() => s.clickFlat(i)} onHint={s.setHint} hint={`D${i + 1} sigortası: ${s.on[i] ? 'kapatmak' : 'açmak'} için tıklayın`}>
              <Box size={[0.1, 0.2, 0.07]} color="#f3f3ef" />
              <Box size={[0.04, 0.05, 0.03]} position={[0, s.on[i] ? 0.03 : -0.03, 0.05]} color={s.on[i] ? '#23272d' : '#ef4444'} shadow={false} />
            </Hot>
          </group>
        );
      })}
      <Hot position={[1.7, 1.55, 0.12]} onClick={s.clickMain} onHint={s.setHint} hint={s.mainOn ? 'Bina ana şalteri: kapatmak için tıklayın' : 'Bina ana şalteri: açmak için tıklayın'}>
        <Box size={[0.4, 0.6, 0.18]} color="#f3f3ef" />
        <Box size={[0.08, 0.14, 0.05]} position={[0, s.mainOn ? 0.1 : -0.1, 0.1]} color={s.mainOn ? '#23272d' : '#ef4444'} shadow={false} />
        <Tag position={[0, -0.22, 0.1]} size={0.05}>{`${s.mainA} A`}</Tag>
      </Hot>
      {s.labels && <Label position={[-1.2, 2.5, 0.2]}>Sayaç panosu</Label>}
      {s.labels && <Label position={[1.7, 2.1, 0.2]}>Ana şalter</Label>}
    </group>
  );
}

function Grid() {
  const s = useApt();
  const hint = s.setHint;
  const on = s.mainOn;
  const mat = { transparent: true, opacity: on ? 1 : 0.4 };
  return (
    <group>
      {/* trafo */}
      <Hot position={[-6.4, 0, -1]} onClick={() => s.show('trafo')} onHint={hint} hint="Dağıtım trafosu: bilgi için tıklayın">
        <Box size={[1.6, 2.2, 1.4]} position={[0, 1.1, 0]} color="#a8b0a0" mat={{ roughness: 0.7, metalness: 0.25 }} />
        <Box size={[1.7, 0.1, 1.5]} position={[0, 2.25, 0]} color="#6d756a" />
        {[-0.5, 0, 0.5].map((x) => <Cyl key={x} r={0.05} h={0.4} position={[x, 2.5, 0]} color="#cfc9bd" seg={12} />)}
        <Tag position={[0, 1.2, 0.71]} size={0.14} color="#1b1f24">{'TRAFO\n400/230 V'}</Tag>
      </Hot>
      {Object.entries(PHASE_COL).map(([ph, c], i) => (
        <Cable key={ph} pts={[[-6.4 + (i - 1) * 0.5, 2.7, -1], [-5, 3, -3], [-3, 2.4, -3.2], [-0.4 + i * 0.1, 1.9, -2.3]]} r={0.02} color={c} mat={mat} />
      ))}
      <Cable pts={[[-6.4, 0.5, -0.3], [-6.4, 0.05, 0.5], [-4, 0.05, 0.5], [-4, 0.05, -2.2], [0.1, 0.05, -2.2], [0.35, 1.9, -2.2]]} r={0.02} color="#3b82f6" mat={mat} />
      {s.labels && <Label position={[-6.4, 3.2, -1]}>Trafo 400/230 V</Label>}
    </group>
  );
}

export default function AptScene({ controlsRef }) {
  const s = useApt();
  useCameraTo(controlsRef, VIEWS, s.view, s.nonce);
  const road = useMemo(() => TEX.asphalt(10, 1), []);
  return (
    <>
      <Ground size={[80, 60]} />
      <Building />
      <Flats />
      <Riser />
      <MeterRoom />
      <Grid />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 6]} receiveShadow>
        <planeGeometry args={[60, 3]} />
        <meshStandardMaterial map={road} roughness={0.95} />
      </mesh>
      {[[-9, 4, 1.3], [9, 4, 1.2], [10, -3, 1.4], [-10, -5, 1.1], [7, 9, 1]].map(([x, z, k], i) => <Tree key={i} position={[x, 0, z]} s={k} />)}
    </>
  );
}
