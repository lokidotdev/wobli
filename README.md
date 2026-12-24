# wobli

**Animated isometric illustrations you restyle in the browser.**

Pick an illustration, change its colours, outline and depth, then take it with you as a PNG, SVG, video, React component or embeddable player. Live at [wobli.space](https://wobli.space).

## Features

- **400 looping illustrations.** Browse, search, and filter by category. Every loop plays in the browser.
- **Live restyling.** Change colours, outline and depth, and see the result straight away. Every look gets its own shareable URL.
- **Exports:**
  - **PNG** with a transparent background, in several sizes
  - **SVG** to download, or copy straight into Figma
  - **Video** as MP4, or WebM with transparency, at the size, speed and loop count you choose
  - **React / Next.js** code for the `wobli` npm package
  - **Embed** a hosted, transparent player with an `<iframe>`
- **Built for search engines.** Pages render on the server, with per-page meta tags, JSON-LD, `sitemap.xml` and `robots.txt`.

## Tech stack

[TanStack Start](https://tanstack.com/start) (React 19, server-side rendering) · TanStack Router & Query · Tailwind CSS v4 · Zod · Motion & GSAP · Mediabunny (in-browser video encoding) · Vite · Cloudflare Workers

## Getting started

You need **Node.js 22+** and **pnpm**.

```bash
git clone https://github.com/lokidotdev/wobli.git
cd wobli
pnpm install
pnpm dev            # http://localhost:3000
```

The illustration catalogue ships with the repo, so you don't need any other service.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the dev server on port 3000 |
| `pnpm build` | Makes a production build in `dist/` |
| `pnpm preview` | Serves the production build on your machine |
| `pnpm typecheck` | Checks types with TypeScript |
| `pnpm posters` | Makes WebP posters from the PNG masters in `public/posters` |
| `pnpm deploy` | Builds and deploys to Cloudflare Workers with Wrangler |

## Configuration

The only setting is optional. Copy `.env.example` to `.env` to change it.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_SITE_URL` | Public origin for canonical links, OG images, JSON-LD, the sitemap and robots.txt | `https://wobli.space` (`http://localhost:3000` in dev) |

## Deploying

The site runs on Cloudflare Workers (see `wrangler.jsonc`):

```bash
pnpm deploy         # pnpm build && wrangler deploy
```

With a custom domain, `src/server.ts` caches rendered pages at the edge with stale-while-revalidate. A page is fresh for 60 seconds. After that it is served stale while it re-renders in the background. The `x-isr` response header shows `HIT`, `STALE`, `MISS` or `BYPASS`.

## Project structure

```
src/
  routes/      thin route files (loader + head + component)
  features/    illustrations · customizer · style · export · landing · docs · guide · seo · sponsors
  shared/      ui/ (design system) · hooks/ · lib/ · config/
  styles/      Tailwind v4 tokens
  vendor/      the wobli rendering engine
public/        posters, fonts, icons, manifest
scripts/       build helpers (poster generation)
```

Routes stay thin, and each feature keeps its own components, hooks and schemas. Components get data through query hooks and never call `fetch` themselves. [DESIGN.md](DESIGN.md) covers the visual language.

## Contributing

Issues and pull requests are welcome. Run `pnpm typecheck` before you open a PR.

If wobli is useful to you, you can support it on [GitHub Sponsors](https://github.com/sponsors/lokidotdev) or [Buy Me a Coffee](https://buymeacoffee.com/loki.exe).

## License

[MIT](LICENSE) © wobli
