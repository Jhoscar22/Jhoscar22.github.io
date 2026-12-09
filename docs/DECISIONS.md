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

**Interface strings live in a typed dictionary, with the keys derived from the English object.** The English object is the single source of truth: adding a key there makes TypeScript demand the Spanish translation (`Record<keyof typeof en, string>`), and `npm run check` fails until it exists. The language type is derived the same way, so an unsupported language is a compile error instead of a runtime check. *Considered:* a separately written union type of keys (two places to update, free to drift).

**Both language routes render one page component.** `pages/index.astro` and `pages/es/index.astro` only pass `lang` to `HomePage`, so content and layout fixes apply to both languages at once. *Considered:* duplicating each page per language.

**The language switch is a pair of links, not a form control.** Changing language changes the URL, and navigation is what links are for: they work without JavaScript, search engines follow them, they can be opened in a new tab, and screen readers announce them as links. *Considered:*
- **Radio buttons:** need JavaScript to navigate, and arrow keys would change the selection (and the page) on every press.
- **A toggle switch (checkbox):** implies an on/off setting on the same page.

**Paths and section ids are the same in both languages** (only the `/es` prefix differs). Linking to "this page in the other language" is a string operation, and in-page anchors don't need translating.

## Minesweeper integration

**Import the game's `mount()` through a git dependency pinned to a release tag.** `mount(root)` was designed for this: it builds the game inside any element and returns a cleanup function. Pinning a tag makes every upgrade a deliberate change. The game needs a library build first (Minesweeper M5.5). *Considered:*
- **iframe to the live page:** total isolation, but fixed heights, awkward focus and keyboard handling, and no way to share the site's styles.
- **Publishing to npm:** versioning overhead for a single consumer.
- **Git submodule:** constant friction (detached HEAD, extra CI setup).
- **Copying the built files:** copies drift out of date.

**The game's JavaScript loads only when it nears the viewport** (`IntersectionObserver` + dynamic `import()`), and its CSS loads with the page. Most of the home page doesn't need the game's code, so first load stays light; loading the small stylesheet up front avoids a flash of an unstyled game. *Considered:* a regular import (every visitor downloads the game); loading the CSS lazily too (unstyled flash).

**Install scripts are approved per version (`allowScripts`).** The game's `prepare` script runs code on the machine that installs it, and newer npm versions skip unapproved install scripts silently, which would break the build in CI. Approvals are pinned to a version, so every upgrade is reviewed again.

**The game stays in English in phase 1.** Translating its interface is planned for later.

## Styling

**Design tokens are named by role, not by value** (`--color-accent`, not `--teal`). A role name stays true when the value changes, for example in a future dark theme. *Considered:* naming tokens after their color (the name becomes wrong the first time the value changes).

**A value that depends on screen size is one token whose value changes in a media query** (`--header-height`, `--gutter`). Every rule that uses it adapts automatically. *Considered:* one token per screen size (every consumer must pick one and repeat the media query; forgetting one breaks silently).

**Spacing, sizes and breakpoints use `rem`.** They follow the font size the user sets in the browser, so larger text gets proportionally larger spacing and the layout switches earlier when text would no longer fit. *Considered:* `px` (ignores the user's setting); fluid `clamp()` values (useful later for hero type and section spacing, unnecessary now).

**Mobile first, one breakpoint at 40rem.** Base rules target phones; `min-width` media queries at the end of each stylesheet add the wide-screen changes, so they win the cascade by source order.

**Component styles live in the component.** Astro scopes them, so they can't leak. `global.css` only holds base rules and shared utilities such as `.container`. Inline `style` attributes are not used. *Considered:* component rules in `global.css` (a `nav` rule there would also style any future `nav`).

**One layout grid: `.container` aligns content with padding, not with `max-width`.** Its side padding is computed so the content sits in a centered column of at most `--container-max`, plus the gutter. The element itself stays full width, so a header or footer can use `.container` directly and keep a full-width background and border, with no extra wrapper element. *Considered:*
- **`max-width` + `margin-inline: auto`** (the classic container): simplest to read, but the background and borders shrink with the content, so full-width bars need an inner wrapper `div`.
- **Tuning each component's padding separately:** edges drift apart.

**Fonts are self-hosted through the Astro Fonts API.** Astro downloads the files at build time and serves them from the site, with preload links and size-matched fallbacks that reduce layout shift. Visitors' browsers never contact a third party, so their IP addresses are not sent to Google (a GDPR concern in the EU). *Considered:* a Google Fonts `<link>` (an extra connection to another server on every visit and the privacy issue above).

## Header and navigation

**The header is sticky, and on phones it wraps into two rows** (brand, then navigation). All four links stay visible without JavaScript. *Considered:*
- **A hamburger menu:** a compact header, but it needs JavaScript, `aria-expanded` and focus management, and hides navigation behind a tap. Too much for four links.
- **A non-sticky header on phones:** it saves screen space while reading. It remains a one-line change if the two-row sticky header feels heavy on real devices.

**Navigation links are spaced with `gap` only, with no horizontal padding.** Every focus outline then has the same shape, and the first and last words line up exactly with the container edges, with no special case. Vertical padding keeps the tap area tall. *Considered:* horizontal padding plus `li:last-child` to remove it from the last link (that link's focus outline looks different); a negative margin on the list (works, but harder to read).

**Hover colors apply only on devices that can hover** (`@media (hover: hover)`). Touch screens emulate hover on tap, which would leave a link stuck in its hover color. Keyboard users get the `:focus-visible` outline instead.

**The header uses CSS Grid with named areas, and its HTML order is brand → language switch → navigation.** Grid places the switch next to the name on phones and after the navigation on wide screens without changing the HTML. Keyboard focus follows the HTML, so it matches the visual order on phones and differs on wide screens (switch before navigation). *Considered:* HTML order matching wide screens (mismatch on phones instead); flexbox with `order` (same focus trade-off, harder to read than a map of areas).

**Navigation labels never break, and the list may wrap on very narrow screens.** Spanish labels are about 20–30% longer than English ones. At 320px (the WCAG reflow width) the list drops a link to a second row instead of overflowing the page.

## Workflow

**Every milestone happens on its own branch and reaches `main` through a pull request.** GitHub Pages publishes `main`, so `main` must always be ready to be seen. A branch keeps unfinished work out of the live site and gets reviewed before merging.
