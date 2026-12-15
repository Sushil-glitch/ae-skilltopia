# Skilltopia — website

React + Vite + TypeScript · Tailwind v4 · Motion · GSAP ScrollTrigger · Lenis · React Three Fiber · Lucide

## Run
```bash
npm install
npm run dev       # local dev
npm run build     # type-check + production build → dist/
npm run preview
```

## Add your mascot
Put the mascot image at `public/mascot.png` (transparent PNG works best). It appears on the quiz results screen and in the final CTA, and hides itself if the file is missing.

## Enquiry form backend
Copy `.env.example` to `.env` and set:
- `VITE_ENQUIRY_ENDPOINT` — URL that accepts `POST` JSON (fields in `src/lib/enquiry.ts`). Success is shown **only** on a 2xx response.
- `VITE_CONTACT_EMAIL` — optional; offered as a mailto fallback if submission isn't possible.

## Content
All copy lives in `src/lib/content.ts`. The competition name and format are placeholders marked `TODO` — replace with official details. No statistics, partner schools, dates or fees are stated anywhere.

## Structure
- `src/components` — Loader, Nav, shared UI (magnetic button, mask reveals, mascot)
- `src/sections` — Hero (+ lazy-loaded 3D `HeroScene`), Intro, Competition, Quiz, Benefits, Process, Enquiry, Finale (CTA + footer)
- `src/lib` — content, Lenis/GSAP smooth-scroll provider, enquiry service
