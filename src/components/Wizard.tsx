import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { DEFAULT_AREA, type Inputs, type Point } from '../utils/estimatorEngine';
import { measure, type Phase } from '../utils/speedTest';
import { CountUp } from './ui';

const initial: Inputs = { home: 'small', people: 4, devices: 8, usage: 'medium', peak: true, placement: 'center', near: {}, far: {} };
const card = (on: boolean) => `cursor-pointer rounded-2xl border-2 p-4 transition-colors focus-within:ring-2 focus-within:ring-accent ${on ? 'border-primary bg-mist' : 'border-ink/10 bg-white'}`;

function Choice<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: [T, string, string][]; onChange: (v: T) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map(([v, label, hint]) => (
        <label key={v} className={card(value === v)}>
          <input type="radio" name={name} className="sr-only" checked={value === v} onChange={() => onChange(v)} />
          <b className="block">{label}</b><span className="text-sm opacity-70">{hint}</span>
        </label>
      ))}
    </div>
  );
}

function Switch({ on, label, onChange }: { on: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`${card(on)} mt-5 flex w-full items-center justify-between gap-3 text-start`}>
      <span className="font-semibold">{label}</span>
      <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 ${on ? 'justify-end bg-primary' : 'justify-start bg-ink/20'}`} dir="ltr">
        <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} className="h-5 w-5 rounded-full bg-white" />
      </span>
    </button>
  );
}

function Range({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="mt-5 block">{label}: <b className="text-primary">{value}</b>
      <input type="range" dir="ltr" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

const PHASES: [Phase, string][] = [['ping', 'زمن الاستجابة'], ['down', 'التنزيل'], ['up', 'الرفع']];

/** أنيميشن أثناء القياس: موجات تنتشر + المرحلة الحالية */
function Measuring({ phase, live }: { phase: Phase; live?: number }) {
  const idx = PHASES.findIndex(([p]) => p === phase);
  return (
    <div className="flex flex-col items-center py-4" role="status" aria-live="polite">
      <div className="relative h-24 w-24">
        {[0, 1, 2].map((k) => <motion.span key={k} className="absolute inset-0 rounded-full border-2 border-primary" animate={{ scale: [0.4, 1.3], opacity: [0.8, 0] }} transition={{ duration: 1.8, delay: k * 0.6, repeat: Infinity }} />)}
        <span className="absolute inset-[34px] rounded-full bg-accent" />
      </div>
      <p className="mt-3 font-semibold">نقيس {PHASES[idx][1]}…</p>
      {live !== undefined && <p className="text-sm opacity-70" dir="ltr">↓ {live} Mbps</p>}
      <div className="mt-2 flex gap-2">{PHASES.map(([p], k) => <span key={p} className={`h-2 w-8 rounded-full ${k <= idx ? 'bg-primary' : 'bg-ink/15'}`} />)}</div>
    </div>
  );
}

const Stat = ({ label, value, unit, decimals }: { label: string; value: number; unit: string; decimals: number }) => (
  <div className="rounded-xl bg-white p-2 text-center"><div className="text-xs opacity-70">{label}</div><b className="text-lg text-primary"><CountUp to={value} decimals={decimals} /></b><div className="text-xs opacity-70" dir="ltr">{unit}</div></div>
);

function SpeedCard({ id, title, value, onChange, busy, setBusy }: { id: string; title: string; value: Point; onChange: (p: Point) => void; busy: string | null; setBusy: (b: string | null) => void }) {
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<{ p: Phase; live?: number }>({ p: 'ping' });
  const mine = busy === id;
  const run = async () => {
    setBusy(id); setError(''); onChange({});
    try { onChange(await measure((p, live) => setPhase({ p, live }))); }
    catch { setError('تعذّر القياس. تأكد من اتصالك بالإنترنت وأعد المحاولة.'); }
    setBusy(null);
  };
  const done = value.down !== undefined;
  return (
    <fieldset className={`${card(done)} cursor-default`}>
      <legend className="mb-2 font-semibold">{title}</legend>
      {mine ? <Measuring phase={phase.p} live={phase.live} /> : done ? (
        <div className="grid grid-cols-3 gap-2">
          <Stat label="تنزيل ↓" value={value.down!} unit="Mbps" decimals={1} />
          <Stat label="رفع ↑" value={value.up ?? 0} unit="Mbps" decimals={1} />
          <Stat label="Ping" value={value.ping ?? 0} unit="ms" decimals={0} />
        </div>
      ) : <p className="py-4 text-center text-sm opacity-70">لم يُقَس بعد</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <button type="button" className="btn mt-3 w-full" disabled={busy !== null} onClick={run}>{mine ? 'جارٍ القياس…' : done ? 'أعد القياس' : 'ابدأ القياس هنا'}</button>
    </fieldset>
  );
}

export default function Wizard({ onDone }: { onDone: (i: Inputs) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const set = (p: Partial<Inputs>) => setD((x) => ({ ...x, ...p }));
  const titles = ['ما حجم بيتك؟', 'من يستخدم الإنترنت؟', 'أين الراوتر الآن؟', 'قِس السرعة في مكانين'];
  return (
    <form className="panel mx-auto max-w-2xl" onSubmit={(e) => { e.preventDefault(); if (busy) return; step < 3 ? setStep(step + 1) : onDone(d); }}>
      <div role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1} className="h-2 overflow-hidden rounded-full bg-mist">
        <motion.div className="h-full bg-primary" animate={{ width: `${(step + 1) * 25}%` }} />
      </div>
      <p className="mt-2 text-sm opacity-70">الخطوة {step + 1} من 4</p>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.2 }}>
          <h2 className="my-4 text-2xl font-bold">{titles[step]}</h2>
          {step === 0 && <>
            <Choice name="home" value={d.home} onChange={(home) => set({ home, area: undefined })} options={[['small', 'شقة صغيرة', 'طابق واحد'], ['large', 'شقة كبيرة', 'أو طابق واحد واسع'], ['floors', 'طابقان', 'غالباً بينهما سقف خرساني'], ['villa', 'فيلا أو دوبلكس', 'مساحة كبيرة']]} />
            <Range label={d.area ? 'المساحة (م²)' : 'المساحة التقريبية، اختيارية (م²)'} value={d.area ?? DEFAULT_AREA[d.home]} min={40} max={700} step={10} onChange={(area) => set({ area })} />
          </>}
          {step === 1 && <>
            <Choice name="usage" value={d.usage} onChange={(usage) => set({ usage })} options={[['light', 'خفيف', 'تصفح وتواصل اجتماعي'], ['medium', 'عائلي متوسط', 'مشاهدة HD واستخدام يومي'], ['heavy', 'مكثف', '4K، عمل عن بعد، ألعاب']]} />
            <Range label="عدد الأشخاص" value={d.people} min={1} max={15} onChange={(people) => set({ people })} />
            <Range label="عدد الأجهزة المتصلة" value={d.devices} min={1} max={50} onChange={(devices) => set({ devices })} />
            <Switch on={d.peak} label="معظم الأجهزة تُستخدم في الوقت نفسه" onChange={(peak) => set({ peak })} />
          </>}
          {step === 2 && <Choice name="place" value={d.placement} onChange={(placement) => set({ placement })} options={[['center', 'وسط البيت', 'مكان مفتوح نسبياً'], ['corner', 'طرف البيت أو غرفة جانبية', 'مثل قرب المدخل'], ['floor', 'في طابق غير الذي أستخدمه', 'الراوتر في طابق آخر'], ['unsure', 'لست متأكداً', 'سأجرّب']]} />}
          {step === 3 && <>
            <p className="mb-3 text-sm">قف بجانب الراوتر واضغط القياس، ثم اذهب إلى أبعد غرفة وأعد القياس. كل قياس يستهلك حتى 15 ميغابايت من باقتك. يمكنك التخطي لكن النتيجة ستكون مبدئية.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <SpeedCard id="near" title="بجانب الراوتر" value={d.near} onChange={(near) => set({ near })} busy={busy} setBusy={setBusy} />
              <SpeedCard id="far" title="أبعد غرفة (الأضعف إشارة)" value={d.far} onChange={(far) => set({ far })} busy={busy} setBusy={setBusy} />
            </div>
          </>}
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex justify-between">
        <button type="button" className="btn-ghost" disabled={step === 0 || busy !== null} onClick={() => setStep(step - 1)}>السابق</button>
        <button className="btn" disabled={busy !== null}>{step < 3 ? 'التالي' : 'اعرض النتيجة'}</button>
      </div>
    </form>
  );
}
