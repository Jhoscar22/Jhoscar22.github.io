# Design decisions

Each entry: what was decided, why, and what was considered instead.
Newest decisions go at the end of their section. When a decision changes, edit the entry and say what it replaced.

## Positioning

**The site presents a frontend developer who builds interactive things.** The concept is that projects can be played inside the page, not only linked to GitHub. Fullstack skills and data work appear as experience, not as the headline. *Considered:* presenting fullstack and data analysis as equal tracks (dilutes the message for every type of role).

## Stack

**Astro, with React islands only where interactivity justifies it.** Astro renders every page to static HTML at build time and ships no JavaScript unless a component asks for it. The site is mostly text and images, so most pages need none. It also has built-in i18n routing and content collections with a validated schema. React stays available for the few interactive pieces. *Considered:*
- **Vite + TypeScript without a framework** (as in Minesweeper): routing per language, per-page `<head>`, sitemap and a Markdown pipeline would all be hand-built.
- **React as a single-page app:** content rendered by JavaScript, and GitHub Pages returns 404 on deep links without workarounds.
- **Next.js with `output: 'export'`:** pre-renders fine, but on a static host it has no middleware or built-in i18n routing in the App Router, `next/image` needs an external loader, and every page ships the React runtime. Next.js is already shown in another project.

**Plain CSS with custom properties, no Tailwind.** A goal of this project is learning CSS itself: layout, cascade, design tokens. *Considered:* Tailwind (common in job postings, but it would replace writing CSS with learning its class names).

**TypeScript in strict mode** (`astro/tsconfigs/strict`), as in Minesweeper.

## Internationalization

**One route per language: English at `/`, Spanish at `/es/`.** Each language gets its own URL, so a Spanish page can be shared and indexed, and pages work without JavaScript. Astro's `prefixDefaultLocale: false` keeps English unprefixed, so the root needs no redirect page. *Considered:* swapping text with JavaScript on one URL (no shareable Spanish link, a flash of the wrong language, depends on JS).

**No automatic redirect by browser language.** It surprises users and crawlers, and on a static host it could only be done with JavaScript. A visible EN/ES switch links to the equivalent page instead.

## Minesweeper integration

**Import the game's `mount()` through a git dependency pinned to a release tag.** `mount(root)` was designed for this: it builds the game inside any element and returns a cleanup function. Pinning a tag makes every upgrade a deliberate change. The game needs a library build first (Minesweeper M5.5). *Considered:*
- **iframe to the live page:** total isolation, but fixed heights, awkward focus and keyboard handling, and no way to share the site's styles.
- **Publishing to npm:** versioning overhead for a single consumer.
- **Git submodule:** constant friction (detached HEAD, extra CI setup).
- **Copying the built files:** copies drift out of date.

**The game stays in English in phase 1.** Translating its interface is planned for later.

## Workflow

**Every milestone happens on its own branch and reaches `main` through a pull request.** GitHub Pages publishes `main`, so `main` must always be ready to be seen. A branch keeps unfinished work out of the live site and gets reviewed before merging.
