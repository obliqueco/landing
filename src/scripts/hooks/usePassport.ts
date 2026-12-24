/** Recolours the Passport preview and tilts it towards the pointer, with the light following. */
export function usePassport() {
	const passport = document.querySelector<HTMLElement>("[data-passport]");
	const card = passport?.querySelector<HTMLElement>(".card");
	if (!passport || !card) return;

	const recolour = () => {
		const swatch = passport.querySelector<HTMLElement>("[name='passport-palette']:checked")?.closest("label");
		if (!swatch) return;
		for (const name of ["--a", "--b", "--c", "--ink-colour"]) passport.style.setProperty(name, swatch.style.getPropertyValue(name));
	};
	passport.addEventListener("change", recolour);
	recolour();

	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	// The stage stays still while the card turns, so the tilt never feeds back into itself.
	const stage = card.parentElement!;
	stage.addEventListener("pointermove", (event) => {
		if (event.pointerType === "touch") return;
		const box = stage.getBoundingClientRect();
		const x = (event.clientX - box.left) / box.width - 0.5;
		const y = (event.clientY - box.top) / box.height - 0.5;
		card.style.setProperty("--tilt-x", `${(-y * 12).toFixed(2)}deg`);
		card.style.setProperty("--tilt-y", `${(x * 16).toFixed(2)}deg`);
		card.style.setProperty("--light", `${(50 - x * 60).toFixed(1)}%`);
		card.classList.add("is-lit");
	});
	stage.addEventListener("pointerleave", () => {
		card.style.removeProperty("--tilt-x");
		card.style.removeProperty("--tilt-y");
		card.classList.remove("is-lit");
	});
}
