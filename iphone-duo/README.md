# iPhone Duo — product site

A scroll-driven, Apple-style product page for the iPhone Duo concept, built with
Vite, React, TypeScript, Tailwind CSS v4, GSAP ScrollTrigger and Lenis.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run images    # regenerate /public/images from src-assets/
```

## Structure

- `src/components/sections/` — one file per page section (Hero, Intro, Design, Duo, Display, Camera, Performance, Battery, Finishes, Specs, Closing).
- `src/components/motion/` — reusable animation primitives: `SplitText`, `WordReveal`, `Reveal`, `Parallax`.
- `src/hooks/useGSAP.ts` — scoped GSAP context + `matchMedia` with automatic cleanup. Every section branches on `prefers-reduced-motion`.
- `src/lib/smooth-scroll.ts` — Lenis, driven by the GSAP ticker so ScrollTrigger stays in sync.
- `src/data/finishes.ts`, `src/data/specs.ts` — content. Add a finish by appending an entry and dropping its images into `public/images`.
- `scripts/process-images.mjs` — cuts the phones out of the supplied photography (edge flood fill), crops details and writes responsive WebP variants.
- `scripts/shoot.mjs`, `scripts/sheet.mjs`, `scripts/interact.mjs` — Playwright screenshot helpers used for visual QA.

Only characteristics visible in the supplied photography are stated as facts; everything else is marked "to be announced".
