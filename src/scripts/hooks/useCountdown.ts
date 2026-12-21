const ROLL = { duration: 520, easing: "cubic-bezier(0.23, 1, 0.32, 1)" };

function readTarget(hero: HTMLElement) {
	// In development, /?countdown=10 previews the final ten seconds.
	const preview = import.meta.env.DEV && new URLSearchParams(location.search).get("countdown");
	return preview ? Date.now() + Number(preview) * 1000 : Date.parse(hero.dataset.releaseAt ?? "");
}

function rollDigit(cell: HTMLElement, value: string, animated: boolean) {
	const current = cell.lastElementChild;
	if (current?.textContent === value) return;

	const next = document.createElement("span");
	next.textContent = value;
	cell.replaceChildren(...(current && animated ? [current, next] : [next]));
	if (!current || !animated) return;

	next.animate([
		{ transform: "translateY(100%)", opacity: 0 },
		{ transform: "none", opacity: 1 },
	], ROLL);
	current.animate([
		{ transform: "none", opacity: 1 },
		{ transform: "translateY(-100%)", opacity: 0 },
	], { ...ROLL, fill: "forwards" }).onfinish = () => current.remove();
}

export function useCountdown() {
	const hero = document.querySelector<HTMLElement>("[data-release-at]");
	if (!hero) return;
	const target = readTarget(hero);
	if (!Number.isFinite(target)) return;

	const cells = Array.from(hero.querySelectorAll<HTMLElement>("[data-digit]"));
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let started = false;

	const tick = () => {
		const remaining = target - Date.now();
		if (remaining <= 0) {
			hero.querySelectorAll<HTMLElement>("[data-before]").forEach((element) => { element.hidden = true; });
			hero.querySelectorAll<HTMLElement>("[data-after]").forEach((element) => { element.hidden = false; });
			return;
		}

		const seconds = Math.ceil(remaining / 1000);
		const digits = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
			.map((value) => String(Math.min(value, 99)).padStart(2, "0"))
			.join("");
		cells.forEach((cell, index) => rollDigit(cell, digits[index], started && !reducedMotion.matches));
		started = true;
		window.setTimeout(tick, remaining % 1000 || 1000);
	};

	tick();
	hero.classList.add("is-ready");
}
