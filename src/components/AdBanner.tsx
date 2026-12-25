import { useEffect, useRef } from 'react';
import { adsConfig } from '../config/adsConfig';

declare global { interface Window { adsbygoogle?: unknown[] } }

/** شريط إعلان Google AdSense. لا يظهر شيئاً ما دام adsConfig.enabled = false. */
export default function AdBanner({ slot }: { slot: 'slotTop' | 'slotBottom' }) {
  const pushed = useRef(false);
  const { enabled, client, testMode } = adsConfig;
  useEffect(() => {
    if (!enabled || pushed.current) return;
    pushed.current = true;
    if (!document.querySelector('script[data-adsense]')) {
      const s = document.createElement('script');
      s.async = true; s.crossOrigin = 'anonymous'; s.dataset.adsense = '1';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      document.head.appendChild(s);
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch { /* تم تحميله مسبقاً */ }
  }, [enabled, client]);
  if (!enabled) return null;
  return (
    <aside aria-label="إعلان" className="my-6 text-center">
      <span className="mb-1 block text-xs opacity-50">إعلان</span>
      <ins className="adsbygoogle" style={{ display: 'block', minHeight: 90 }} data-ad-client={client} data-ad-slot={adsConfig[slot]}
        data-ad-format="auto" data-full-width-responsive="true" {...(testMode ? { 'data-adtest': 'on' } : {})} />
    </aside>
  );
}
