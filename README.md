# Quick Home Wi-Fi & Speed Estimator
```
npm install
npm run dev
```
- Brand, colors, links, logo: `src/config/brandConfig.ts` (logo file in `public/assets/`).
- Images: put files in `public/assets/`, set `src` in `src/config/mediaSlots.ts`.
- Formulas: `src/utils/estimatorEngine.ts`. Thresholds are heuristics; tune with real data.
- Speed test: `src/utils/speedTest.ts` uses Cloudflare's public endpoint (single stream, approximate). Check its terms or use your own server before launch.

## Google AdSense
1. Add your site in AdSense and wait for approval. A custom domain is normally required (github.io subdomains are usually not accepted).
2. Create a Display ad unit (Responsive) and copy `ca-pub-XXXX` and the slot id.
3. Fill `src/config/adsConfig.ts` and set `enabled: true`.
4. Put `ads.txt` in `public/` containing: `google.com, pub-XXXX, DIRECT, f08c47fec0942fa0`
5. `npm run deploy`. Use `testMode: true` while testing; never click your own ads.
