/** ضع رابط صورتك في src (مثال: '/assets/hero.jpg' داخل public). الفارغ يعرض الرسم الافتراضي. */
export const mediaSlots = {
  hero: { src: '', alt: 'مخطط منزل يوضح انتشار إشارة الواي فاي', aspect: '4 / 3' },
  placement: { src: '', alt: 'موضع الراوتر المقترح', aspect: '16 / 9' },
  teaser: { src: '', alt: 'معاينة تطبيق الفحص العميق', aspect: '16 / 9' },
};
export type SlotName = keyof typeof mediaSlots;
