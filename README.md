# Elaris Browser website

[![GitHub release downloads](https://img.shields.io/github/downloads/obliqueco/elaris/total)](https://www.elarisbrowser.com/downloads)

Elaris is an independent, open-source browser built on Ladybird. The **public beta** is available for macOS (Apple Silicon) and Linux (x86-64 and ARM64). No invitation is required.

[Download the public beta](https://www.elarisbrowser.com/downloads) · [Installation and feedback guide](docs/public-beta.md) · [Changelog](https://www.elarisbrowser.com/changelog)

## Run the website locally

This repository contains the Astro website. The [browser source](https://github.com/obliqueco/elaris) lives in a separate repository.

Run `pnpm install`, then `pnpm exec astro dev --background` to start the site. Use `pnpm test` to check release handling and `pnpm build` to generate the Vercel deployment.

## Source structure

| Path | Responsibility |
| --- | --- |
| `src/components/` | Shared Astro shell and small visual components. |
| `src/features/` | Page-specific UI and domain logic, grouped by feature. |
| `src/scripts/hooks/` | Browser behavior attached to page elements; each initializer exits when its feature is absent. |
| `src/content/changelog/` | Optional Markdown overrides for release notes. |
| `src/styles/` | Design tokens and feature styles; `global.css` imports them in cascade order. |
| `src/config/site.ts` | Shared site URLs and navigation links. |

The client entry point is `src/scripts/site-interactions.ts`. Keep DOM behavior in a focused hook and call it from that entry point. Collection schemas stay in `src/content.config.ts`.

## Automatic release updates

Publish a GitHub release in `obliqueco/elaris`. Both `/downloads` and `/changelog` read the public release list through `src/features/githubReleases.ts`. There is no deploy hook, dispatch token or site rebuild to manage for new releases or edits.

Deploy the Astro project to Vercel with `pnpm build`, not just the static files in `dist/client`. The Vercel adapter uses incremental static regeneration for the two release pages; the rest of the site stays static. Each page is cached for five minutes. The first visit after expiry can see the previous version while Vercel refreshes that page in the background. If GitHub is unavailable, the route returns 503 so a failed refresh won’t replace a good cached page. With no cached page, visitors get a GitHub Releases link.

## Changelog (`/changelog`)

Entries come from two sources, merged and sorted newest first:

1. **GitHub Releases** of `obliqueco/elaris` (set in `src/config/site.ts`). Drafts are skipped, and the release body is rendered as Markdown with raw HTML disabled.
2. **Manual entries**: add a Markdown file to `src/content/changelog/`, e.g. `0.2.0.md`:

   ```md
   ---
   version: "0.2.0"
   date: 2026-12-20
   title: Optional headline
   prerelease: false
   ---

   ### Added
   - Notes in plain Markdown
   ```

   A manual entry replaces the GitHub release with the same version, so you can rewrite any release's notes.

## Public downloads (`/downloads`)

The server reads the **public** Elaris GitHub Releases list without credentials and
shows the newest complete immutable release in each channel. Bare `0.x.y` versions and
explicit `-beta.N` versions are public beta; bare `1.0.0` and later are stable.
Beta tags must be marked as prereleases on GitHub, except bare `0.x.y` releases
identified as beta in the title or first line of the release notes.
Linux `.deb`, `.rpm` and `.tar.gz` files are listed when present. Each version must include the Apple Silicon DMG, x86-64 and ARM64 AppImages, and their
matching `.sha256` files at the official versioned URLs. Drafts, alpha, canary, and
incomplete releases have no download links. While a new release is incomplete, the previous
complete release remains available. Binary assets stay on GitHub Releases.

## License

This repository is licensed under the GNU Affero General Public License v3.0 only. See [LICENSE](LICENSE).
