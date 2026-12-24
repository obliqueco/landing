import type { render } from "astro:content";
import MarkdownIt from "markdown-it";
import { RELEASES_URL } from "../../config/site.ts";
import { isLabeledBeta, isPublishedRelease, loadPublicReleases } from "../githubReleases.ts";

const markdown = new MarkdownIt({ html: false, linkify: true });

export type ChangelogContent = Awaited<ReturnType<typeof render>>["Content"];

export interface ChangelogEntry {
	version: string;
	date: Date;
	title?: string;
	prerelease: boolean;
	url?: string;
	html?: string;
	Content?: ChangelogContent;
}

/** Drops release names that only repeat the version, such as "Elaris v0.2.0 (public beta)". */
function releaseTitle(name: unknown, version: string) {
	if (typeof name !== "string") return undefined;
	const rest = name.trim().replace(/^Elaris\s+/i, "").replace(/\s*\(public beta\)$/i, "").replace(/^v/, "");
	return rest && rest !== version ? name : undefined;
}

function renderNotes(tag: string, body: unknown) {
	if (typeof body !== "string") return "";
	const notes = body.trimStart();
	const heading = notes.split(/\r?\n/, 1)[0].trimEnd();
	const content = heading === `# ${tag}` ? notes.slice(heading.length).trimStart() : notes;
	return markdown.render(content.replace(/^## What['’]s changed\s+(?=### )/i, ""));
}

export async function loadChangelogReleases(fetcher: typeof fetch = fetch): Promise<ChangelogEntry[] | null> {
	const releases = await loadPublicReleases(fetcher);
	if (releases === null) return null;

	return releases.filter(isPublishedRelease).map((release) => ({
		version: release.tag_name.replace(/^v/, ""),
		date: new Date(release.published_at),
		title: releaseTitle(release.name, release.tag_name.replace(/^v/, "")),
		prerelease: release.prerelease || isLabeledBeta(release),
		url: `${RELEASES_URL}/tag/${encodeURIComponent(release.tag_name)}`,
		html: renderNotes(release.tag_name, release.body),
	}));
}

export function mergeChangelogEntries(manual: ChangelogEntry[], releases: ChangelogEntry[]) {
	const manualVersions = new Set(manual.map(({ version }) => version));
	const releaseUrls = new Map(releases.map(({ version, url }) => [version, url]));
	return [
		...manual.map((entry) => ({ ...entry, url: releaseUrls.get(entry.version) })),
		...releases.filter(({ version }) => !manualVersions.has(version)),
	].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function formatChangelogDate(date: Date) {
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	});
}
