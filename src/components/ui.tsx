import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import type { Brand } from '../config/brandConfig';
import { mediaSlots, type SlotName } from '../config/mediaSlots';

const asset = (s: string) => (s.startsWith('/') ? import.meta.env.BASE_URL + s.slice(1) : s);

export function Logo({ brand }: { brand: Brand }) {
  const [bad, setBad] = useState('');
  if (brand.logoUrl && bad !== brand.logoUrl)
    return <img src={asset(brand.logoUrl)} alt={brand.nameAr} onError={() => setBad(brand.logoUrl)} className="h-10 w-10 object-contain" />;
  return (
    <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden>
      <path d="M4 19 20 5l16 14v17H4z" fill="var(--primary)" />
      <path d="M12 24q8-8 16 0M16 29q4-4 8 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="33" r="2" fill="var(--accent)" />
    </svg>
  );
}

/** المشهد الافتراضي: مخطط بيت تنتشر منه حلقات الإشارة */
function Scene() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-ink" aria-hidden>
      <path d="M30 30H370V270H30ZM160 30V110M160 160V270M160 160H260M300 160H370" stroke="#8FB8B8" strokeWidth="5" fill="none" />
      {[0, 1, 2].map((k) => (
        <motion.circle key={k} cx="210" cy="115" fill="none" stroke="var(--accent)" strokeWidth="3"
          initial={{ r: 30 + k * 40, opacity: 0.8 - k * 0.25 }}
          animate={{ opacity: [0.15, 0.9, 0.15] }} transition={{ duration: 2.4, delay: k * 0.4, repeat: Infinity }} />
      ))}
      <rect x="192" y="107" width="36" height="18" rx="5" fill="var(--accent)" />
      <circle cx="80" cy="225" r="7" fill="#8FB8B8" /><circle cx="335" cy="220" r="7" fill="#8FB8B8" />
    </svg>
  );
}

export function EditableMediaSlot({ name }: { name: SlotName }) {
  const { src, alt, aspect } = mediaSlots[name];
  const [failed, setFailed] = useState(false);
  return (
    <div className="overflow-hidden rounded-3xl" style={{ aspectRatio: aspect }}>
      {src && !failed ? <img src={asset(src)} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" /> : <div role="img" aria-label={alt} className="h-full"><Scene /></div>}
    </div>
  );
}

export function CountUp({ to }: { to: number }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduce) return setV(to);
    const a = animate(0, to, { duration: 1, onUpdate: (x) => setV(Math.round(x)) });
    return () => a.stop();
  }, [to, reduce]);
  return <span dir="ltr">{v}</span>;
}

export const Reveal = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <motion.section className={`panel ${className}`} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 'some' }}>{children}</motion.section>
);
