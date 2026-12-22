/** Marks the link for the section being read in an on-page index. */
export function useSectionIndex() {
	const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-section-index] a")];
	const sections = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
	if (!links.length) return;

	let queued = false;
	const update = () => {
		queued = false;
		let current = sections.findLastIndex((section) => section && section.getBoundingClientRect().top < window.innerHeight * 0.2);
		if (current < 0) current = 0;
		links.forEach((link, index) => {
			if (index === current) link.setAttribute("aria-current", "true");
			else link.removeAttribute("aria-current");
		});
	};
	window.addEventListener("scroll", () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(update);
	}, { passive: true });
	update();
}
