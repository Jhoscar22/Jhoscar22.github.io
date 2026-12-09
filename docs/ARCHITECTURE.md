# Architecture

How the site is put together today. For *why* each choice was made, see [`DECISIONS.md`](DECISIONS.md).

## Overview

The site is built with [Astro](https://astro.build). At build time (`npm run build`) every page is rendered to a plain HTML file in `dist/`. Nothing runs in the browser yet: there is no client-side JavaScript. `dist/` is generated output and is not committed.

## Folder structure

```
astro.config.mjs        Astro config: site URL, i18n routing, font families (Fonts API)
src/
  pages/
    index.astro         English home (/). Every file in pages/ becomes a URL.
    es/index.astro      Spanish home (/es/)
  layouts/
    BaseLayout.astro    The HTML document every page shares
  components/
    HomePage.astro      Home page content, rendered by both language routes
    MinesweeperEmbed.astro  The playable Minesweeper, loaded when it nears the viewport
    SiteHeader.astro    Sticky header: brand, language switch, main navigation
    SiteFooter.astro    Copyright + external links
  i18n/
    ui.ts               Interface strings per language and i18n helpers
  styles/
    tokens.css          Design tokens (CSS custom properties)
    global.css          Site-wide base rules and shared utilities
public/                 Files copied as-is to the site root (favicons)
docs/                   This documentation
```

## How a page is built

A route file in `pages/` only picks the language and renders a page component, so both languages share one implementation:

```astro
<HomePage lang="es" />
```

The page component wraps its content in `BaseLayout` and passes the language, a `title` and a `description`:

```astro
<BaseLayout lang={lang} title={t("meta.title")} description={t("meta.description")}>
  …page content…
</BaseLayout>
```

`BaseLayout` renders the whole document around it:

1. `<html lang>` set to the page's language, and a `<head>` with charset, viewport, `<title>`, meta description, `hreflang` alternates, favicon and fonts.
2. A **skip link** ("Skip to content") as the first focusable element.
3. `SiteHeader`, which receives the language.
4. `<main id="main" class="container">`, where the page content goes (`<slot />`).
5. `SiteFooter`.

`BaseLayout` also imports `global.css`, so every page that uses the layout gets the base styles.

## Languages

English is served at `/` and Spanish at `/es/` (Astro i18n routing, `prefixDefaultLocale: false`). Paths are the same in both languages after the prefix, and section ids (`#work`, `#about`…) stay in English in both.

- **Interface strings** live in `src/i18n/ui.ts`. The English object defines the keys; the Spanish one is typed `Record<keyof typeof en, string>`, so a missing translation is a type error. `Lang` (`"en" | "es"`) is derived from the dictionary. `useTranslations(lang)` returns `t(key)`.
- **`pathWithoutLocale(pathname)`** returns the current path without the `/es` prefix. The layout and the header use it to link to the same page in the other language.
- **URLs** come from Astro's `astro:i18n` helpers: `getRelativeLocaleUrl` for links people click (works locally and in production), `getAbsoluteLocaleUrl` only for the `hreflang` tags, which need the full domain (`site` in `astro.config.mjs`).
- **`hreflang` alternates** in the `<head>` (`en`, `es`, `x-default` → English) tell search engines which URL serves each language.
- **Type checking:** `npm run dev` and `npm run build` don't check types. `npm run check` (`astro check`) does, including `.astro` files.

## Styles

### Where styles live

| Place | Reach | Used for |
|---|---|---|
| `styles/global.css` | Every page | Base rules (`box-sizing`, `body`, headings, `:focus-visible`, scroll behavior) and shared utilities (`.container`) |
| `<style>` inside a `.astro` file | That component only | Everything specific to the component |
| `style="…"` attribute | One element | Not used |

Astro scopes component styles: it adds a `data-astro-cid-*` attribute to the component's elements and rewrites its selectors to match. A `ul` rule in the header never reaches the footer's `ul`. Scoped styles also don't reach into child components.

### Design tokens (`tokens.css`)

All colors, border widths, radii, shadow offsets, spacing and layout sizes are custom properties on `:root`. Components use `var(--token)` instead of raw values.

- **Named by role, not by value:** `--color-accent`, `--color-water`, not `--teal`.
- **Spacing in `rem`:** a scale from `--space-3xs` (0.125rem) to `--space-3xl` (4rem). `rem` follows the user's browser font size.
- **Values that depend on screen size are one token whose value changes** inside a media query: `--header-height` and `--gutter`. Everything that uses them adapts automatically.

### Responsive approach

**Mobile first:** base rules are written for small screens, and `@media (min-width: 40rem)` blocks at the end of each stylesheet add the changes for wider screens. The breakpoint is in `rem`, so it moves with the user's font size.

### Layout grid

`.container` (in `global.css`) aligns content to one shared column: at most `--container-max` (75rem) wide, centered, with `--gutter` on each side (24px on phones, 48px from 40rem). It does this with padding alone, not with `max-width`:

```css
padding-inline: calc(max(0px, (100% - var(--container-max)) / 2) + var(--gutter));
```

On a wide screen, `(100% - --container-max) / 2` is the leftover space on each side; `max(0px, …)` keeps it from going negative on narrow screens; the gutter is added on top. Because the element itself stays full width, its background and borders span the whole window while its content lines up with everything else. The header, `<main>` and the footer all use `.container`.

`html { scroll-padding-top: var(--header-height); }` keeps in-page anchor targets from landing under the sticky header.

### Header behavior

- Sticky at the top, with an opaque background so content scrolling under it stays hidden.
- Laid out with CSS Grid and named areas. Phones: `"brand switch" / "nav nav"` (name and language switch on the first row, navigation spread across the second). From 40rem: one row, `"brand nav switch"`. `--header-height` changes with it.
- The brand uses `justify-self: start` so its link (and click area) is only as wide as the name.
- Navigation links don't wrap (`white-space: nowrap`); the list itself may wrap to a second row on very narrow screens, so Spanish labels never cause horizontal scrolling.
- The **language switch** is two links (EN / ES) to the current page in each language, grouped with a translated `aria-label`. Each link has `lang`, `hreflang` and a full-name `aria-label` ("English", "Español"). The current language carries `aria-current="true"`, and the filled style is selected from that same attribute.
- Links change to the accent color on hover, only on devices that support hover (`@media (hover: hover)`), so touch screens don't keep a stuck hover color.

## The embedded Minesweeper

The game comes from its own repo as a git dependency pinned to a release tag (`"minesweeper": "github:Jhoscar22/Minesweeper#v1.1.1"`). Installing it runs the game's `prepare` script, which builds its library (`dist-lib/`: JS, CSS, type declarations); `allowScripts` in `package.json` approves that script for this exact version.

`MinesweeperEmbed.astro`:

- **CSS up front:** `import "minesweeper/style.css"` in the frontmatter, so the game never appears unstyled. Its styles are scoped under `.minesweeper` and don't leak into the site.
- **JavaScript on demand:** a `<script>` watches the host element with an `IntersectionObserver` (`rootMargin: 200px`). When it nears the viewport, the observer disconnects and `await import("minesweeper")` downloads the game as a separate chunk, then `mount(host)` renders it. Visitors who never scroll that far never download it. `mount` runs in the browser, never in the frontmatter, because the frontmatter runs at build time where there is no `document`.
- **No layout shift:** the host reserves space with `min-height` before the game loads.
- **No JavaScript:** a `<noscript>` link points to the standalone game.
- **No cleanup:** the page is static, so the game lives as long as the page; `mount`'s cleanup function would only matter with client-side page transitions.
- The game adapts to the width it is given (container queries inside the library), and its interface stays in English in both languages for now.

## Fonts

Fonts come from the Astro Fonts API (`fonts` in `astro.config.mjs`) with the Fontsource provider. Astro downloads them at build time and serves them from the site itself, with optimized fallbacks.

| Family | CSS variable | Weights | Used for |
|---|---|---|---|
| Space Grotesk | `--font-space-grotesk` | 500–700 | Headings, brand |
| Inter | `--font-inter` | 400–600 | Body text |
| JetBrains Mono | `--font-jetbrains-mono` | 500–700 | Labels and tags (fallback: `monospace`) |

`BaseLayout` adds a `<Font>` tag per family. Space Grotesk and Inter are preloaded because they appear on first paint; JetBrains Mono is not.

## Accessibility baseline

- Landmarks: `<header>`, `<nav aria-label="Main">`, `<main>`, `<footer>`. Navigation links are a `<ul>`, so screen readers announce how many there are.
- Skip link: visually hidden (moved off-screen with `transform`, not `display: none`, so it stays focusable) and shown on focus.
- `:focus-visible` draws a 3px accent outline for keyboard users only.
- Smooth scrolling only when the user hasn't asked to reduce motion (`prefers-reduced-motion`).
- Navigation links have vertical padding to enlarge their tap area.
- Decorative characters are hidden from screen readers (`aria-hidden` on the brand's dot).
