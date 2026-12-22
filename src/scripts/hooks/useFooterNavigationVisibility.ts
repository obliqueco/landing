export function useFooterNavigationVisibility() {
	const header = document.querySelector<HTMLElement>(".site-header");
	const footer = document.querySelector(".site-footer");
	if (!header || !footer) return;

	let footerVisible = false;
	const updateVisibility = () => header.classList.toggle("is-hidden", footerVisible && window.scrollY > 0);

	new IntersectionObserver((entries) => {
		footerVisible = entries[entries.length - 1].isIntersecting;
		updateVisibility();
	}).observe(footer);

	window.addEventListener("scroll", updateVisibility, { passive: true });
}
