# baikinkirill.dev

Minimal Next.js App Router project with TypeScript and ESLint.

## Development

Use Node.js 26 (`nvm install` if you use nvm).

```sh
npm ci
npm run dev
```

Open http://localhost:3000 and edit `src/app/page.tsx`.

## Checks and production

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

`tsc` uses TypeScript 7 via `@typescript/native`. The `typescript` alias
supplies the TypeScript 6 API required by `eslint-config-next`.
