# Quick Home Wi-Fi & Speed Estimator
```
npm install
npm run dev
```
- Brand, colors, links, logo: `src/config/brandConfig.ts` (logo file in `public/assets/`).
- Images: put files in `public/assets/`, set `src` in `src/config/mediaSlots.ts`.
- Formulas: `src/utils/estimatorEngine.ts`. Thresholds are heuristics; tune with real data.
- Speed test: `src/utils/speedTest.ts` uses Cloudflare's public endpoint (single stream, approximate). Check its terms or use your own server before launch.
- Remove the customizer button in `App.tsx` for public visitors.
