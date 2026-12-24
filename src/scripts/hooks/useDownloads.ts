type UserAgentData = { getHighEntropyValues(hints: string[]): Promise<{ architecture?: string }> };

/** Matches the setup guide to the visitor's system, then to whichever file they download. */
export function useDownloads() {
	const status = document.querySelector<HTMLElement>("[data-download-status]");
	if (!status) return;

	const showGuide = (name: string) => {
		const input = document.querySelector<HTMLInputElement>(`input[name="install-guide"][value="${name}"]`);
		if (input) input.checked = true;
	};
	const root = document.documentElement;
	const showSystem = () => {
		for (const input of document.querySelectorAll<HTMLInputElement>("input[data-system]")) {
			if (input.dataset.system === root.dataset.platform) input.checked = true;
		}
	};
	showSystem();
	if (root.dataset.platform?.startsWith("Linux")) {
		showGuide("AppImage");
		// Chromium reports x86-64 in the user agent on every Linux machine, so ask for the real architecture.
		const { userAgentData } = navigator as Navigator & { userAgentData?: UserAgentData };
		userAgentData?.getHighEntropyValues(["architecture"]).then(({ architecture }) => {
			if (architecture !== "arm") return;
			root.dataset.platform = "Linux-ARM64";
			showSystem();
		}).catch(() => {});
	}

	for (const link of document.querySelectorAll<HTMLElement>("[data-download]")) {
		link.addEventListener("click", () => {
			showGuide(link.dataset.download ?? "");
			if (!link.closest(".primary")) return;
			const steps = Object.assign(document.createElement("a"), { href: "#install", textContent: "See what to do next" });
			status.replaceChildren("Your download is starting. ", steps);
		});
	}
}
