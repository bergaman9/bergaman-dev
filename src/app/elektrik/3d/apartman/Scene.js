'use client';
import { useMemo } from 'react';
import { Box, Cyl, Cable, Hot, Label, Tree, Ground, Tag } from '../parts';
import { TEX, pbr } from '../textures';
import { useCameraTo, AnchorTracker } from '../Stage';
import { Street, Lamp, Car, carColor, carType, Block, Fence, PoleLine, StreetProps, makeGround, obs } from '../world';
import Walker from '../Walker';
import { useApt, VIEWS, PHASE_COL } from './store';

const FH = 3, FLOORS = 4;
const flatPos = (i) => ({ x: i % 2 === 0 ? -2.1 : 2.1, y: (Math.floor(i / 2) + 1) * FH, z: 0.1 });

const W = 8, D = 5, T = FH * FLOORS;
const WIN = { w: 1.6, y0: 0.95, y1: 2.2 };

/** Bir kat yüksekliğinde duvar: boşluklar (kapı/pencere) kesilir. */
function StoreyWall({ axis, fixed, f, openings, tex, color, ghost }) {
  const len = axis === 'x' ? W : D;
  const y = f * FH;
  const pieces = [];
  let cur = -len / 2;
  [...openings].sort((p, q) => p.c - q.c).forEach((o) => {
    const x0 = o.c - o.w / 2, x1 = o.c + o.w / 2;
    pieces.push([cur, x0, 0, FH]);
    if (o.y0 > 0) pieces.push([x0, x1, 0, o.y0]);
    if (o.y1 < FH) pieces.push([x0, x1, o.y1, FH]);
    cur = x1;
  });
  pieces.push([cur, len / 2, 0, FH]);
  return pieces.filter(([a, c]) => c - a > 0.001).map(([a, c, h0, h1], i) => {
    const l = c - a, mid = (a + c) / 2, h = h1 - h0;
    const size = axis === 'x' ? [l, h, 0.25] : [0.25, h, l];
    const pos = axis === 'x' ? [mid, y + 0.1 + h0 + h / 2, fixed] : [fixed, y + 0.1 + h0 + h / 2, mid];
    return <Box key={i} size={size} position={pos} mat={{ ...pbr(tex, { n: 1.2, r: 0.92 }), color, transparent: ghost, opacity: ghost ? 0.15 : 1, depthWrite: !ghost }} />;
  });
}

