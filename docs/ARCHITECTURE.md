# Architecture

How the site is put together today. For *why* each choice was made, see [`DECISIONS.md`](DECISIONS.md).

## Overview

The site is built with [Astro](https://astro.build). At build time (`npm run build`) every page is rendered to a plain HTML file in `dist/`. Nothing runs in the browser yet: there is no client-side JavaScript. `dist/` is generated output and is not committed.

## Folder structure

```
astro.config.mjs        Astro config: font families (Fonts API)
src/
  pages/
    index.astro         Home page (/). Every file in pages/ becomes a URL.
  layouts/
    BaseLayout.astro    The HTML document every page shares
  components/
    SiteHeader.astro    Sticky header: brand + main navigation
    SiteFooter.astro    Copyright + external links
  styles/
    tokens.css          Design tokens (CSS custom properties)
    global.css          Site-wide base rules and shared utilities
public/                 Files copied as-is to the site root (favicons)
docs/                   This documentation
```

## How a page is built

A page only provides its content. It wraps that content in `BaseLayout` and passes a `title` and a `description`:

```astro
<BaseLayout title="…" description="…">
  …page content…
</BaseLayout>
```

`BaseLayout` renders the whole document around it:

1. `<head>`: charset, viewport, `<title>`, meta description, favicon, fonts.
2. A **skip link** ("Skip to content") as the first focusable element.
3. `SiteHeader`.
4. `<main id="main" class="container">`, where the page content goes (`<slot />`).
5. `SiteFooter`.

`BaseLayout` also imports `global.css`, so every page that uses the layout gets the base styles.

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
- On phones it wraps into two rows (brand, then navigation spread across the width). From 40rem it is a single row. `--header-height` changes with it.
- Links change to the accent color on hover, only on devices that support hover (`@media (hover: hover)`), so touch screens don't keep a stuck hover color.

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
