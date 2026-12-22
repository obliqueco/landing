export function useNavigationHighlight() {
	const nav = document.querySelector<HTMLElement>(".site-header nav");
	const highlight = nav?.querySelector<HTMLElement>(".gooey-highlight");
	if (!nav || !highlight) return;

	let active: HTMLAnchorElement | null = null;
	const position = () => {
		if (!active) return;
		highlight.style.transform = `translateX(${active.offsetLeft - 10}px)`;
		highlight.style.width = `${active.offsetWidth + 20}px`;
	};
	const show = (link: HTMLAnchorElement | null) => {
		highlight.classList.toggle("is-moving", !!active && !!link);
		active = link;
		position();
		highlight.classList.toggle("is-active", !!link);
	};

	const resize = new ResizeObserver(position);
	for (const link of nav.querySelectorAll("a")) {
		resize.observe(link);
		link.addEventListener("pointerenter", () => show(link));
		link.addEventListener("focus", () => show(link));
	}
	nav.addEventListener("pointerleave", () => show(nav.querySelector("a:focus-visible")));
	nav.addEventListener("focusout", () => show(nav.querySelector("a:hover")));
}