function Building() {
  const s = useApt();
  const facade = useMemo(() => TEX.stucco(1.6, 1.6), []);
  const stone = useMemo(() => TEX.stucco(1.2, 1.2), []);
  const wood = useMemo(() => TEX.wood(2, 2), []);
  const conc = useMemo(() => TEX.concrete(4, 3), []);
  const g = s.ghost;
  const front = (f) => (f === 0
    ? [{ c: 0, w: 1.4, y0: 0, y1: 2.3 }, { c: -2.7, w: 1.2, y0: 0.95, y1: 2.0 }, { c: 2.7, w: 1.2, y0: 0.95, y1: 2.0 }]
    : [{ c: -2.1, w: WIN.w, y0: WIN.y0, y1: WIN.y1 }, { c: 2.1, w: WIN.w, y0: WIN.y0, y1: WIN.y1 }]);
  const back = (f) => (f === 0 ? [] : [{ c: -2.1, w: 1, y0: 1.2, y1: 2.0 }, { c: 2.1, w: 1, y0: 1.2, y1: 2.0 }]);
  const glass = { transparent: true, opacity: 0.35, roughness: 0.03, metalness: 0.2, envMapIntensity: 2, depthWrite: false };
  const frame = '#f1f1ee';
  return (
    <group>
      <Box size={[W + 1, 0.3, D + 1]} position={[0, -0.15, 0]} color="#fff" mat={pbr(conc, { r: 0.95 })} />
      {Array.from({ length: FLOORS }, (_, f) => {
        const tex = f === 0 ? stone : facade;
        return (
          <group key={f}>
            <StoreyWall axis="x" fixed={D / 2} f={f} openings={front(f)} tex={tex} color={f === 0 ? '#8d7a66' : '#e9cfa6'} ghost={g} />
            <StoreyWall axis="x" fixed={-D / 2} f={f} openings={back(f)} tex={tex} color={f === 0 ? '#8d7a66' : '#e9cfa6'} ghost={g} />
            <StoreyWall axis="z" fixed={-W / 2} f={f} openings={[]} tex={tex} color={f === 0 ? '#8d7a66' : '#e9cfa6'} ghost={g} />
            <StoreyWall axis="z" fixed={W / 2} f={f} openings={[]} tex={tex} color={f === 0 ? '#8d7a66' : '#e9cfa6'} ghost={g} />
            {/* pencere camı ve çerçeve */}
            {front(f).filter((o) => o.y0 > 0).map((o, i) => {
              const flat = f > 0 ? (f - 1) * 2 + (o.c < 0 ? 0 : 1) : -1;
              const lit = flat >= 0 && s.on[flat] && s.mainOn;
              const yc = f * FH + 0.1 + (o.y0 + o.y1) / 2, h = o.y1 - o.y0;
              return (
                <group key={i} position={[o.c, yc, D / 2]}>
                  <Box size={[o.w, h, 0.04]} color="#bcd8f0" mat={{ ...glass, emissive: lit ? '#ffd9a0' : '#000', emissiveIntensity: lit ? 0.22 : 0 }} shadow={false} />
                  <Box size={[o.w + 0.1, 0.06, 0.12]} position={[0, h / 2, 0.02]} color={frame} />
                  <Box size={[o.w + 0.1, 0.06, 0.12]} position={[0, -h / 2, 0.02]} color={frame} />
                  <Box size={[0.06, h, 0.12]} position={[-o.w / 2, 0, 0.02]} color={frame} />
                  <Box size={[0.06, h, 0.12]} position={[o.w / 2, 0, 0.02]} color={frame} />
                  <Box size={[0.04, h, 0.1]} position={[0, 0, 0.02]} color={frame} />
                  <Box size={[o.w + 0.4, 0.08, 0.28]} position={[0, -h / 2 - 0.06, 0.12]} color="#e6e1d6" />
                </group>
              );
            })}
            {/* kat silmesi */}
            <Box size={[W + 0.3, 0.14, D + 0.3]} position={[0, f * FH + 0.02, 0]} color="#fff" mat={{ ...pbr(facade, { r: 0.9 }), color: '#f4efe4', transparent: g, opacity: g ? 0.25 : 1 }} />
          </group>
        );
      })}
      {/* giriş kapısı, sundurma ve basamaklar */}
      <Box size={[1.4, 2.3, 0.05]} position={[0, 1.25, D / 2]} color="#233140" mat={{ ...glass, opacity: 0.55, metalness: 0.4 }} shadow={false} />
      <Box size={[2.4, 0.12, 1.3]} position={[0, 2.62, D / 2 + 0.5]} color="#cfd0cc" />
      {[0, 1, 2].map((i) => <Box key={i} size={[2.2 - i * 0.1, 0.12, 0.45]} position={[0, 0.06 + i * 0.0, D / 2 + 0.7 + (2 - i) * 0.4]} color="#b4b6b2" mat={{ ...pbr(conc, { r: 0.95 }) }} />)}
      {/* iç döşemeler */}
      {Array.from({ length: FLOORS }, (_, f) => f > 0 && (
        <Box key={f} size={[W - 0.2, 0.2, D - 0.2]} position={[0, f * FH, 0]} color="#fff" mat={{ ...pbr(wood, { r: 0.55, n: 0.8 }), transparent: true, opacity: g ? 0.6 : 1 }} />
      ))}
      <Box size={[0.15, T, D - 0.3]} position={[0, T / 2 + 0.1, 0]} color="#e7e2d6" mat={{ transparent: true, opacity: g ? 0.18 : 1 }} />
      {/* balkonlar */}
      {[1, 2, 3].map((f) => (
        <group key={f} position={[0, f * FH + 0.1, D / 2 + 0.55]}>
          <Box size={[W - 0.6, 0.14, 1.1]} color="#d4d3cd" mat={pbr(conc, { r: 0.9 })} />
          <Box size={[W - 0.6, 0.05, 0.05]} position={[0, 1.0, 0.5]} color="#2b2f33" />
          {[-1, 1].map((k) => (
            <group key={k} position={[k * ((W - 0.6) / 2 - 0.03), 0, 0]}>
              <Box size={[0.05, 0.05, 1.05]} position={[0, 1.0, 0]} color="#2b2f33" />
              {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => <Box key={z} size={[0.03, 0.95, 0.03]} position={[0, 0.5, z]} color="#2b2f33" shadow={false} />)}
            </group>
          ))}
          {/* iki daireyi ayıran bölme */}
          <Box size={[0.1, 1.7, 1.05]} position={[0, 0.9, 0]} mat={{ ...pbr(facade), color: '#f4efe4', transparent: g, opacity: g ? 0.25 : 1 }} />
          {Array.from({ length: 49 }, (_, i) => <Box key={i} size={[0.018, 0.95, 0.018]} position={[-(W - 0.6) / 2 + 0.1 + i * ((W - 0.8) / 48), 0.5, 0.5]} color="#2b2f33" shadow={false} />)}
        </group>
      ))}
      {/* çatı ve korkuluk */}
      <Box size={[W + 0.2, 0.25, D + 0.2]} position={[0, T + 0.2, 0]} color="#fff" mat={{ ...pbr(conc, { r: 0.95 }), transparent: true, opacity: g ? 0.2 : 1 }} />
      {[[0, D / 2 + 0.05, W + 0.3, 0.2], [0, -D / 2 - 0.05, W + 0.3, 0.2]].map(([x, z, w], i) => <Box key={i} size={[w, 0.6, 0.2]} position={[x, T + 0.6, z]} color="#fff" mat={{ ...pbr(facade, { r: 0.92 }), color: '#f4efe4', transparent: g, opacity: g ? 0.2 : 1 }} />)}
      {[-W / 2 - 0.05, W / 2 + 0.05].map((x, i) => <Box key={i} size={[0.2, 0.6, D + 0.1]} position={[x, T + 0.6, 0]} color="#fff" mat={{ ...pbr(facade, { r: 0.92 }), color: '#f4efe4', transparent: g, opacity: g ? 0.2 : 1 }} />)}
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
        {sel && <Box size={[3.4, 0.05, 4.4]} position={[0, 0.12, 0]} color="#e8c547" mat={{ emissive: '#e8c547', emissiveIntensity: 1, transparent: true, opacity: 0.6 }} shadow={false} />}
        {s.labels && <Label position={[0, 2.2, 0]} near={20}>{`D${i + 1} · ${f.phase}`}</Label>}
        {/* kat girişinden daireye bağlantı kablosu */}
        <Cable pts={[[(x < 0 ? 1.6 : -1.6) - x * 0, 0.5, -2.2 - z], [(x < 0 ? 0.9 : -0.9), 0.5, -2.2 - z], [x < 0 ? -0.2 : 0.2, 1.2, -1 - z]]} r={0.015} color={PHASE_COL[f.phase]} mat={{ transparent: true, opacity: on ? 1 : 0.4 }} />
      </group>
    );
  });
}

