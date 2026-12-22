export function useCopyButtons() {
	for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
		let timer = 0;
		button.addEventListener("click", async () => {
			try {
				await navigator.clipboard.writeText(button.dataset.copy ?? "");
			} catch {
				return;
			}
			window.clearTimeout(timer);
			button.classList.add("is-copied");
			button.setAttribute("aria-label", "Copied");
			timer = window.setTimeout(() => {
				button.classList.remove("is-copied");
				button.setAttribute("aria-label", "Copy command");
			}, 1800);
		});
	}
}
