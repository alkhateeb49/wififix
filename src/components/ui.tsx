import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import type { Brand } from '../config/brandConfig';
import { mediaSlots, type SlotName } from '../config/mediaSlots';

const asset = (s: string) => (s.startsWith('/') ? import.meta.env.BASE_URL + s.slice(1) : s);

export function Logo({ brand }: { brand: Brand }) {
  const [bad, setBad] = useState('');
  if (brand.logoUrl && bad !== brand.logoUrl)
    return <img src={asset(brand.logoUrl)} alt={brand.nameAr} onError={() => setBad(brand.logoUrl)} className="h-20 w-20 object-contain" />;
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
      <path d="M4 19 20 5l16 14v17H4z" fill="var(--primary)" />
      <path d="M12 24q8-8 16 0M16 29q4-4 8 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="33" r="2" fill="var(--accent)" />
    </svg>
  );
}

const A = 'var(--accent)', W = '#8FB8B8';
const Router = ({ x, y, dim }: { x: number; y: number; dim?: boolean }) => <rect x={x - 18} y={y - 9} width="36" height="18" rx="5" fill={dim ? W : A} opacity={dim ? 0.5 : 1} />;
const Rings = ({ x, y, r = 30 }: { x: number; y: number; r?: number }) => (
  <>{[0, 1, 2].map((k) => <motion.circle key={k} cx={x} cy={y} r={r + k * 34} fill="none" stroke={A} strokeWidth="3" animate={{ opacity: [0.1, 0.8, 0.1] }} transition={{ duration: 2.4, delay: k * 0.4, repeat: Infinity }} />)}</>
);

/** رسوم افتراضية لكل نصيحة. استبدلها بصورك من mediaSlots.ts */
function Scene({ kind }: { kind: SlotName }) {
  let body: ReactNode;
  if (kind === 'move') body = <><Router x={85} y={60} dim /><motion.path d="M110 68 185 108" stroke={A} strokeWidth="4" strokeDasharray="8 8" fill="none" animate={{ strokeDashoffset: [0, -32] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} /><Rings x={210} y={115} /><Router x={210} y={115} /></>;
  else if (kind === 'mesh') body = <><path d="M210 115 85 60M210 115 330 165" stroke={W} strokeWidth="3" strokeDasharray="6 6" /><Rings x={85} y={60} r={14} /><Rings x={330} y={165} r={14} /><Router x={210} y={115} /><circle cx="85" cy="60" r="9" fill={A} /><circle cx="330" cy="165" r="9" fill={A} /></>;
  else if (kind === 'plan') body = <><path d="M110 170A90 90 0 0 1 290 170" stroke={W} strokeWidth="14" fill="none" strokeLinecap="round" /><motion.line x1="200" y1="170" x2="200" y2="105" stroke={A} strokeWidth="6" strokeLinecap="round" style={{ originX: '200px', originY: '170px' }} initial={{ rotate: -70 }} animate={{ rotate: [-70, 50, 30] }} transition={{ duration: 2 }} /><circle cx="200" cy="170" r="10" fill={A} /></>;
  else if (kind === 'upload') body = <><motion.path d="M140 160V70M118 92 140 68 162 92" stroke={A} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" animate={{ y: [4, -6, 4] }} transition={{ duration: 1.6, repeat: Infinity }} /><motion.path d="M260 70V160M238 138 260 162 282 138" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" animate={{ y: [-4, 6, -4] }} transition={{ duration: 1.6, repeat: Infinity }} /></>;
  else if (kind === 'latency') body = <motion.path d="M40 125H140L160 70 190 175 215 100 235 125H360" stroke={A} strokeWidth="5" fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray={1} initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: [1, 0, 0] }} transition={{ duration: 2.2, repeat: Infinity }} />;
  else if (kind === 'channel') body = <>{[[40, 160, W], [100, 220, '#fff'], [160, 280, A]].map(([a, b, c], k) => <motion.path key={k} d={`M${a} 190Q${(+a + +b) / 2} 40 ${b} 190`} stroke={c as string} strokeWidth="5" fill="none" animate={{ opacity: [0.35, 1, 0.35] }} transition={{ duration: 2.4, delay: k * 0.5, repeat: Infinity }} />)}</>;
  else if (kind === 'good') body = <><Rings x={200} y={112} r={36} /><circle cx="200" cy="112" r="34" fill={A} /><path d="m183 112 12 12 24-26" stroke="#0F2F33" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" /></>;
  else body = <><Rings x={210} y={115} /><Router x={210} y={115} /><circle cx="80" cy="190" r="7" fill={W} /><circle cx="335" cy="190" r="7" fill={W} /></>;
  return (
    <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-ink" aria-hidden>
      <path d="M20 20H380V205H20ZM150 20V85M150 130V205M150 130H260M300 130H380" stroke={W} strokeWidth="4" fill="none" opacity="0.35" />
      {body}
    </svg>
  );
}

export function EditableMediaSlot({ name }: { name: SlotName }) {
  const { src, alt, aspect } = mediaSlots[name];
  const [failed, setFailed] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl" style={{ aspectRatio: aspect }}>
      {src && !failed ? <img src={asset(src)} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" /> : <div role="img" aria-label={alt} className="h-full"><Scene kind={name} /></div>}
    </div>
  );
}

export function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) { setV(to); return; }
    const a = animate(0, to, { duration: 1, onUpdate: setV });
    return () => a.stop();
  }, [to, reduce]);
  return <span dir="ltr">{v.toFixed(decimals)}</span>;
}

export const Reveal = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <motion.section className={`panel ${className}`} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 'some' }}>{children}</motion.section>
);