function Riser() {
  const s = useApt();
  const on = s.mainOn;
  const stripe = useMemo(() => TEX.earthStripe(), []);
  const col = (c) => ({ color: c, mat: { transparent: true, opacity: on ? 1 : 0.4 } });
  const T = FH * FLOORS;
  return (
    <group>
      {Object.entries(PHASE_COL).map(([ph, c], i) => <Cable key={ph} pts={[[-0.15 + i * 0.1, 1.9, -2.3], [-0.15 + i * 0.1, T - 0.3, -2.3]]} r={0.04} {...col(c)} onClick={() => s.show('kolon')} onHint={s.setHint} hint={`Kolon hattı ${ph}: bilgi için tıklayın`} />)}
      <Cable pts={[[0.25, 1.9, -2.3], [0.25, T - 0.3, -2.3]]} r={0.04} {...col('#15181c')} />
      <Cable pts={[[0.35, 1.9, -2.3], [0.35, T - 0.3, -2.3]]} r={0.025} color="#fff" mat={{ map: stripe }} />
      {[1, 2, 3].map((f) => <Box key={f} size={[0.7, 0.5, 0.15]} position={[0.1, f * FH + 0.8, -2.3]} color="#d2d8dd" mat={{ metalness: 0.3 }} />)}
      {/* kat besleme: kolondan daireye faz kablosu */}
      {s.flats.map((f, i) => {
        const y = Math.floor(i / 2 + 1) * FH + 0.8, x = i % 2 === 0 ? -1.6 : 1.6;
        return <Cable key={i} pts={[[0.1, y, -2.25], [x * 0.5, y, -2.1], [x, 0.6 + y - 0.8 + 0.2, -1.8]]} r={0.012} color={PHASE_COL[f.phase]} mat={{ transparent: true, opacity: s.on[i] && on ? 1 : 0.35 }} />;
      })}
      {s.labels && <Label position={[0.1, T + 0.6, -2.3]} near={26}>Kolon hattı</Label>}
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
      <pointLight position={[0, 2.5, 1.2]} intensity={s.mainOn ? 7 : 2} distance={9} decay={2} color="#fff3dc" />
      {s.labels && <Label position={[-1.2, 2.5, 0.2]} near={8}>Sayaç panosu</Label>}
      {s.labels && <Label position={[1.7, 2.1, 0.2]} near={8}>Ana şalter</Label>}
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
      <Cable pts={[[-6.4, 0.5, -0.3], [-6.4, 0.05, 0.5], [-4, 0.05, 0.5], [-4, 0.05, -2.2], [0.1, 0.05, -2.2], [0.35, 1.9, -2.2]]} r={0.02} color="#15181c" mat={mat} />
      {s.labels && <Label position={[-6.4, 3.2, -1]} near={18}>Trafo 400/230 V</Label>}
    </group>
  );
}

