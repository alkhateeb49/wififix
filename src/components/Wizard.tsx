import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { DEFAULT_AREA, type Inputs, type Point } from '../utils/estimatorEngine';
import { measure } from '../utils/speedTest';

const initial: Inputs = { home: 'small', people: 4, devices: 8, usage: 'medium', peak: true, placement: 'center', near: {}, far: {} };

function Choice<T extends string>({ name, value, options, onChange }: { name: string; value: T; options: [T, string, string][]; onChange: (v: T) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map(([v, label, hint]) => (
        <label key={v} className={`cursor-pointer rounded-2xl border-2 p-4 focus-within:ring-2 focus-within:ring-accent ${value === v ? 'border-primary bg-mist' : 'border-ink/10'}`}>
          <input type="radio" name={name} className="sr-only" checked={value === v} onChange={() => onChange(v)} />
          <b className="block">{label}</b><span className="text-sm opacity-70">{hint}</span>
        </label>
      ))}
    </div>
  );
}

function Range({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="mt-5 block">{label}: <b>{value}</b>
      <input type="range" dir="ltr" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

function SpeedPoint({ title, value, onChange, busy, setBusy }: { title: string; value: Point; onChange: (p: Point) => void; busy: boolean; setBusy: (b: boolean) => void }) {
  const [error, setError] = useState('');
  const run = async () => {
    setBusy(true); setError('');
    try { onChange(await measure()); }
    catch { setError('تعذّر الفحص من المتصفح. أدخل الأرقام يدوياً.'); }
    setBusy(false);
  };
  const num = (s: string) => (s === '' ? undefined : Math.max(0, +s));
  return (
    <fieldset className="rounded-2xl bg-mist p-4">
      <legend className="float-right mb-3 w-full font-semibold">{title}</legend>
      <div className="clear-both grid grid-cols-2 gap-3">
        <label className="text-sm">السرعة (Mbps)<input className="field" type="number" min="0" inputMode="decimal" value={value.mbps ?? ''} onChange={(e) => onChange({ ...value, mbps: num(e.target.value) })} /></label>
        <label className="text-sm">التأخير (ms)<input className="field" type="number" min="0" inputMode="numeric" value={value.ping ?? ''} onChange={(e) => onChange({ ...value, ping: num(e.target.value) })} /></label>
      </div>
      <input aria-label={`${title}: منزلق السرعة`} type="range" dir="ltr" min="0" max="500" value={value.mbps ?? 0} onChange={(e) => onChange({ ...value, mbps: +e.target.value })} />
      <button type="button" className="btn-ghost mt-2 w-full bg-white" disabled={busy} onClick={run}>{busy ? 'جارٍ القياس…' : 'افحص من المتصفح هنا'}</button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </fieldset>
  );
}

export default function Wizard({ onDone }: { onDone: (i: Inputs) => void }) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<Inputs>) => setD((x) => ({ ...x, ...p }));
  const titles = ['ما حجم بيتك؟', 'من يستخدم الإنترنت؟', 'أين الراوتر الآن؟', 'قِس نقطتين'];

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
            <Choice name="home" value={d.home} onChange={(home) => set({ home, area: undefined })} options={[['small', 'شقة صغيرة', 'طابق واحد'], ['large', 'شقة كبيرة', 'أو طابق واسع'], ['floors', 'طابقان', 'بينهما سقف خرساني غالباً'], ['villa', 'فيلا / دوبلكس', 'مساحة كبيرة']]} />
            <Range label={d.area ? 'المساحة (م²)' : 'المساحة التقريبية، اختيارية (م²)'} value={d.area ?? DEFAULT_AREA[d.home]} min={40} max={700} step={10} onChange={(area) => set({ area })} />
          </>}
          {step === 1 && <>
            <Choice name="usage" value={d.usage} onChange={(usage) => set({ usage })} options={[['light', 'خفيف', 'تصفح وتواصل اجتماعي'], ['medium', 'عائلي متوسط', 'مشاهدة HD واستخدام يومي'], ['heavy', 'مكثف', '4K، عمل عن بعد، ألعاب']]} />
            <Range label="عدد الأشخاص" value={d.people} min={1} max={15} onChange={(people) => set({ people })} />
            <Range label="عدد الأجهزة المتصلة" value={d.devices} min={1} max={50} onChange={(devices) => set({ devices })} />
            <label className="mt-4 flex gap-2"><input type="checkbox" checked={d.peak} onChange={(e) => set({ peak: e.target.checked })} />معظم الأجهزة تُستخدم في الوقت نفسه</label>
          </>}
          {step === 2 && <Choice name="place" value={d.placement} onChange={(placement) => set({ placement })} options={[['center', 'وسط البيت', 'مكان مفتوح نسبياً'], ['corner', 'طرف أو غرفة زاوية', 'قرب المدخل مثلاً'], ['floor', 'في طابق مختلف', 'عن مكان الاستخدام'], ['unsure', 'لست متأكداً', 'سأجرّب']]} />}
          {step === 3 && <>
            <p className="mb-3 text-sm">قف حيث تريد القياس ثم اضغط الفحص. النتيجة تقدير من المتصفح ويستهلك حتى 12 ميغابايت لكل فحص. يمكنك ترك الحقول فارغة.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <SpeedPoint title="قرب الراوتر" value={d.near} onChange={(near) => set({ near })} busy={busy} setBusy={setBusy} />
              <SpeedPoint title="أضعف غرفة" value={d.far} onChange={(far) => set({ far })} busy={busy} setBusy={setBusy} />
            </div>
          </>}
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex justify-between">
        <button type="button" className="btn-ghost" disabled={step === 0 || busy} onClick={() => setStep(step - 1)}>السابق</button>
        <button className="btn" disabled={busy}>{step < 3 ? 'التالي' : 'اعرض النتيجة'}</button>
      </div>
    </form>
  );
}
