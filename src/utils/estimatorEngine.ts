export type Home = 'small' | 'large' | 'floors' | 'villa';
export type Usage = 'light' | 'medium' | 'heavy';
export type Placement = 'center' | 'corner' | 'floor' | 'unsure';
export interface Point { down?: number; up?: number; ping?: number }
export type AdviceKind = 'channel' | 'move' | 'mesh' | 'plan' | 'upload' | 'latency' | 'good';
export interface WifiInfo { band: 'unknown' | '24' | '5'; channel?: number; neighbors: 'unknown' | 'few' | 'some' | 'many' }
export interface Advice { kind: AdviceKind; title: string; text: string }
export interface Inputs { home: Home; area?: number; people: number; devices: number; usage: Usage; peak: boolean; placement: Placement; near: Point; far: Point; wifi: WifiInfo }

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
  const n = i.near.down, f = i.far.down;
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

  // تداخل القنوات: في 2.4GHz لا تتداخل إلا القنوات 1 و6 و11. في 5GHz التداخل أقل ويأتي غالباً من ازدحام الجيران.
  const w = i.wifi;
  const crowd = { unknown: 0, few: 0, some: 1, many: 2 }[w.neighbors];
  const offGrid = w.band === '24' && !!w.channel && ![1, 6, 11].includes(w.channel);
  const chPoints = w.band === 'unknown' ? -1 : w.band === '24' ? crowd + (offGrid ? 2 : 0) : crowd === 2 ? 2 : 0;
  const channel = chPoints < 0 ? null : { level: chPoints >= 3 ? 'high' : chPoints >= 2 ? 'medium' : 'low', offGrid, crowded: crowd >= 1 } as const;
  const chPen = channel?.level === 'high' ? 10 : channel?.level === 'medium' ? 5 : 0;

  // مؤشر الصحة: 100 ناقص العقوبات
  const ping = Math.max(i.near.ping ?? 0, i.far.ping ?? 0);
  const coveragePen = retention === null ? 15 : (1 - Math.min(retention / 0.7, 1)) * 35;
  const speedPen = n === undefined ? 15 : (1 - Math.min(n / low, 1)) * 30;
  const pingPen = Math.min(Math.max(ping - 30, 0) / 120, 1) * 20;
  const placePen = { center: 0, unsure: 5, corner: 10, floor: 15 }[i.placement];
  const score = Math.max(0, Math.round(100 - coveragePen - speedPen - pingPen - placePen - chPen));
  const confidence = retention === null ? 'دقة التقدير: مبدئية، قِس النقطتين لنتيجة أدق' : 'دقة التقدير: متوسطة';

  // النصائح: كل حالة لها نصيحة وصورة خاصة
  const upNeed = { light: 3, medium: 5, heavy: 10 }[i.usage];
  const MOVE = { corner: 'الراوتر في طرف البيت يُضيّع جزءاً من الإشارة خارج الجدران. انقله نحو الوسط وارفعه عن الأرض.', floor: 'ضعه في الطابق الأكثر استخداماً وقرب الدرج، واربط الطابق الآخر بكابل إن أمكن.', unsure: 'جرّب مكاناً وسط البيت على ارتفاع 1–2 متر، ثم أعد قياس الغرفة البعيدة.', center: '' };
  const advice: Advice[] = [];
  const badPlace = i.placement !== 'center';
  if (nodes > 0) {
    if (badPlace) advice.push({ kind: 'move', title: 'جرّب أولاً تغيير مكان الراوتر', text: `${MOVE[i.placement]} لا تشترِ أي جهاز قبل أن تعيد الفحص بعد النقل.` });
    advice.push({ kind: 'mesh', title: `أضف ${nodes}${nodes === 4 ? '+' : ''} ${nodes === 1 ? 'نقطة تقوية' : 'نقاط تقوية'}`, text: 'اختر نظام شبكة (Mesh) يغطي البيت كشبكة واحدة، والأفضل ربط النقاط بكابل. المقوّي العادي قد يخفض السرعة إلى النصف.' });
  } else if (badPlace && (retention === null || retention < 0.7)) advice.push({ kind: 'move', title: 'غيّر مكان الراوتر', text: MOVE[i.placement] });
  else if (retention !== null && retention < 0.7) advice.push({ kind: 'move', title: 'ارفع الراوتر وأبعده عن العوائق', text: 'مكانه جيد، لكن ارفعه 1–2 متر وأبعده عن الخزائن والمعادن والمرايا والميكروويف.' });
  if (channel && channel.level !== 'low') advice.push(w.band === '24'
    ? { kind: 'channel', title: 'غيّر قناة الواي فاي', text: `${offGrid ? `قناتك ${w.channel} تتداخل مع قنوات مجاورة. ` : ''}${crowd >= 1 ? 'عدد من شبكات الجيران قريب من قناتك. ' : ''}في نطاق 2.4GHz استخدم القناة 1 أو 6 أو 11 فقط، فهي لا تتداخل مع بعضها. اختر الأقل ازدحاماً، أو انتقل إلى 5GHz للأجهزة القريبة.` }
    : { kind: 'channel', title: 'قناة 5GHz مزدحمة', text: 'شبكات جيرانك كثيرة على هذا النطاق. جرّب قناة أخرى (مثل 36 أو 149)، وقلّل عرض القناة إلى 40MHz بدل 80MHz من إعدادات الراوتر.' });
  if (slowLine) advice.push({ kind: 'plan', title: 'سرعة خطك أقل من حاجتك', text: `قراءة التنزيل بجانب الراوتر (${Math.round(n!)} Mbps) أقل من المناسب. قِس مرة بكابل مباشر، فإن بقيت منخفضة فاتصل بمزوّد الخدمة أو ارفع الباقة.` });
  if (i.near.up !== undefined && i.near.up < upNeed) advice.push({ kind: 'upload', title: 'سرعة الرفع ضعيفة', text: `الرفع ${Math.round(i.near.up)} Mbps، ويُفضّل ${upNeed} على الأقل لاستخدامك. هذا يؤثر على المكالمات المرئية ورفع الملفات.` });
  if (ping > 80) advice.push({ kind: 'latency', title: 'زمن الاستجابة مرتفع', text: `زمن الاستجابة (Ping) ${ping} ms، وهذا يسبب تقطيعاً في الألعاب والمكالمات. وصّل الأجهزة المهمة بكابل إن أمكن.` });
  if (!advice.length) advice.push({ kind: 'good', title: 'وضع الواي فاي ممتاز', text: 'لا تحتاج لشراء أي شيء الآن. أعد الفحص إذا لاحظت بطئاً لاحقاً.' });

  return { active, perDevice, demand, low, high, retention, diagnosis, nodes, score, confidence, channel, advice: advice.slice(0, 4) } as const;
}
