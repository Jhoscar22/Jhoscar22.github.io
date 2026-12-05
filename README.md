# jhoscar22.github.io

Oscar Valdés's portfolio: a bilingual (English / Spanish) site where projects can be played inside the page.

**Status:** in progress (milestone M2, English / Spanish versions). Not live yet.

## Stack

[Astro](https://astro.build) · TypeScript (strict) · plain CSS · GitHub Pages

## Run it locally

Prerequisite: Node.js at the version in [`.node-version`](.node-version). Version managers such as [fnm](https://github.com/Schniz/fnm) read that file and switch automatically.

```sh
npm ci
npm run dev
```

Then open the address it prints (usually http://localhost:4321).

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with live reload |
| `npm run build` | Builds the static site into `dist/` |
| `npm run check` | Type-checks every file, including `.astro` components (a missing translation fails here) |
| `npm run preview` | Serves the built `dist/` locally, as it will be deployed |

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): how the site is put together (structure, layout, styles, fonts, accessibility).
- [`docs/DECISIONS.md`](docs/DECISIONS.md): what was decided, why, and what was considered instead.
