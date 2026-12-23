import { GITHUB_REPO } from "../config/site.ts";

type PublishedRelease = Record<string, unknown> & {
	tag_name: string;
	published_at: string;
	prerelease: boolean;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function isPublishedRelease(value: unknown): value is PublishedRelease {
	return isRecord(value) && value.draft === false &&
		typeof value.tag_name === "string" && value.tag_name.length > 0 &&
		typeof value.published_at === "string" && Number.isFinite(Date.parse(value.published_at)) &&
		typeof value.prerelease === "boolean";
}

export function isLabeledBeta(release: PublishedRelease) {
	if (!/^v0\.\d+\.\d+$/.test(release.tag_name)) return false;
	const firstLine = typeof release.body === "string" ? release.body.trimStart().split(/\r?\n/, 1)[0] : "";
	const title = typeof release.name === "string" ? release.name : "";
	return /\bbeta\b/i.test(`${title} ${firstLine}`);
}

export async function loadPublicReleases(fetcher: typeof fetch = fetch): Promise<unknown[] | null> {
	try {
		const response = await fetcher(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, {
			headers: { Accept: "application/vnd.github+json" },
			redirect: "error",
			signal: AbortSignal.timeout(8_000),
		});
		if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
		const releases: unknown = await response.json();
		if (!Array.isArray(releases)) throw new Error("GitHub returned an invalid release list");
		return releases;
	} catch (error) {
		console.warn("Could not load public Elaris releases:", error);
		return null;
	}
}
