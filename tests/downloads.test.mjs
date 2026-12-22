import assert from "node:assert/strict";
import test from "node:test";
import { loadDownloads, selectDownloads } from "../src/features/downloads/releases.ts";

const repo = "https://github.com/obliqueco/elaris";
const suffixes = ["macos-arm64.dmg", "linux-x86_64.AppImage", "linux-aarch64.AppImage"];
function release(version, overrides = {}) {
	const names = suffixes.flatMap((suffix) => {
		const name = `Elaris-${version}-${suffix}`;
		return [name, `${name}.sha256`];
	});
	return {
		tag_name: `v${version}`, draft: false, immutable: true,
		prerelease: version.startsWith("0.") || version.includes("-"), published_at: "2026-12-10T08:00:00Z",
		assets: names.map((name) => ({
			name, state: "uploaded", size: name.endsWith(".sha256") ? 116 : 131_072,
			browser_download_url: `${repo}/releases/download/v${version}/${name}`,
		})), ...overrides,
	};
}

test("selects the latest complete stable and beta by numeric version, independently", () => {
	const selected = selectDownloads([
		release("0.2.0-beta.9"), release("1.10.0"), release("1.9.0"), release("0.2.0-beta.10"),
	]);
	assert.equal(selected.stable.version, "1.10.0");
	assert.equal(selected.beta.version, "0.2.0-beta.10");
	assert.equal(selected.stable.notesUrl, `${repo}/releases/tag/v1.10.0`);
	assert.equal(selected.beta.downloads.length, 3);
	for (const download of selected.beta.downloads) {
		assert.ok(download.url.endsWith(`Elaris-0.2.0-beta.10-${download.suffix}`));
		assert.equal(download.checksumUrl, `${download.url}.sha256`);
	}
});

test("bare pre-1.0 releases stay on beta and supersede beta.N", () => {
	for (const candidates of [
		[release("0.1.0-beta.10"), release("0.1.0")],
		[release("0.1.0"), release("0.1.0-beta.10")],
	]) {
		const selected = selectDownloads(candidates);
		assert.equal(selected.stable, null);
		assert.equal(selected.beta.version, "0.1.0");
	}
	const selected = selectDownloads([release("0.1.0"), release("1.0.0")]);
	assert.equal(selected.stable.version, "1.0.0");
	assert.equal(selected.beta.version, "0.1.0");
});

test("rejects private, mutable, non-beta prereleases and inconsistent release metadata", () => {
	for (const candidate of [
		release("0.3.0", { draft: true }),
		release("0.3.0", { immutable: false }),
		release("0.3.0", { immutable: undefined }),
		release("0.3.0", { published_at: null }),
		release("0.3.0", { published_at: "invalid-date" }),
		release("0.3.0", { prerelease: false }),
		release("0.3.0-beta.1", { prerelease: false }),
		release("0.3.0-alpha.1"),
		release("0.3.0-canary.2"),
		release("0.03.0"),
		release("0.3.0", { tag_name: "v0.3.0\n" }),
	]) assert.deepEqual(selectDownloads([candidate]), { stable: null, beta: null });
});

test("never mixes assets, variants, wrong links or half-uploaded installers", () => {
	for (const tamper of [
		(assets) => assets.pop(),
		(assets) => assets.push(assets[0]),
		(assets) => assets[0].state = "new",
		(assets) => assets[0].size = 0,
		(assets) => assets[0].browser_download_url = "https://example.com/not-an-installer",
		(assets) => assets[1].browser_download_url = assets[1].browser_download_url.replace("/v2.0.0/", "/v1.0.0/"),
		(assets) => assets[3].name = assets[3].name.replace("linux-x86_64", "linux-i686"),
	]) {
		const broken = release("2.0.0");
		tamper(broken.assets);
		assert.equal(selectDownloads([broken, release("1.0.0")]).stable.version, "1.0.0");
	}
});

test("fetches only the public release list without a token", async () => {
	const selected = await loadDownloads(async (url, options) => {
		assert.equal(url, "https://api.github.com/repos/obliqueco/elaris/releases?per_page=100");
		assert.deepEqual(options.headers, { Accept: "application/vnd.github+json" });
		assert.equal(options.redirect, "error");
		return Response.json([release("1.1.0")]);
	});
	assert.equal(selected.stable.version, "1.1.0");
	assert.equal(selected.unavailable, false);
});

test("fetch or API errors never produce download links", async (t) => {
	t.mock.method(console, "warn", () => {});
	for (const fetcher of [
		async () => { throw new Error("offline"); },
		async () => new Response("", { status: 429 }),
		async () => Response.json({ message: "not a list" }),
	]) assert.deepEqual(await loadDownloads(fetcher), { stable: null, beta: null, unavailable: true });
});

test("lists Linux packages only when their assets are valid", () => {
	const candidate = release("0.4.0");
	const add = (name, overrides = {}) => candidate.assets.push({
		name, state: "uploaded", size: 1024,
		browser_download_url: `${repo}/releases/download/v0.4.0/${name}`, ...overrides,
	});
	add("Elaris-0.4.0-linux-x86_64.deb");
	add("Elaris-0.4.0-linux-x86_64.deb.sha256");
	add("Elaris-0.4.0-linux-aarch64.rpm");
	add("Elaris-0.4.0-linux-x86_64.rpm", { state: "new" });
	add("Elaris-0.4.0-linux-aarch64.deb", { browser_download_url: "https://example.com/elaris.deb" });

	const { packages } = selectDownloads([candidate]).beta;
	assert.deepEqual(packages.map(({ architecture, format }) => [architecture, format]), [["x86-64", ".deb"], ["ARM64", ".rpm"]]);
	assert.equal(packages[0].checksumUrl, `${packages[0].url}.sha256`);
	assert.equal(packages[1].checksumUrl, undefined);
});
