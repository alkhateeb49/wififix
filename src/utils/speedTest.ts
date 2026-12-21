import type { Point } from './estimatorEngine';
// قياس تقريبي من المتصفح عبر خوادم Cloudflare العامة. للإنتاج: استبدله بخادمك.
const URL_ = 'https://speed.cloudflare.com/__down?bytes=';
async function get(bytes: number) {
  const start = performance.now();
  const res = await fetch(`${URL_}${bytes}&r=${Math.random()}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error('speed test failed');
  const size = (await res.arrayBuffer()).byteLength;
  return { size, ms: performance.now() - start };
}
export async function measure(): Promise<Point> {
  const pings: number[] = [];
  for (let k = 0; k < 5; k++) pings.push((await get(0)).ms);
  const ping = Math.round(pings.sort((a, b) => a - b)[2]);
  let { size, ms } = await get(2_000_000);
  if (ms < 1500) ({ size, ms } = await get(10_000_000));
  return { ping, mbps: Math.round((size * 8) / (ms * 1000) * 10) / 10 };
}
