import { cubicBezier } from "../utils/cubicBezier";

const INTRO = {
	enterScale: 0.92,
	enterMs: 450,
	holdMs: 250,
	flightMs: 1200,
	easing: "cubic-bezier(0.23, 1, 0.32, 1)",
	flightEasing: [0.55, 0, 0.15, 1] as const,
	arc: 0.32,
	samples: 48,
};

const root = document.documentElement;

function transformAt(x: number, y: number, scale: number) {
	return `translate(${x}px, ${y}px) scale(${scale})`;
}

async function playIntro(icon: HTMLImageElement) {
	// A failed image decode should not leave the page stuck in its intro state.
	await icon.decode().catch(() => {});
	if (!root.classList.contains("intro-running")) return;

	const probe = Object.assign(document.createElement("div"), {
		style: "position:fixed;visibility:hidden;width:var(--intro-planet-size)",
	});
	document.body.append(probe);
	const startSize = probe.getBoundingClientRect().width;
	probe.remove();

	const iconBounds = icon.getBoundingClientRect();
	const dx = window.innerWidth / 2 - (iconBounds.left + iconBounds.width / 2);
	const dy = window.innerHeight / 2 - (iconBounds.top + iconBounds.height / 2);
	const startScale = startSize / iconBounds.width;
	const enter = icon.animate([
		{ transform: transformAt(dx, dy, startScale * INTRO.enterScale), opacity: 0 },
		{ transform: transformAt(dx, dy, startScale), opacity: 1 },
	], { duration: INTRO.enterMs, easing: INTRO.easing, fill: "forwards" });

	await enter.finished;
	await new Promise((resolve) => window.setTimeout(resolve, INTRO.holdMs));
	if (!root.classList.contains("intro-running")) return;

	const control = { x: dx / 2 + dy * INTRO.arc, y: dy / 2 - dx * INTRO.arc };
	const ease = cubicBezier(...INTRO.flightEasing);
	const path = Array.from({ length: INTRO.samples + 1 }, (_, index) => {
		const t = index / INTRO.samples;
		const progress = ease(t);
		const remaining = 1 - progress;
		return {
			transform: transformAt(
				remaining ** 2 * dx + 2 * remaining * progress * control.x,
				remaining ** 2 * dy + 2 * remaining * progress * control.y,
				startScale + (1 - startScale) * progress,
			),
			opacity: 1,
			offset: t,
		};
	});
	const flight = icon.animate(path, { duration: INTRO.flightMs, easing: "linear", fill: "both" });
	await flight.finished;

	root.classList.replace("intro-running", "intro-nav");
	flight.cancel();
	enter.cancel();

	const header = document.querySelector(".site-header");
	if (!header) {
		root.classList.replace("intro-nav", "intro-complete");
		return;
	}
	const navbarAnimations = header.getAnimations({ subtree: true });
	await Promise.allSettled(navbarAnimations.map((animation) => animation.finished));
	root.classList.replace("intro-nav", "intro-complete");
}

/** Start the home-page intro only when its inline bootstrap enabled it. */
export function useIntroSequence() {
	if (!root.classList.contains("intro-running")) return;

	const icon = document.querySelector<HTMLImageElement>(".brand-mark img");
	if (!icon) {
		root.classList.remove("intro-running");
		return;
	}

	const controller = new AbortController();
	const skip = () => {
		controller.abort();
		root.classList.remove("intro-running", "intro-nav");
		icon.getAnimations().forEach((animation) => animation.cancel());
	};
	for (const event of ["wheel", "touchmove", "keydown", "pointerdown", "pagehide"]) {
		window.addEventListener(event, skip, { passive: true, signal: controller.signal });
	}
	const timeout = window.setTimeout(skip, 3800);
	void playIntro(icon).catch(skip).finally(() => {
		window.clearTimeout(timeout);
		controller.abort();
	});
}
