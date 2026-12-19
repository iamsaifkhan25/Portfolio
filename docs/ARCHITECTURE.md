# Architecture

A small Next.js App Router site, statically rendered and hosted on Netlify.

## Layout

```
src/
  app/                  Routes (each folder is a URL)
    layout.tsx          Shell: font, skip link, navbar, footer, default metadata
    page.tsx            Home
    projects/           Project collection
    resume/             Resume content, plus PDF and Word downloads
    contact/            Contact details (server) + ContactForm (client)
    opengraph-image.tsx Generated social preview image
    robots.ts, sitemap.ts
  components/           Shared UI (navbar, project showcase and dialog)
  data/                 Site content as typed data: projects.ts, resume.ts
  lib/                  site.ts (URL, contact details, page metadata), contact.ts (form logic)
public/
  projects/<id>/        Project screenshots (WebP)
  __forms.html          Static Netlify Forms definition for the contact form
tests/                  node:test suites, no extra test framework
```

## Key decisions

**Content is data.** Projects and resume entries live in `src/data/` with TypeScript types, so the UI only renders and the content can be edited in one place. `tests/projects.test.mjs` checks ids, ordering, case-study completeness, and that every referenced image exists.

**Server components by default.** Only interactive pieces are client components: the navbar menu, the project showcase/dialog, and `ContactForm`. Pages stay server-rendered, which keeps metadata on the page itself and the JavaScript bundle small.

**Styling.** Component styles use CSS Modules. Tailwind CSS v4 provides the design tokens (`@theme` in `globals.css`), a few utilities in the root layout, and shared classes such as `type-*` and `glass-*`.

**Project dialog.** Opening a project expands its card into a full-screen native `<dialog>` with a FLIP-style animation. The animation math lives in `components/projectDialogMotion.ts`; it falls back to a simple fade when motion is reduced or the card is off-screen. `showModal()` provides focus containment and Escape handling.

**Contact form.** Netlify Forms needs a static form to detect at deploy time, so `public/__forms.html` declares the fields and `ContactForm` posts to it with `fetch`. Validation errors are shown inline. If delivery fails, the form switches to an "email me instead" panel and keeps the visitor's entries for a retry. A honeypot field filters bots. A test keeps the rendered fields and the static definition in sync.

**Inline head scripts.** Two small scripts in the root layout run before React hydrates. `lib/headCleanup.ts` removes the line break and promotional comment that Netlify's edge inserts into `<head>` on the production site; left in place, they make React throw hydration error #418 on every page and re-render it on the client. Netlify has no setting to turn this off. `lib/theme.ts` then applies the saved or system theme before first paint.

**SEO.** `lib/site.ts` builds canonical URLs and Open Graph/Twitter metadata per page. Netlify branch and preview deploys are marked `noindex`.

## Images

Screenshots are real captures of each project, converted to WebP (quality 90, metadata stripped), generally at 1600px wide. Some were edited before publishing: CSS Frosting's generator preview has card-like placeholder details masked, the October HackerRank output CSV is cropped to remove spreadsheet chrome, and the December HackerRank challenge page is cropped to remove empty side margins and the browser scrollbar (kept at 1230px, its cropped width, rather than upscaled). Captions on the site disclose these edits. The December event page only had a 2px browser edge line trimmed before resizing. Open Study Deck's studio, review, and library captures (December 2026, after the revamp) show a short deck written for the capture and loaded through the app's own library import, because the Turnstile check blocks automated guest generation; the captions say so. The pre-revamp captures are kept in `public/projects/open-study-deck/before-revamp/` and shown through the optional `previousVersion` field, a section of the dialog that is closed by default.