function Neighborhood() {
  return (
    <group>
      <Street z={13} width={7} />
      <Street z={-14} width={7} />
      <StreetProps z={13} side={-1} /><StreetProps z={-14} side={1} shift={-3} />
      <PoleLine xs={[-36, -18, 0, 18, 36]} z={-9.4} h={8} />
      <Fence from={[-8.5, -8]} to={[8.5, -8]} /><Fence from={[-8.5, -8]} to={[-8.5, 8]} /><Fence from={[8.5, -8]} to={[8.5, 8]} />
      <Fence from={[-8.5, 8]} to={[-2, 8]} /><Fence from={[2, 8]} to={[8.5, 8]} />
      <Block position={[-16, 0, 0]} size={[9, 12, 6]} floors={4} color="#d4c8b0" seed={1} />
      <Block position={[16, 0, 0]} size={[9, 9, 6]} floors={3} color="#c9c2b2" seed={2} />
      <Block position={[-14, 0, 25]} size={[10, 12, 7]} floors={4} color="#cfc6b4" rot={Math.PI} seed={3} />
      <Block position={[16, 0, 25]} size={[9, 9, 7]} floors={3} color="#d9cdb5" rot={Math.PI} seed={4} />
      <Block position={[-32, 0, 3]} size={[8, 6, 6]} floors={2} color="#d6d0c2" seed={5} />
      {[-26, -12, 14, 30].map((x) => <Lamp key={x} position={[x, 0, 9.3]} rot={-Math.PI / 2} />)}
      {[-28, -10, 6, 24].map((x) => <Lamp key={x} position={[x, 0, -10.3]} rot={Math.PI / 2} />)}
      {[[-14, 11.2, 0], [-2, 11.2, 0], [9, 11.2, 0], [4, 14.8, Math.PI], [-20, 14.8, Math.PI], [20, 14.8, Math.PI]].map(([x, z, r], i) => <Car key={i} position={[x, 0, z]} rotation={r} color={carColor(i)} type={carType(i)} taxi={i === 4} />)}
      {[[-9, 10, 1.2], [10, 10.6, 1.1], [-26, 10, 1.3], [26, 10, 1.2], [-22, -6, 1.3], [24, -6, 1.2]].map(([x, z, k], i) => <Tree key={i} position={[x, 0, z]} s={k} />)}
    </group>
  );
}

const GROUND = makeGround([{ z: -14, width: 7 }, { z: 13, width: 7 }]);
const OBST = [
  ...[[-14, 11.2], [-2, 11.2], [9, 11.2], [4, 14.8], [-20, 14.8], [20, 14.8]].map(([x, z]) => obs(x, z, 4.4, 1.9)),
  { x0: -4.4, x1: 4.4, z0: -2.7, z1: 3.8 }, { x0: -20.6, x1: -11.4, z0: -3, z1: 3 }, { x0: 11.4, x1: 20.6, z0: -3, z1: 3 },
  { x0: -19, x1: -9, z0: 21.5, z1: 28.5 }, { x0: 11.5, x1: 20.5, z0: 21.5, z1: 28.5 }, { x0: -36, x1: -28, z0: 0, z1: 6 },
  { x0: -8.6, x1: 8.6, z0: -8.1, z1: -7.9 }, { x0: -8.6, x1: -8.4, z0: -8, z1: 8 }, { x0: 8.4, x1: 8.6, z0: -8, z1: 8 },
];

export default function AptScene({ controlsRef }) {
  const s = useApt();
  useCameraTo(controlsRef, VIEWS, s.view, s.nonce);
  return (
    <>
      <AnchorTracker anchor={s.info?.a} />
      <Ground size={[640, 640]} />
      <Building />
      <Flats />
      <Riser />
      <MeterRoom />
      <Grid />
      <Neighborhood />
      <Walker active={s.walk} controlsRef={controlsRef} start={[0, 0, 13]} obstacles={OBST} ground={GROUND} onExit={() => useApt.setState({ walk: false })} />
    </>
  );
}
