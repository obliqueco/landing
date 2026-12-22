# Elaris Browser website

[![GitHub release downloads](https://img.shields.io/github/downloads/obliqueco/elaris/total)](https://www.elarisbrowser.com/downloads)

Elaris is an independent, open-source browser built on Ladybird. The **public beta** is available for macOS (Apple Silicon) and Linux (x86-64 and ARM64). No invitation is required.

[Download the public beta](https://www.elarisbrowser.com/downloads) · [Installation and feedback guide](docs/public-beta.md) · [Changelog](https://www.elarisbrowser.com/changelog)

## Run the website locally

This repository contains the Astro website. The [browser source](https://github.com/obliqueco/elaris) lives in a separate repository.

Run `pnpm install`, then `pnpm dev` to start the site. Use `pnpm test` to check release selection and `pnpm build` to generate the static site.

## Source structure

| Path | Responsibility |
| --- | --- |
| `src/components/` | Shared Astro shell and small visual components. |
| `src/features/` | Page-specific UI and domain logic, grouped by feature. |
| `src/scripts/hooks/` | Browser behavior attached to page elements; each initializer exits when its feature is absent. |
| `src/content/loaders/` | Build-time sources used by Astro content collections. |
| `src/styles/` | Design tokens and feature styles; `global.css` imports them in cascade order. |
| `src/config/site.ts` | Shared site URLs and navigation links. |

The client entry point is `src/scripts/site-interactions.ts`. Keep DOM behavior in a focused hook and call it from that entry point. Changelog fetch and display rules live with the changelog feature; collection schemas stay in `src/content.config.ts`.

## Changelog (`/changelog`)

Entries come from two sources, merged and sorted newest first:

1. **GitHub Releases** of `obliqueco/elaris` (set in `src/config/site.ts`), fetched at build time.
   Drafts are skipped. Publish a release and rebuild the site; nothing else to edit.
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

### Automating rebuilds

The site is static, so new releases appear after a rebuild. `.github/workflows/rebuild-on-release.yml`
calls a deploy hook (secret `DEPLOY_HOOK_URL`) daily and on demand. For instant updates, add this to a
workflow in the `elaris` repo, using a token that can access this repo:

```yaml
on:
  release:
    types: [published, edited]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - run: >
          curl -X POST -H "Authorization: Bearer ${{ secrets.LANDING_DISPATCH_TOKEN }}"
          -H "Accept: application/vnd.github+json"
          https://api.github.com/repos/obliqueco/landing/dispatches
          -d '{"event_type":"release-published"}'
```

Optional: set `GITHUB_TOKEN` in the build environment to avoid GitHub API rate limits.

## Public downloads (`/downloads`)

The static build reads the **public** Elaris GitHub Releases list without credentials and
shows the newest complete immutable release in each channel. Bare `0.x.y` versions and
explicit `-beta.N` versions are public beta; bare `1.0.0` and later are stable.
Beta tags must be marked as prereleases on GitHub, except bare `0.x.y` releases
identified as beta in the title or first line of the release notes.
Linux `.deb`, `.rpm` and `.tar.gz` files are listed when present. Each version must include the Apple Silicon DMG, x86-64 and ARM64 AppImages, and their
matching `.sha256` files at the official versioned URLs. Drafts, alpha, canary, and
incomplete releases have no download links. On API errors the page builds an unavailable
state rather than guessing download URLs.

The same release-triggered deploy hook above refreshes both the changelog and downloads.
Binary assets remain on GitHub Releases. Run `pnpm test` for release-selection fixtures.

## License

This repository is licensed under the GNU Affero General Public License v3.0 only. See [LICENSE](LICENSE).
