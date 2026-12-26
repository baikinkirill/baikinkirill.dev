# baikinkirill.dev

Static personal site built with Next.js App Router, React, TypeScript, HeroUI
and xterm.js. The terminal runs in the browser; it has no system shell.

## Static build

```sh
npm ci
npm run build
```

Publish the **contents of `out/`** at the root of a static host. Keep
`index.html`, `_next/`, fonts and the other exported files together.
No Next.js process, Node.js runtime or request-time rendering is needed.
The HTML contains the profile and contact links. JavaScript enables theme
switching, tooltips and the terminal.

For a local preview only, run `npm run preview` (requires Python 3.7+) and
open http://127.0.0.1:4173. Use HTTP rather than opening `index.html` via
`file://` because the asset paths start at the site root.

Alternatively, export the same static files with Docker instead of local Node:

```sh
docker buildx build --output type=local,dest=out .
```

## Development

Use Node.js 26 (`nvm install` if you use nvm).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Click the keycap and type `help`. Minimize or
press Escape to keep the session. Close the window or type `exit` to reset it.

Edit `profile` in `src/entities/profile/model/profile.ts` and rebuild before
publishing. Use HTTPS links and a plain email address. Omit a
contact or leave it empty to hide it. `role` uses `position at company`;
previous jobs in `experience` have `company`, `role` and `period` strings.

## Feature-Sliced Design

| Layer | Responsibility |
| --- | --- |
| `src/app` | Next.js routes, static metadata, theme provider and global CSS |
| `src/_pages/home` | Composes the profile page; `_pages` avoids the Next.js Pages Router |
| `src/widgets/profile-terminal` | Keycap and dialog, window controls and viewport handling |
| `src/features` | Theme selection, contact links, terminal session and command editor |
| `src/entities/profile` | Typed profile data and contact destinations |
| `src/shared/styles` | Design tokens and local font faces |

Use the slice's `index.ts` from higher layers and relative imports within
the slice.
`npm run lint:fsd` checks import direction, slice boundaries and public APIs.
See [DESIGN.md](DESIGN.md) for the visual contract and `public/fonts/` for
the original fonts and licenses. Contact icons come from `react-icons/ri`.

## Checks

```sh
npm run lint
npm run lint:fsd
npm test
npm run typecheck
npm run build
```

`tsc` uses TypeScript 7 via `@typescript/native`. The `typescript` alias
supplies the TypeScript 6 API required by `eslint-config-next`.
