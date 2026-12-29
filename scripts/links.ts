import { statSync } from "node:fs";

export function checkLinks(hrefs: string[], ids: string[], site: string) {
	const external = new Set<string>();
	for (const href of hrefs) {
		const url = new URL(href, site);
		if (url.protocol === "mailto:" || url.protocol === "tel:") continue;
		if (!href.trim() || url.protocol !== "https:" || url.username || url.password)
			throw new Error(`Invalid public link: ${href}`);
		if (url.origin !== new URL(site).origin) {
			url.hash = "";
			external.add(url.href);
		} else if (url.pathname === "/" || url.pathname === "/index.html") {
			if (url.hash && !ids.includes(decodeURIComponent(url.hash.slice(1))))
				throw new Error(`Missing target: ${href}`);
		} else if (!statSync(`dist${url.pathname}${url.pathname.endsWith("/") ? "index.html" : ""}`, { throwIfNoEntry: false })?.isFile()) {
			throw new Error(`Missing file: ${href}`);
		}
	}
	return external;
}

export async function probeLinks(urls: Set<string>, request = fetch) {
	const failures: string[] = [];
	for (const url of urls) {
		try {
			const response = await request(url, { signal: AbortSignal.timeout(10000) });
			await response.body?.cancel();
			if (response.ok) continue;
			const message = `${url} returned ${response.status}`;
			if ([403, 429, 999].includes(response.status)) console.warn("Review manually:", message);
			else failures.push(message);
		} catch (error) {
			failures.push(`${url}: ${error}`);
		}
	}
	if (failures.length) throw new Error(failures.join("\n"));
}
