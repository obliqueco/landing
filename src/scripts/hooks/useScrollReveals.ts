export function useScrollReveals() {
	const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
	if (!elements.length || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

	const root = document.documentElement;
	const introIsActive = () => root.classList.contains("intro-running") || root.classList.contains("intro-nav");
	let observer: IntersectionObserver | undefined;

	const observeReveals = () => {
		if (observer || introIsActive()) return;

		observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add("is-visible");
				observer?.unobserve(entry.target);
			});
		}, { rootMargin: "0px 0px -12% 0px" });

		root.classList.add("js");
		elements.forEach((element) => observer?.observe(element));
	};

	if (!introIsActive()) {
		observeReveals();
		return;
	}

	const introObserver = new MutationObserver(() => {
		if (introIsActive()) return;
		introObserver.disconnect();
		observeReveals();
	});
	introObserver.observe(root, { attributeFilter: ["class"], attributes: true });
}
