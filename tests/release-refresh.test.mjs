import assert from "node:assert/strict";
import test from "node:test";
import { RELEASES_URL } from "../src/config/site.ts";
import { loadChangelogReleases, mergeChangelogEntries } from "../src/features/changelog/entries.ts";
import { loadDownloads } from "../src/features/downloads/releases.ts";

function publicBeta(version, day) {
	const suffixes = ["macos-arm64.dmg", "linux-x86_64.AppImage", "linux-aarch64.AppImage"];
	return {
		tag_name: `v${version}`,
		name: `Elaris v${version} (public beta)`,
		body: `# v${version}\r\n\r\n## What's changed\r\n\r\n### Imports\r\n\r\nNew **tabs**`,
		draft: false,
		prerelease: false,
		immutable: true,
		published_at: `2026-12-${day}T10:00:00Z`,
		assets: suffixes.flatMap((suffix) => [suffix, `${suffix}.sha256`]).map((suffix) => {
			const name = `Elaris-${version}-${suffix}`;
			return { name, state: "uploaded", size: 100, browser_download_url: `${RELEASES_URL}/download/v${version}/${name}` };
		}),
	};
}

test("both pages pick up a newly published beta, late assets and edited notes on refresh", async () => {
	const first = publicBeta("0.1.0", 22);
	const next = publicBeta("0.1.1", 23);
	next.draft = true;
	const fetcher = async () => Response.json([first, next]);
	assert.equal((await loadDownloads(fetcher)).beta.version, "0.1.0");
	assert.deepEqual((await loadChangelogReleases(fetcher)).map((entry) => entry.version), ["0.1.0"]);

	next.draft = false;
	const checksum = next.assets.pop();
	assert.equal((await loadDownloads(fetcher)).beta.version, "0.1.0");
	const manual = { version: "0.1.0", date: new Date(first.published_at), title: "Manual notes" };
	const entries = mergeChangelogEntries([manual], await loadChangelogReleases(fetcher));
	assert.deepEqual(entries.map((entry) => entry.version), ["0.1.1", "0.1.0"]);
	assert.equal(entries[1].title, manual.title);
	assert.equal(entries[1].url, `${RELEASES_URL}/tag/v0.1.0`);
	assert.equal(entries[0].prerelease, true);
	assert.match(entries[0].html, /^<h3>Imports<\/h3>\s*<p>New <strong>tabs<\/strong>/);

	next.assets.push(checksum);
	next.body = "Updated notes";
	const { beta } = await loadDownloads(fetcher);
	assert.equal(beta.version, "0.1.1");
	assert.equal(beta.notesUrl, entries[0].url);
	assert.match((await loadChangelogReleases(fetcher))[1].html, /Updated notes/);
});

test("release notes escape raw HTML, reject unsafe links and skip malformed entries", async () => {
	const release = publicBeta("0.1.1", 23);
	release.body = "### Fixes\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))\n\nhttps://github.com/";
	const entries = await loadChangelogReleases(async () => Response.json([
		null, { ...release, published_at: "invalid" }, { ...release, published_at: null }, release,
	]));
	assert.equal(entries.length, 1);
	assert.match(entries[0].html, /<h3>Fixes<\/h3>/);
	assert.match(entries[0].html, /href="https:\/\/github.com\/"/);
	assert.doesNotMatch(entries[0].html, /<script|href="javascript:/i);
});

test("a failed refresh is distinct from a successful empty release list", async (t) => {
	t.mock.method(console, "warn", () => {});
	const offline = async () => new Response(null, { status: 503 });
	const empty = async () => Response.json([]);
	assert.equal(await loadChangelogReleases(offline), null);
	assert.equal((await loadDownloads(offline)).unavailable, true);
	assert.deepEqual(await loadChangelogReleases(empty), []);
	assert.equal((await loadDownloads(empty)).unavailable, false);
});
