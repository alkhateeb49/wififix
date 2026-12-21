/** عدّل هوية علامتك من هنا. ضع شعارك في public/assets ثم اكتب logoUrl: '/assets/custom-logo.png' */
export const brandConfig = {
  nameAr: 'مدى البيت',
  nameEn: 'HomeReach',
  taglineAr: 'تقدير مبدئي سريع لإنترنت بيتك',
  taglineEn: 'Quick Home Wi-Fi & Speed Estimator',
  primary: '#0E7C86',
  accent: '#F2A900',
  logoUrl: '',
  appStoreUrl: '',   // اتركه فارغاً ليظهر "قريباً"
  googlePlayUrl: '',
  deepScanUrl: '',
};
export type Brand = typeof brandConfig;
