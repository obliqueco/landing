export function useFeatureDemos() {
	const split = document.querySelector<HTMLElement>("[data-split-demo]");
	const range = split?.querySelector("input");
	range?.addEventListener("input", () => {
		// The range spans the full width so the divider tracks the pointer; panes keep a minimum size.
		range.value = String(Math.min(75, Math.max(25, range.valueAsNumber)));
		split?.style.setProperty("--split", `${range.value}%`);
	});

	const peek = document.querySelector<HTMLElement>("[data-peek-demo]");
	const trigger = peek?.querySelector("button");
	if (!peek || !trigger) return;

	const setOpen = (open: boolean) => {
		peek.classList.toggle("is-open", open);
		trigger.setAttribute("aria-expanded", String(open));
	};
	let timer = 0;
	const observer = new IntersectionObserver(([entry]) => {
		if (!entry.isIntersecting) return;
		observer.disconnect();
		timer = window.setTimeout(() => setOpen(true), 900);
	}, { threshold: 0.8 });
	observer.observe(peek);

	trigger.addEventListener("click", () => {
		observer.disconnect();
		window.clearTimeout(timer);
		setOpen(!peek.classList.contains("is-open"));
	});
	peek.addEventListener("keydown", (event) => {
		if (event.key === "Escape") setOpen(false);
	});
}
