# PLAYGROUND

An interactive digital laboratory for exploring matter, gravity, motion, and waves through immersive real-time experiments.

## Features
- **Matter field** — drag across the canvas to attract, repel, or orbit particles.
- **Gravity well** — observe particles responding to a central gravitational field.
- **Wave engine** — explore a continuously moving wave field.
- **Adaptive rendering** — particle count and pixel ratio are capped for smoother performance on mobile devices.
- **Touch-first controls** — works with pointer, mouse, and touch input.
- **Reduced motion support** — respects the operating system's reduced-motion preference.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

The production output is generated in `dist/`. Deploy with a static hosting provider such as Cloudflare Pages using `npm run build` and `dist` as the build output directory.

## Hosting
Cloudflare Pages is connected to this GitHub repository. Commits to `main` trigger production builds automatically.
