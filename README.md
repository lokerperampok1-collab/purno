# Buttonscarves Storefront Clone

Fashion e-commerce storefront built with `Next.js 16`, `React 19`, `TypeScript`, `Prisma`, and live product data sourced from `buttonscarves.com`.

## Project Commands

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run e2e
npm run pw:install
npm run mcp:playwright
```

- `npm run dev`: local development server
- `npm run build`: production build using webpack
- `npm run lint`: ESLint checks
- `npm run test`: unit tests for catalog and checkout logic
- `npm run e2e`: Playwright smoke tests
- `npm run pw:install`: install Playwright Chromium into `.playwright`
- `npm run mcp:playwright`: start the Playwright MCP server for browser automation

## Codex Tooling

Codex workflow untuk repo ini didokumentasikan di [docs/codex-tooling.md](/E:/purno/docs/codex-tooling.md).

Ringkasannya:

- MCP utama: `playwright`
- MCP opsional: `figma`
- Skill utama untuk implementasi UI: `frontend-skill`
- Skill utama untuk browser QA: `playwright`, `playwright-interactive`, `screenshot`
- Skill review keamanan ringan: `security-best-practices`

Setelah install skill global baru, restart Codex supaya skill terdeteksi.

## Notes

- Live catalog, image, dan merchandising modules mengambil data dari `buttonscarves.com`.
- Checkout dan order persistence tetap lokal lewat `Prisma` + `SQLite`.
- Repo ini memakai `Next.js 16`; ikuti panduan lokal di `node_modules/next/dist/docs/` saat mengubah codepath framework-sensitive.
