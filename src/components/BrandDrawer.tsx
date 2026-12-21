import { motion } from 'framer-motion';
import { brandConfig, type Brand } from '../config/brandConfig';

const LABELS: Record<keyof Brand, string> = { nameAr: 'الاسم بالعربية', nameEn: 'Name (English)', taglineAr: 'الشعار النصي', taglineEn: 'Tagline (English)', primary: 'اللون الأساسي', accent: 'لون التمييز', logoUrl: 'رابط الشعار', appStoreUrl: 'App Store', googlePlayUrl: 'Google Play', deepScanUrl: 'رابط الفحص العميق' };

export default function BrandDrawer({ brand, onChange, onClose }: { brand: Brand; onChange: (b: Brand) => void; onClose: () => void }) {
  const upload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onChange({ ...brand, logoUrl: String(reader.result) });
    reader.readAsDataURL(file);
  };
  return (
    <motion.aside role="dialog" aria-label="تخصيص العلامة" initial={{ x: '-100%' }} animate={{ x: 0 }} onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-y-0 left-0 z-20 w-80 max-w-full overflow-y-auto bg-white p-5 shadow-2xl">
      <button autoFocus className="btn-ghost" onClick={onClose}>إغلاق</button>
      <p className="my-3 text-sm">معاينة محفوظة في هذا المتصفح فقط. للتثبيت عدّل brandConfig.ts.</p>
      {(Object.keys(LABELS) as (keyof Brand)[]).map((k) => (
        <label key={k} className="mb-3 block text-sm">{LABELS[k]}
          <input className="field h-11" type={k === 'primary' || k === 'accent' ? 'color' : 'text'} value={brand[k]} onChange={(e) => onChange({ ...brand, [k]: e.target.value })} />
        </label>
      ))}
      <label className="mb-4 block text-sm">ارفع شعاراً<input type="file" accept="image/*" className="field" onChange={(e) => upload(e.target.files?.[0])} /></label>
      <button className="btn w-full" onClick={() => onChange(brandConfig)}>استعادة الافتراضي</button>
    </motion.aside>
  );
}
