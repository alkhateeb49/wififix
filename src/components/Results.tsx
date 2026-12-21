import { motion } from 'framer-motion';
import type { Brand } from '../config/brandConfig';
import { estimate, type Inputs } from '../utils/estimatorEngine';
import { CountUp, EditableMediaSlot, Reveal } from './ui';

const DIAGNOSIS = {
  coverage: 'المشكلة تبدو في التغطية: السرعة تهبط كثيراً بعيداً عن الراوتر. ترقية الباقة وحدها لن تحلها غالباً.',
  speed: 'المشكلة تبدو في السرعة: القراءة قرب الراوتر أقل من حاجتك. تأكد بفحص سلكي قبل ترقية الباقة.',
  both: 'يبدو أن هناك مشكلتين: سرعة أقل من الحاجة وتغطية ضعيفة. ابدأ بموضع الراوتر.',
  ok: 'لا يظهر خلل واضح في السرعة أو التغطية من هذه القراءات.',
  unknown: 'لا يمكن التمييز بين التغطية والسرعة دون قياس النقطتين.',
};
const PLACEMENT = {
  center: 'موضعك المركزي جيد. ارفع الراوتر إلى 1–2 متر وأخرجه من الخزائن.',
  corner: 'انقله نحو وسط البيت قدر ما يسمح الكابل، فنصف الإشارة قد يضيع خارج الجدران.',
  floor: 'ضعه في الطابق الأكثر استخداماً وقرب الدرج، واربط الطابق الآخر بكابل إن أمكن.',
  unsure: 'جرّب موضعاً مركزياً مرتفعاً ثم أعد قياس أضعف غرفة وقارن.',
};

export default function Results({ inputs, brand, onRestart }: { inputs: Inputs; brand: Brand; onRestart: () => void }) {
  const r = estimate(inputs);
  const [status, color] = r.score >= 80 ? ['جيدة', '#15803d'] : r.score >= 55 ? ['تحتاج تحسيناً', '#b45309'] : ['ضعيفة', '#b91c1c'];
  const links = [['الفحص العميق', brand.deepScanUrl], ['App Store', brand.appStoreUrl], ['Google Play', brand.googlePlayUrl]];
  return (
    <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-2">
      <Reveal className="text-center md:col-span-2">
        <h2 className="text-xl font-semibold">مؤشر صحة الواي فاي المنزلي</h2>
        <div className="my-3 text-7xl font-bold" style={{ color }}><CountUp to={r.score} /><span className="text-2xl opacity-50"> / 100</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-mist"><motion.div className="h-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${r.score}%` }} transition={{ duration: 1 }} /></div>
        <p className="mt-3"><b style={{ color }}>{status}</b>. {r.confidence}</p>
      </Reveal>

      <Reveal>
        <h3 className="font-semibold">سرعة الباقة المقترحة</h3>
        <p className="my-2 text-4xl font-bold text-primary"><bdi dir="ltr"><CountUp to={r.low} />–<CountUp to={r.high} /> Mbps</bdi></p>
        <p className="text-sm">{r.active} أجهزة نشطة × {r.perDevice} = {r.demand} Mbps، ثم هامش أمان 25%.</p>
        {r.retention !== null && <p className="mt-2 text-sm">تحتفظ أضعف غرفة بنحو {Math.round(r.retention * 100)}% من السرعة.</p>}
        <p className="mt-3">{DIAGNOSIS[r.diagnosis]}</p>
      </Reveal>

      <Reveal>
        <h3 className="font-semibold">أين تضع الراوتر</h3>
        <p className="my-3">{PLACEMENT[inputs.placement]} أبعده عن الجدران السميكة والمعادن والمرايا والميكروويف.</p>
        <EditableMediaSlot name="placement" />
      </Reveal>

      <Reveal className="md:col-span-2">
        <h3 className="font-semibold">الحد الأدنى المقدّر للعقد الإضافية</h3>
        <p className="my-2 text-5xl font-bold text-primary"><CountUp to={r.nodes} />{r.nodes === 4 && '+'}</p>
        <p>{r.nodes === 0 ? 'لا حاجة مؤكدة لشراء أجهزة الآن.' : 'يُفضّل نظام Mesh، والأفضل ربطه بكابل. المقوّي التقليدي اللاسلكي قد يخفض السرعة إلى النصف تقريباً لأنه يستقبل ويرسل على القناة نفسها.'}</p>
        <p className="mt-3 rounded-2xl border-2 border-accent p-3"><b>لا تهدر مالك:</b> غيّر موضع الراوتر وأعد الفحص قبل شراء أي جهاز.</p>
      </Reveal>

      <Reveal className="!bg-ink text-white md:col-span-2">
        <h3 className="text-2xl font-bold">قريباً: تطبيق {brand.nameAr}</h3>
        <p className="my-3">مستشار مجاني يبني على هذا التقدير، وفحص عميق مدفوع غرفةً بغرفة وحسب طراز الراوتر.</p>
        <EditableMediaSlot name="teaser" />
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
