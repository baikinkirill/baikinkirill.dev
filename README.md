# baikinkirill.dev

Personal profile built with Next.js App Router, React, TypeScript, HeroUI and
xterm.js. The terminal runs entirely in the browser; it has no system shell.

## Development

Use Node.js 26 (`nvm install` if you use nvm).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Click the keycap and type `help`. Minimize or
press Escape to keep the session. Close the window or type `exit` to reset it.

Edit `profile.json` and reload the page. Next reads it on each request, so
no rebuild is needed. Use HTTPS links and a plain email address. Omit a
contact or leave it empty to hide it. `role` uses `position at company`;
previous jobs in `experience` have `company`, `role` and `period` strings.

## Feature-Sliced Design

| Layer | Responsibility |
| --- | --- |
| `src/app` | Next.js routes, request-time metadata, theme provider and global CSS |
| `src/_pages/home` | Composes the profile page; `_pages` avoids the Next.js Pages Router |
| `src/widgets/profile-terminal` | Keycap and dialog, window controls and viewport handling |
| `src/features` | Theme selection, contact links, terminal session and command editor |
| `src/entities/profile` | Profile schema, contact destinations and server-only file access |
| `src/shared/styles` | Design tokens and local font faces |

Use the slice's `index.ts` from higher layers and relative imports within
the slice. `index.server.ts` keeps file access out of the client bundle.
`npm run lint:fsd` checks import direction, slice boundaries and public APIs.
See [DESIGN.md](DESIGN.md) for the visual contract and `public/` for the
original fonts, contact strip and credits.

## Checks and production

```sh
npm run lint
npm run lint:fsd
npm test
npm run typecheck
npm run build
npm start
```

`npm start` serves the production build on http://localhost:3000.

`tsc` uses TypeScript 7 via `@typescript/native`. The `typescript` alias
supplies the TypeScript 6 API required by `eslint-config-next`.
