# Skilltopia

Official website for **Skilltopia** — an educational quiz & skill-building initiative for schools.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Motion**, **GSAP ScrollTrigger**, **Lenis**, and **Lucide Icons**.

## Getting Started

```bash
npm install
npm run dev       # start local dev server
npm run lint      # run oxlint checks
npm run build     # type-check + production build → dist/
npm run preview   # preview production build locally
```

## Add Your Mascot

Place your mascot image at `public/mascot.png` (a transparent PNG works best). It renders on the quiz results screen and final CTA, and hides itself gracefully if the file is missing.

## Enquiry Form Backend

Copy `.env.example` to `.env` and configure:

- `VITE_ENQUIRY_ENDPOINT` — URL that accepts `POST` JSON (payload fields defined in `src/lib/enquiry.ts`). Success is shown only on a `2xx` response.
- `VITE_CONTACT_EMAIL` — optional; offered as a `mailto:` fallback if submission isn't possible.

## Content

All site copy lives in `src/lib/content.ts`. Placeholder competition details marked `TODO` can be replaced with official details.

## Project Structure

- `src/components` — `Loader`, `Nav`, and shared UI primitives (`ui.tsx`)
- `src/sections` — `Hero`, `HeroStage`, `Intro`, `Competition`, `Quiz`, `Benefits`, `Process`, `Enquiry`, and `Finale` (`FinalCTA` + `Footer`)
- `src/lib` — site copy (`content.ts`), Lenis/GSAP smooth-scroll provider (`smooth.tsx`), and enquiry service (`enquiry.ts`)
