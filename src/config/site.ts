export const GITHUB_REPO = "obliqueco/elaris";
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;
export const CONTACT_EMAIL = "info@elarisbrowser.com";
export const SITE_URL = "https://www.elarisbrowser.com";
export const SITE_NAME = "Elaris Browser";
export const SITE_DESCRIPTION =
	"Elaris is an independent, open-source web browser built on Ladybird, a web engine written from scratch.";

/** Planned release time. The home page counts down to this. */
export const RELEASE_AT = "2026-12-22T14:00:00Z";

export const SITE_LINKS = {
	home: "/",
	about: "/#about",
	changelog: "/changelog",
	downloads: "/downloads",
	privacy: "/privacy",
	github: GITHUB_URL,
	discord: "https://discord.gg/2ETMabp27s",
	contact: `mailto:${CONTACT_EMAIL}`,
	social: "https://x.com/theo_slat",
} as const;

export const NAV_LINKS = [
	{ label: "About", href: SITE_LINKS.about },
	{ label: "Downloads", href: SITE_LINKS.downloads },
	{ label: "Changelog", href: SITE_LINKS.changelog },
	{ label: "GitHub", href: SITE_LINKS.github },
	{ label: "Discord", href: SITE_LINKS.discord },
];

export const FOOTER_WORDMARK = "elaris";
export const FOOTER_CREDIT = "Built on Ladybird. Independent and open source.";

/** Footer "tabs". `path` is what the footer address bar types out on hover. */
export const FOOTER_TABS = [
	{ label: "About", href: SITE_LINKS.about, path: SITE_LINKS.about },
	{ label: "Downloads", href: SITE_LINKS.downloads, path: "/downloads" },
	{ label: "Changelog", href: SITE_LINKS.changelog, path: "/changelog" },
	{ label: "GitHub", href: SITE_LINKS.github, path: `github.com/${GITHUB_REPO}`, external: true },
	{ label: "Discord", href: SITE_LINKS.discord, path: SITE_LINKS.discord.replace("https://", ""), external: true },
	{ label: "X", href: SITE_LINKS.social, path: "x.com/theo_slat", external: true },
	{ label: "Privacy", href: SITE_LINKS.privacy, path: "/privacy" },
];
