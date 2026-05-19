# APP02-FastingCounter

A mobile-first Next.js PWA for local-only fasting tracking.

## Features

- Fasting timer with start and end controls
- Goal presets from 12 to 20 hours
- Circular progress indicator
- Adjustable start and end times
- Completed session editing
- Browser `localStorage` persistence
- Completed fasting history
- Statistics page with Recharts line chart
- PWA manifest and service worker

## Run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

Production PWA service worker registration is enabled after:

```bash
npm run build
npm run start
```
