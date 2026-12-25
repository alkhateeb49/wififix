import { motion } from 'framer-motion';
import type { Brand } from '../config/brandConfig';
import { estimate, type Inputs } from '../utils/estimatorEngine';
import { CountUp, EditableMediaSlot, Reveal } from './ui';

const DIAGNOSIS = {
  coverage: 'المشكلة في وصول الإشارة: السرعة تنخفض كثيراً في الغرف البعيدة. رفع الباقة وحده لن يحلها غالباً.',
  speed: 'المشكلة في سرعة الباقة نفسها: حتى بجانب الراوتر السرعة أقل من حاجتك.',
  both: 'هناك مشكلتان: سرعة الباقة أقل من حاجتك، والإشارة تضعف في الغرف البعيدة.',
  ok: 'لا يظهر خلل واضح في السرعة أو وصول الإشارة من هذه القياسات.',
  unknown: 'لم نستطع تحديد السبب لأن أحد القياسين ناقص.',
};

function Compare({ label, hint, near, far }: { label: string; hint: string; near?: number; far?: number }) {
  const max = Math.max(near ?? 0, far ?? 0, 1);
  const bar = (name: string, v: number | undefined, c: string) => (
    <div className="mt-2 flex items-center gap-2 text-sm">
      <span className="w-24 shrink-0">{name}</span>
      <div className="h-4 flex-1 overflow-hidden rounded-full bg-mist" dir="ltr"><motion.div className="h-full rounded-full" style={{ background: c }} initial={{ width: 0 }} whileInView={{ width: `${((v ?? 0) / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} /></div>
      <b className="w-20 shrink-0 text-start" dir="ltr">{v === undefined ? '—' : `${v.toFixed(1)} Mbps`}</b>
    </div>
  );
  return <div className="mt-4"><b>{label}</b> <span className="text-sm opacity-70">{hint}</span>{bar('بجانب الراوتر', near, 'var(--primary)')}{bar('أبعد غرفة', far, 'var(--accent)')}</div>;
}

export default function Results({ inputs, brand, onRestart }: { inputs: Inputs; brand: Brand; onRestart: () => void }) {
  const r = estimate(inputs);
  const [status, color] = r.score >= 80 ? ['جيدة', '#15803d'] : r.score >= 55 ? ['تحتاج تحسيناً', '#b45309'] : ['ضعيفة', '#b91c1c'];
  const links = [['الفحص العميق', brand.deepScanUrl], ['App Store', brand.appStoreUrl], ['Google Play', brand.googlePlayUrl]];
  return (
    <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
      <Reveal className="text-center md:col-span-2">
        <h2 className="text-xl font-semibold">تقييم الواي فاي في بيتك</h2>
        <div className="my-3 text-7xl font-bold" style={{ color }}><CountUp to={r.score} /><span className="text-2xl opacity-50"> / 100</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-mist"><motion.div className="h-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${r.score}%` }} transition={{ duration: 1 }} /></div>
        <p className="mt-3"><b style={{ color }}>{status}</b>. {r.confidence}</p>
      </Reveal>

      <Reveal>
        <h3 className="font-semibold">سرعة الإنترنت المناسبة لك</h3>
        <p className="my-2 text-4xl font-bold text-primary"><bdi dir="ltr"><CountUp to={r.low} />–<CountUp to={r.high} /> Mbps</bdi></p>
        <p className="text-sm">نتوقع أن يعمل {r.active} أجهزة معاً، وكل جهاز يحتاج نحو {r.perDevice} Mbps، مع زيادة 25% للراحة.</p>
        <p className="mt-3">{DIAGNOSIS[r.diagnosis]}</p>
      </Reveal>

      <Reveal>
        <h3 className="font-semibold">كم جهاز تقوية تحتاج؟</h3>
        <p className="my-2 text-5xl font-bold text-primary"><CountUp to={r.nodes} />{r.nodes === 4 && '+'}</p>
        <p>{r.nodes === 0 ? 'لا تحتاج أي جهاز تقوية الآن.' : 'هذا أقل عدد نقدّره. نقاط التقوية تُضاف حسب مساحة البيت وضعف الإشارة في الغرف البعيدة.'}</p>
      </Reveal>

      <Reveal className="md:col-span-2">
        <h3 className="font-semibold">مقارنة السرعة في المكانين</h3>
        <Compare label="التنزيل" hint="للتصفح والمشاهدة والألعاب" near={inputs.near.down} far={inputs.far.down} />
        <Compare label="الرفع" hint="للمكالمات المرئية ورفع الملفات" near={inputs.near.up} far={inputs.far.up} />
        {r.retention !== null && <p className="mt-4 text-sm">في أبعد غرفة تصل نحو {Math.round(r.retention * 100)}% من سرعة التنزيل التي بجانب الراوتر.</p>}
      </Reveal>

      {r.channel && (
        <Reveal className="md:col-span-2">
          <h3 className="font-semibold">تداخل قنوات الواي فاي</h3>
          <p className="my-2 text-2xl font-bold" style={{ color: { low: '#15803d', medium: '#b45309', high: '#b91c1c' }[r.channel.level] }}>{{ low: 'منخفض', medium: 'متوسط', high: 'مرتفع' }[r.channel.level]}</p>
          <p className="text-sm">{r.channel.level === 'low' ? 'لا يظهر تداخل مهم من المعلومات التي أدخلتها.' : 'التداخل يبطّئ الشبكة حتى لو كانت الإشارة قوية. التفاصيل في التوصيات أدناه.'} هذا تقدير من معلوماتك، لأن المتصفح لا يستطيع مسح الشبكات المجاورة.</p>
        </Reveal>
      )}
      <h3 className="px-2 text-xl font-bold md:col-span-2">ماذا تفعل الآن؟</h3>
      {r.advice.map((a, k) => (
        <Reveal key={a.kind} className={`grid gap-4 ${r.advice.length % 2 && k === r.advice.length - 1 ? 'md:col-span-2 md:grid-cols-2' : ''}`}>
          <EditableMediaSlot name={a.kind} />
          <div><b className="text-lg">{a.title}</b><p className="mt-1">{a.text}</p></div>
        </Reveal>
      ))}

      <Reveal className="!bg-ink text-white md:col-span-2">
        <h3 className="text-2xl font-bold">قريباً: تطبيق {brand.nameAr}</h3>
        <p className="my-3">مستشار مجاني يبني على هذا التقدير، وفحص عميق مدفوع لكل غرفة وحسب طراز الراوتر لديك.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {links.map(([label, url]) => url
            ? <a key={label} className="btn" href={url} target="_blank" rel="noreferrer">{label}</a>
            : <span key={label} className="rounded-full border border-white/30 px-5 py-2">{label}: قريباً</span>)}
        </div>
      </Reveal>
      <button className="btn-ghost md:col-span-2" onClick={onRestart}>أعد الفحص</button>
    </div>
  );
}
