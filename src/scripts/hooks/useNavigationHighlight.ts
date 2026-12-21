import { animate } from "motion";

export function useNavigationHighlight() {
	const nav = document.querySelector<HTMLElement>(".site-header nav");
	const highlight = document.querySelector<HTMLElement>(".gooey-highlight");
	if (!nav || !highlight) return;

	const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>("a"));
	let previousLink: HTMLAnchorElement | null = null;
	let highlightVisible = false;

	const moveHighlightTo = (link: HTMLAnchorElement) => {
		if (previousLink === link) return;
		previousLink = link;

		const navBounds = nav.getBoundingClientRect();
		const linkBounds = link.getBoundingClientRect();
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const left = linkBounds.left - navBounds.left - 10;
		const top = linkBounds.top - navBounds.top + (linkBounds.height - 40) / 2;
		const width = linkBounds.width + 20;

		if (!highlightVisible) {
			highlightVisible = true;
			highlight.style.left = `${left}px`;
			highlight.style.top = `${top}px`;
			highlight.style.width = `${width}px`;
			animate(highlight, { opacity: [0, 1], scale: [0.92, 1] }, {
				type: "spring",
				duration: reducedMotion ? 0 : 0.38,
				bounce: 0.2,
			});
			return;
		}

		animate(highlight, { left, top, width, opacity: 1, scale: [0.96, 1] }, {
			type: "spring",
			duration: reducedMotion ? 0 : 0.42,
			bounce: 0.1,
		});
	};

	function resetHighlight() {
		animate(highlight, { opacity: 0 }, { duration: 0.18 });
		highlightVisible = false;
		previousLink = null;
	}

	links.forEach((link) => {
		link.addEventListener("pointerenter", () => moveHighlightTo(link));
		link.addEventListener("focus", () => moveHighlightTo(link));
	});

	nav.addEventListener("pointermove", (event) => {
		const nearestLink = links.reduce<HTMLAnchorElement | null>((nearest, link) => {
			if (!nearest) return link;
			const bounds = link.getBoundingClientRect();
			const nearestBounds = nearest.getBoundingClientRect();
			const distance = Math.abs(event.clientX - (bounds.left + bounds.width / 2));
			const nearestDistance = Math.abs(event.clientX - (nearestBounds.left + nearestBounds.width / 2));
			return distance < nearestDistance ? link : nearest;
		}, null);
		if (nearestLink) moveHighlightTo(nearestLink);
	});

	nav.addEventListener("pointerleave", resetHighlight);
	nav.addEventListener("focusout", (event) => {
		if (event.relatedTarget instanceof Node && nav.contains(event.relatedTarget)) return;
		resetHighlight();
	});
}
