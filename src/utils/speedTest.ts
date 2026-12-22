import type { Point } from './estimatorEngine';
export type Phase = 'ping' | 'down' | 'up';
// قياس تقريبي من المتصفح عبر خوادم Cloudflare العامة. للإنتاج استبدله بخادمك.
const BASE = 'https://speed.cloudflare.com/';
const mbps = (bytes: number, ms: number) => Math.round(((bytes * 8) / (ms * 1000)) * 10) / 10;
const opts = { cache: 'no-store' as const };

async function down(bytes: number) {
  const t = performance.now();
  const res = await fetch(`${BASE}__down?bytes=${bytes}&r=${Math.random()}`, { ...opts, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error('down');
  const size = (await res.arrayBuffer()).byteLength;
  return { size, ms: performance.now() - t };
}
async function up(bytes: number) {
  const t = performance.now();
  const res = await fetch(`${BASE}__up`, { ...opts, method: 'POST', body: new Blob([new Uint8Array(bytes)]), signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error('up');
  return { size: bytes, ms: performance.now() - t };
}

export async function measure(onPhase: (p: Phase, live?: number) => void): Promise<Point> {
  onPhase('ping');
  const pings: number[] = [];
  for (let k = 0; k < 5; k++) pings.push((await down(0)).ms);
  const ping = Math.round(pings.sort((a, b) => a - b)[2]);

  onPhase('down');
  let d = await down(2_000_000);
  if (d.ms < 1500) d = await down(10_000_000);
  const dl = mbps(d.size, d.ms);

  onPhase('up', dl);
  let u = await up(1_000_000);
  if (u.ms < 1200) u = await up(5_000_000);
  return { ping, down: dl, up: mbps(u.size, u.ms) };
}
