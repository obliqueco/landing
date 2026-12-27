import assert from "node:assert/strict";
import test from "node:test";
import { loadChangelogReleases } from "../src/features/changelog/entries.ts";

async function render(body) {
	const release = { body, tag_name: "v0.3.0", published_at: "2026-12-27", draft: false, prerelease: false };
	const [entry] = await loadChangelogReleases(async () => Response.json([release]));
	return entry.html;
}

test("release alerts retain Markdown and numbered steps", async () => {
	for (const kind of ["Note", "Tip", "Important", "Warning", "Caution", "Info", "Error"]) {
		const html = await render(`> [!${kind.toUpperCase()}]\r\n> **Update**\r\n>\r\n> 1. Close \`Elaris\``);
		assert.ok(html.includes(`markdown-alert-${kind.toLowerCase()}`));
		assert.ok(html.includes(`<p class="markdown-alert-title">${kind}</p>`));
		assert.match(html, /<strong>Update<\/strong>.*<ol>.*<code>Elaris<\/code>.*<\/blockquote>/s);
		assert.doesNotMatch(html, /\[!/);
	}
});

test("only recognized standalone markers at the start of a quote become alerts", async () => {
	const html = await render("> [!NOTE]\n>\n> Text\n\n> [!OTHER]\n\n> [!TIP] literal\n\n```\n> [!ERROR]\n```");
	assert.equal(html.match(/markdown-alert-title/g)?.length, 1);
	assert.match(html, /\[!OTHER\].*\[!TIP\] literal.*\[!ERROR\]/s);
});
