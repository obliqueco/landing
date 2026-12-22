/** Puts the visitor's platform first on the downloads page. Nothing is hidden, so a wrong guess costs nothing. */
export function usePlatformMatch() {
	const agent = navigator.userAgent;
	if (/Android|iPhone|iPad/.test(agent) || navigator.maxTouchPoints > 1 && /Mac/.test(agent)) return;
	const platform = /Mac/.test(agent) ? "macOS" : /Linux/.test(agent) ? "Linux" : undefined;
	if (!platform) return;

	document.querySelectorAll<HTMLElement>(`[data-platform="${platform}"]`).forEach((card) => card.classList.add("is-match"));
	const guide = document.querySelector<HTMLInputElement>(`input[name="install-guide"][value="${platform}"]`);
	if (guide) guide.checked = true;
}
