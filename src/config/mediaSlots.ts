/** ضع رابط صورتك في src (مثل '/assets/move.jpg' داخل public). الفارغ يعرض الرسم الافتراضي. */
const s = (alt: string, aspect = '16 / 9') => ({ src: '', alt, aspect });
export const mediaSlots = {
  hero: s('مخطط منزل تنتشر منه إشارة الواي فاي', '4 / 3'),
  move: s('نقل الراوتر إلى وسط البيت'),
  mesh: s('نقاط تقوية موزعة في البيت'),
  plan: s('عدّاد سرعة الإنترنت'),
  upload: s('سرعة الرفع والتنزيل'),
  latency: s('زمن الاستجابة'),
  channel: s('قنوات الواي فاي المتداخلة'),
  good: s('شبكة سليمة'),
  teaser: s('معاينة التطبيق القادم'),
};
export type SlotName = keyof typeof mediaSlots;
