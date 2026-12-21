import { MotionConfig } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';
import { brandConfig, type Brand } from './config/brandConfig';
import type { Inputs } from './utils/estimatorEngine';
import BrandDrawer from './components/BrandDrawer';
import Results from './components/Results';
import Wizard from './components/Wizard';
import { EditableMediaSlot, Logo } from './components/ui';

function load(): Brand {
  try { return { ...brandConfig, ...JSON.parse(localStorage.getItem('brand') ?? '{}') }; }
  catch { return brandConfig; }
}

export default function App() {
  const [brand, setBrand] = useState(load);
  const [view, setView] = useState<'hero' | 'wizard' | 'results'>('hero');
  const [inputs, setInputs] = useState<Inputs>();
  const [drawer, setDrawer] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const update = (b: Brand) => {
    setBrand(b);
    try { localStorage.setItem('brand', JSON.stringify(b)); } catch { /* المساحة ممتلئة */ }
  };
  return (
    <MotionConfig reducedMotion="user">
      <div style={{ '--primary': brand.primary, '--accent': brand.accent } as CSSProperties} className="mx-auto max-w-5xl px-4 py-5">
        <header className="mb-8 flex items-center gap-3">
          <Logo brand={brand} />
          <div><b className="block">{brand.nameAr}</b><span dir="ltr" className="text-xs opacity-60">{brand.nameEn}</span></div>
          <button className="ms-auto text-sm underline" onClick={() => setDrawer(true)}>تخصيص العلامة</button>
        </header>
        <main>
          {view === 'hero' && (
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <h1 className="text-4xl font-bold leading-snug sm:text-5xl">لماذا يضعف الواي فاي في غرفتك؟</h1>
                <p className="my-4 text-lg">{brand.taglineAr}. أجب عن أربع خطوات واعرف السرعة المناسبة ومكان الراوتر وعدد العقد التي قد تحتاجها.</p>
                <p className="mb-6 text-sm opacity-70">النتائج تقديرية، وليست مسحاً هندسياً لقوة الإشارة.</p>
                <button className="btn text-lg" onClick={() => setView('wizard')}>ابدأ الفحص السريع</button>
              </div>
              <EditableMediaSlot name="hero" />
            </div>
          )}
          {view === 'wizard' && <Wizard onDone={(i) => { setInputs(i); setView('results'); }} />}
          {view === 'results' && inputs && <Results inputs={inputs} brand={brand} onRestart={() => setView('wizard')} />}
        </main>
        {drawer && <BrandDrawer brand={brand} onChange={update} onClose={() => setDrawer(false)} />}
      </div>
    </MotionConfig>
  );
}
