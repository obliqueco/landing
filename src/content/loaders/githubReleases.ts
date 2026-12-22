import { GITHUB_REPO } from "../../config/site";
import { isLabeledBeta } from "../../features/downloads/releases";
import type { Loader } from "astro/loaders";

type GitHubRelease = {
	tag_name: string;
	name: string | null;
	body: string | null;
	html_url: string;
	published_at: string | null;
	draft: boolean;
	prerelease: boolean;
};

function isPublishedRelease(release: GitHubRelease): release is GitHubRelease & { published_at: string } {
	return !release.draft && release.published_at !== null;
}

export const githubReleasesLoader: Loader = {
	name: "github-releases",
	load: async ({ store, logger, renderMarkdown, generateDigest }) => {
		const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
		if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

		let releases: GitHubRelease[];
		try {
			const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, { headers });
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			releases = await response.json();
		} catch (error) {
			// Keep the static site buildable when the GitHub API is unavailable.
			logger.warn(`Could not fetch GitHub releases: ${error}`);
			return;
		}

		store.clear();
		for (const release of releases.filter(isPublishedRelease)) {
			const body = release.body ?? "";
			store.set({
				id: release.tag_name,
				data: {
					version: release.tag_name.replace(/^v/, ""),
					date: new Date(release.published_at),
					title: release.name && release.name !== release.tag_name ? release.name : undefined,
					prerelease: release.prerelease || isLabeledBeta(release),
					url: release.html_url,
				},
				body,
				rendered: await renderMarkdown(body),
				digest: generateDigest(release),
			});
		}

		logger.info(`Loaded ${releases.length} GitHub releases`);
	},
};
