import { GITHUB_REPO, RELEASES_URL } from "../../config/site.ts";

const PLATFORMS = [
	{ suffix: "macos-arm64.dmg", name: "macOS", architecture: "Apple Silicon", format: "DMG" },
	{ suffix: "linux-x86_64.AppImage", name: "Linux", architecture: "x86-64", format: "AppImage" },
	{ suffix: "linux-aarch64.AppImage", name: "Linux", architecture: "ARM64", format: "AppImage" },
] as const;

const RELEASE_TAG = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.([1-9]\d*))?$/;

type Channel = "stable" | "beta";
type Download = (typeof PLATFORMS)[number] & {
	url: string;
	checksumUrl: string;
	bytes: number;
};

const LINUX_PACKAGES = [".deb", ".rpm", ".tar.gz"] as const;

/** Optional extra formats; unlike the main installers, a release is still complete without them. */
interface LinuxPackage {
	name: "Linux";
	architecture: string;
	format: (typeof LINUX_PACKAGES)[number];
	url: string;
	checksumUrl?: string;
	bytes: number;
}

export interface PublicRelease {
	version: string;
	channel: Channel;
	publishedAt: string;
	notesUrl: string;
	downloads: Download[];
	packages: LinuxPackage[];
}

type ReleaseRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ReleaseRecord {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function findAsset(assets: ReleaseRecord[], tag: string, name: string) {
	const matching = assets.filter((asset) => asset.name === name);
	const [asset] = matching;
	const url = `${RELEASES_URL}/download/${tag}/${name}`;
	if (
		matching.length !== 1 || !asset ||
		asset.state !== "uploaded" || asset.browser_download_url !== url ||
		typeof asset.size !== "number" || !Number.isSafeInteger(asset.size) || asset.size <= 0
	) return null;

	return { url, bytes: asset.size };
}

export function isLabeledBeta(input: ReleaseRecord) {
	if (typeof input.tag_name !== "string" || !/^v0\.\d+\.\d+$/.test(input.tag_name)) return false;
	const firstLine = typeof input.body === "string" ? input.body.trimStart().split(/\r?\n/, 1)[0] : "";
	const title = typeof input.name === "string" ? input.name : "";
	return /\bbeta\b/i.test(`${title} ${firstLine}`);
}

function readRelease(input: unknown): PublicRelease | null {
	if (!isRecord(input) || input.draft !== false || input.immutable !== true) return null;

	const { tag_name: tag, published_at: publishedAt, assets: rawAssets } = input;
	if (typeof tag !== "string" || typeof publishedAt !== "string" || !Number.isFinite(Date.parse(publishedAt))) {
		return null;
	}

	const match = RELEASE_TAG.exec(tag);
	// JavaScript's $ can also match before a trailing newline.
	if (!match || match[0] !== tag || !Array.isArray(rawAssets)) return null;
	const beta = match[1] === "0" || match[4] !== undefined;
	if (input.prerelease !== beta && !(input.prerelease === false && isLabeledBeta(input))) return null;

	const assets = rawAssets.filter(isRecord);
	const version = tag.slice(1);
	const downloads: Download[] = [];

	for (const platform of PLATFORMS) {
		const name = `Elaris-${version}-${platform.suffix}`;
		const installer = findAsset(assets, tag, name);
		const checksum = findAsset(assets, tag, `${name}.sha256`);
		// Publish a coherent version, not a mix of platforms from different releases.
		if (!installer || !checksum) return null;
		downloads.push({ ...platform, ...installer, checksumUrl: checksum.url });
	}

	const packages = [["x86_64", "x86-64"], ["aarch64", "ARM64"]].flatMap(([suffix, architecture]) =>
		LINUX_PACKAGES.flatMap((format): LinuxPackage[] => {
			const name = `Elaris-${version}-linux-${suffix}${format}`;
			const file = findAsset(assets, tag, name);
			if (!file) return [];
			return [{ name: "Linux", architecture, format, ...file, checksumUrl: findAsset(assets, tag, `${name}.sha256`)?.url }];
		})
	);
	return {
		version, channel: beta ? "beta" : "stable", publishedAt,
		notesUrl: `${RELEASES_URL}/tag/${tag}`, downloads, packages,
	};
}

function compareVersions(a: string, b: string): number {
	const parts = (version: string) => version.split(/\.|-beta\./).map(BigInt);
	const left = parts(a);
	const right = parts(b);
	for (let i = 0; i < 3; i++) {
		if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
	}
	// An unqualified version sorts after any beta.N of the same version.
	const aBeta = left[3];
	const bBeta = right[3];
	if (aBeta === bBeta) return 0;
	if (aBeta === undefined) return 1;
	if (bBeta === undefined) return -1;
	return aBeta > bBeta ? 1 : -1;
}

export function selectDownloads(releases: unknown): Record<Channel, PublicRelease | null> {
	const selected: Record<Channel, PublicRelease | null> = { stable: null, beta: null };
	if (!Array.isArray(releases)) return selected;

	for (const candidate of releases) {
		const release = readRelease(candidate);
		if (!release) continue;
		const current = selected[release.channel];
		if (!current || compareVersions(release.version, current.version) > 0) {
			selected[release.channel] = release;
		}
	}
	return selected;
}

export async function loadDownloads(fetcher: typeof fetch = fetch) {
	try {
		// Deliberately unauthenticated: this page can only see the public catalogue.
		const response = await fetcher(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, {
			headers: { Accept: "application/vnd.github+json" },
			redirect: "error",
			signal: AbortSignal.timeout(8_000),
		});
		if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
		const releases: unknown = await response.json();
		if (!Array.isArray(releases)) throw new Error("GitHub returned an invalid release list");
		return { ...selectDownloads(releases), unavailable: false };
	} catch (error) {
		console.warn("Could not load public Elaris downloads:", error);
		return { stable: null, beta: null, unavailable: true };
	}
}
