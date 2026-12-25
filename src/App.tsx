import { MotionConfig } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';
import { brandConfig } from './config/brandConfig';
import type { Inputs } from './utils/estimatorEngine';
import Results from './components/Results';
import Wizard from './components/Wizard';
import AdBanner from './components/AdBanner';
import { EditableMediaSlot, Logo } from './components/ui';

export default function App() {
  const brand = brandConfig;
  const [view, setView] = useState<'hero' | 'wizard' | 'results'>('hero');
  const [inputs, setInputs] = useState<Inputs>();
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  return (
    <MotionConfig reducedMotion="user">
      <div style={{ '--primary': brand.primary, '--accent': brand.accent } as CSSProperties} className="mx-auto max-w-5xl px-4 py-5">
        <header className="mb-8 flex items-center gap-3">
          <Logo brand={brand} />
          <div><b className="block">{brand.nameAr}</b><span dir="ltr" className="text-x opacity-90">{brand.nameEn}</span></div>
        </header>
        <AdBanner slot="slotTop" />
        <main>
          {view === 'hero' && (
            <div className="grid items-center gap-8 md:grid-cols-2">
              <div>
                <h1 className="text-4xl font-bold leading-snug sm:text-5xl">لماذا يضعف الواي فاي في غرفتك؟</h1>
                <p className="my-4 text-lg">{brand.taglineAr}. أجب عن أربع خطوات واعرف السرعة المناسبة ومكان الراوتر وكم جهاز تقوية قد تحتاج.</p>
                <p className="mb-6 text-sm opacity-70">النتائج تقديرية، وليست مسحاً هندسياً لقوة الإشارة.</p>
                <button className="btn text-lg" onClick={() => setView('wizard')}>ابدأ الفحص السريع</button>
              </div>
              <EditableMediaSlot name="hero" />
            </div>
          )}
          {view === 'wizard' && <Wizard onDone={(i) => { setInputs(i); setView('results'); }} />}
          {view === 'results' && inputs && <Results inputs={inputs} brand={brand} onRestart={() => setView('wizard')} />}
        </main>
        <AdBanner slot="slotBottom" />
      </div>
    </MotionConfig>
  );
}
