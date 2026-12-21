export type Home = 'small' | 'large' | 'floors' | 'villa';
export type Usage = 'light' | 'medium' | 'heavy';
export type Placement = 'center' | 'corner' | 'floor' | 'unsure';
export interface Point { mbps?: number; ping?: number }
export interface Inputs { home: Home; area?: number; people: number; devices: number; usage: Usage; peak: boolean; placement: Placement; near: Point; far: Point }

export const DEFAULT_AREA: Record<Home, number> = { small: 90, large: 170, floors: 250, villa: 350 };
const PER_DEVICE: Record<Usage, number> = { light: 5, medium: 10, heavy: 25 }; // Mbps
const TIERS = [25, 50, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000];
const HEADROOM = 1.25;

export function estimate(i: Inputs) {
  // السرعة المطلوبة = الأجهزة النشطة × حاجة الجهاز × 1.25
  const concurrency = i.peak ? 0.85 : 0.55;
  const active = Math.min(i.devices, Math.max(Math.ceil(i.devices * concurrency), Math.min(i.people, i.devices)));
  const perDevice = PER_DEVICE[i.usage];
  const demand = active * perDevice;
  const raw = demand * HEADROOM;
  const t = TIERS.findIndex((x) => x >= raw);
  const low = t < 0 ? 2000 : TIERS[t];
  const high = TIERS[Math.min(t < 0 ? TIERS.length - 1 : t + 1, TIERS.length - 1)];

  // الاحتفاظ = سرعة أبعد غرفة ÷ السرعة قرب الراوتر
  const n = i.near.mbps, f = i.far.mbps;
  const retention = n && n > 0 && f !== undefined && f >= 0 ? Math.min(f / n, 1) : null;

  const weakRoom = retention !== null && retention < 0.5;
  const slowLine = !!n && n < low;
  const diagnosis = retention === null ? 'unknown' : weakRoom && slowLine ? 'both' : weakRoom ? 'coverage' : slowLine ? 'speed' : 'ok';

  // العقد الإضافية: تغطية المساحة/الطوابق مقابل شدة الهبوط
  const area = i.area ?? DEFAULT_AREA[i.home];
  const floorNodes = i.home === 'floors' ? 1 : i.home === 'villa' ? 2 : 0;
  const base = Math.max(floorNodes, Math.ceil(area / 140) - 1);
  const drop = retention === null ? 0 : retention < 0.25 ? 2 : retention < 0.5 ? 1 : 0;
  let nodes = retention !== null && retention >= 0.7 ? 0 : Math.max(base, drop);
  if (drop === 2 && base >= 2) nodes += 1;
  nodes = Math.min(nodes, 4);

  // مؤشر الصحة: 100 ناقص العقوبات
  const ping = Math.max(i.near.ping ?? 0, i.far.ping ?? 0);
  const coveragePen = retention === null ? 15 : (1 - Math.min(retention / 0.7, 1)) * 35;
  const speedPen = n === undefined ? 15 : (1 - Math.min(n / low, 1)) * 30;
  const pingPen = Math.min(Math.max(ping - 30, 0) / 120, 1) * 20;
  const placePen = { center: 0, unsure: 5, corner: 10, floor: 15 }[i.placement];
  const score = Math.max(0, Math.round(100 - coveragePen - speedPen - pingPen - placePen));
  const confidence = retention === null ? 'تقدير مبدئي — يحتاج قياس نقطتين' : 'تقدير أولي — ثقة متوسطة';

  return { active, perDevice, demand, low, high, retention, diagnosis, nodes, score, confidence } as const;
}
