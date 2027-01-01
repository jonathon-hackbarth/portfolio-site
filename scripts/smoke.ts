import { printWork, formatDateRange } from "./print";
import { launch } from "./browser";
import { checkLinks, probeLinks } from "./links";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import axe from "axe-core";
import data from "../public/resume.json";
import { work } from "../content/career.json";
for (const file of ["index.html", "resume.pdf", "resume.json", "sitemap-index.xml"])
	assert(readFileSync(`dist/${file}`).length, file);
// Pages falls back to SPA routing without a top-level 404 page.
assert(readFileSync("dist/404.html", "utf8").includes('href="/"'));
for (const file of ["_worker.js", "_routes.json"])
	assert(!existsSync(`dist/${file}`), `Unexpected Pages runtime file: ${file}`);
const headers = readFileSync("dist/_headers", "utf8");
assert.match(headers, /^\/\*\s*$/m);
assert.match(headers, /Content-Security-Policy: .*frame-ancestors 'none'/i);
assert.match(headers, /^\s*X-Content-Type-Options: nosniff\s*$/im);
const cors = headers.match(/^\s*Access-Control-Allow-Origin: (.+)$/im);
assert.equal(cors?.[1].trim(), new URL(data.basics.url).origin);
assert.deepEqual(JSON.parse(readFileSync('dist/resume.json', 'utf8')), data);
assert.equal(data.meta.canonical, new URL('/resume.json', data.basics.url).href);
assert(readFileSync("dist/me-image.webp").equals(readFileSync("src/assets/me-image.webp")));
const browser = await launch();
mkdirSync(".cache", { recursive: true });
try {
	for (const width of [390, 1440]) {
		const page = await browser.newPage();
		await page.setViewport({ width, height: width === 390 ? 844 : 900 });
		await page.setRequestInterception(true);
		page.on("request", (req) => {
			const url = new URL(req.url());
			const path =
				"dist" + (url.pathname === "/" ? "/index.html" : url.pathname);
			if (url.origin !== "https://portfolio.test" || !existsSync(path))
				return void req.abort();
			void req.respond({
				body: readFileSync(path),
				contentType: path.endsWith(".css")
					? "text/css"
					: path.endsWith(".js")
						? "text/javascript"
						: path.endsWith(".html")
							? "text/html"
							: "image/webp",
			});
		});
		await page.goto("https://portfolio.test/");
		const portrait = ".nav-profile img#profile-img";
		assert(await page.$eval(portrait, async img => {
			if (!(img instanceof HTMLImageElement)) return false;
			await img.decode();
			return img.getAttribute("src") === "/me-image.webp" && img.offsetWidth > 0;
		}));
		await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
		await page.hover(portrait);
		await page.waitForFunction(() => {
			const image = document.querySelector<HTMLElement>("#profile-img");
			return image && image.getBoundingClientRect().width > image.offsetWidth * 1.04;
		}, { timeout: 3000 });
		await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
		await page.waitForFunction(() => {
			const image = document.querySelector("#profile-img");
			return image?.matches(":hover") && getComputedStyle(image).transform === "none";
		}, { timeout: 3000 });
		await page.mouse.move(0, 0);
		await page.emulateMediaFeatures([]);
		const canonical = new URL("/", data.basics.url).href;
		assert.equal(await page.$eval('link[rel="canonical"]', e => e.href), canonical);
		for (const [selector, expected] of [
			['meta[property="og:url"]', canonical],
			['meta[property="og:image"]', data.basics.image],
			['meta[name="twitter:image"]', data.basics.image],
		] as const) {
			assert.equal(await page.$eval(selector, e => e.content), expected);
		}
		assert(existsSync("dist" + new URL(data.basics.image).pathname));
		// The primary action and its supporting evidence fit the first phone screen.
		if (width === 390) {
			for (const selector of ["#name", ".role", ".specialty", ".pdf", "#impact > .example"]) {
				const box = await page.$eval(selector, el => el.getBoundingClientRect().toJSON());
				assert(box.width && box.height && box.top >= 0 && box.bottom <= 844, selector);
			}
		}
		await page.keyboard.press("Tab");
		assert(await page.$('a[href="#main-content"]:focus'));
		await page.keyboard.press("Enter");
		await page.waitForSelector("#main-content:focus", { timeout: 3000 });
		await page.keyboard.press("Tab");
		assert(await page.$(".pdf:focus"));
		await page.keyboard.press("Tab");
		assert(await page.$("#formats > summary:focus"));
		await page.keyboard.press("Space");
		await page.keyboard.press("Tab");
		assert(await page.$('#formats a[href="/resume.docx"]:focus'));
		await page.focus("#impact > .example");
		await page.keyboard.press("Enter");
		await page.waitForSelector("#history[open] #achievement-office-addin:focus", { timeout: 3000 });
		await page.goto("https://portfolio.test/");
		await page.reload();
		for (const dark of [true, false]) {
			await page.emulateMediaFeatures([
				{ name: "prefers-color-scheme", value: dark ? "light" : "dark" },
			]);
			await page.focus("#theme-toggle");
			await page.keyboard.press("Space");
			await page.reload();
			assert.equal(await page.evaluate(() =>
				document.documentElement.classList.contains("theme-dark")), dark);
			assert.equal(await page.$eval("#theme-toggle", e =>
				e.getAttribute("aria-pressed")), String(dark));
			await page.evaluate(() =>
				Promise.all(
					document
						.getAnimations()
						.filter((a) => a.effect?.getTiming().iterations !== Infinity)
						.map((a) => a.finished),
				),
			);
			await page.addScriptTag({ content: axe.source });
			for (const expanded of [false, true]) {
				await page.$$eval("details", (panels, open) => {
					for (const panel of panels) panel.open = open;
				}, expanded);
				const failures = await page.evaluate(async () =>
					(
						await (window as unknown as Window & { axe: typeof axe }).axe.run()
					).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
				);
				assert.deepEqual(failures, [], `axe at ${width}px, dark=${dark}, expanded=${expanded}: ${JSON.stringify(failures)}`);
				assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
			}
			await page.$$eval("details", panels => {
				for (const panel of panels) panel.open = false;
			});
		}
		await page.screenshot({ path: `.cache/home-${width}.png` });
		assert.equal(
			await page.$eval("h1", (e) => e.textContent),
			data.basics.name,
		);
		assert(
			await page.evaluate(
				() => document.documentElement.scrollWidth <= innerWidth,
			),
		);
		const { hrefs, ids } = await page.evaluate(() => ({
			hrefs: Array.from(document.links, a => a.getAttribute("href") ?? ""),
			ids: Array.from(document.querySelectorAll("[id]"), e => e.id),
		}));
		const routes = new Map<string, string[]>();
		if (width === 1440) {
			for (const file of readdirSync("dist/case-studies", { recursive: true, encoding: "utf8" })) {
				if (!file.endsWith("/index.html")) continue;
				const path = "/case-studies/" + file;
				const route = path.slice(0, -"index.html".length);
				const study = await page.evaluate((html, address) => {
					const doc = new DOMParser().parseFromString(html, "text/html");
					const base = new URL(doc.querySelector("base")?.getAttribute("href") ?? "", address);
					return {
						ids: Array.from(doc.querySelectorAll("[id]"), el => el.id),
						links: Array.from(doc.links, el => {
							const href = el.getAttribute("href") ?? "";
							return href.trim() ? new URL(href, base).href : "";
						}),
					};
				}, readFileSync("dist" + path, "utf8"), new URL(route, data.basics.url).href);
				routes.set(path, study.ids);
				routes.set(route, study.ids);
				hrefs.push(...study.links);
			}
		}
		const external = checkLinks(hrefs, ids, data.basics.url, routes);
		if (width === 1440 && process.env.CHECK_EXTERNAL_LINKS === "1")
			await probeLinks(external);
		assert(
			await page.evaluate(
				() =>
					document.querySelector("#job-2-highlight-0")?.parentElement?.id ===
					"achievement-labor-savings",
			),
		);
		assert.deepEqual(
			await page.$$eval("#impact > h2", headings =>
				headings.map(heading => heading.textContent)),
			["How I put technology to work"],
		);
		const order = await page.$$eval("#hero nav a, #code-samples a", links =>
			links.map(link => link.getAttribute("href")));
		assert.deepEqual(order.slice(0, 4), ["/resume.pdf", "/resume.docx", "/resume.md", "/resume.json"]);
		assert.equal(order[4], "mailto:" + data.basics.email);
		assert.deepEqual(order.slice(5, 5 + data.basics.profiles.length), data.basics.profiles.map(p => p.url));
		assert.deepEqual(order.slice(5 + data.basics.profiles.length), ["/case-studies/career-operations-agent/"]);
		assert.equal((await page.$$("#hero a[download]")).length, 4);
		assert.equal((await page.$$("details[open]")).length, 0);
		assert.deepEqual(await page.$$eval("details", panels => panels.map(el => el.id)), ["formats", "history"]);
		const rows = await page.$$("#impact > .example");
		assert.deepEqual(await page.$$eval("#impact > .example", links => links.map(a => a.getAttribute("href"))),
			["office-addin", "ao-copilot-pilot", "ai-terraform"].map(id => "#achievement-" + id));
		assert.deepEqual(await page.$$eval("#impact > .example", links => links.map(link =>
			document.querySelector(link.getAttribute("href") ?? "")?.closest(".experience-card")?.querySelector(".company-badge")?.textContent)),
			["Alpha Omega", "Alpha Omega", "Alpha Omega"]);
		const person = await page.$eval('script[type="application/ld+json"]', el => JSON.parse(el.textContent || "{}"));
		assert.equal(person.jobTitle, work[0].position);
		assert.equal(person.worksFor.name, work[0].name);
		assert.equal(await page.$eval(".current", el => el.textContent), work[0].position + " · " + work[0].name);
		for (const c of data.certificates)
			assert(await page.$('#history a[href="' + c.url + '"]'));
		assert.equal((await page.$$("#history .metric-highlight > span[id]")).length, 30);
		for (const row of rows) {
			await row.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
			await row.click();
			const href = await row.evaluate(el => el.getAttribute("href"));
			await page.waitForSelector(`#history[open] ${href}.metric-highlight.active`, { timeout: 3000 });
			await page.waitForFunction(() => {
				const rect = document.querySelector(".metric-highlight.active")?.getBoundingClientRect();
				return rect && rect.top >= 0 && rect.bottom <= innerHeight;
			}, { timeout: 3000 });
		}
		await page.goto("https://portfolio.test/#job-2-highlight-0");
		await page.reload();
		await page.waitForSelector("#history[open] #achievement-labor-savings.active");
		const resume = await page.$("#resume");
		assert(resume);
		const box = await resume.boundingBox();
		assert(box);
		await page.screenshot({
			path: `.cache/resume-${width}.png`,
			clip: { x: 0, y: box.y, width, height: 900 },
		});

		// The initial document must be useful even if client scripts never run.
		await page.setJavaScriptEnabled(false);
		await page.goto("https://portfolio.test/");
		await page.reload();
		for (const id of ["formats", "history"]) {
			await page.focus(`#${id} > summary`);
			await page.keyboard.press("Enter");
			assert(await page.$(`#${id}[open]`));
		}
		for (const selector of ["#formats a", "#personal-project a", "#history .experience-card"]) {
			assert(await page.$$eval(selector, elements =>
				elements.length > 0 && elements.every(el => el.getClientRects().length > 0)));
		}
		assert.deepEqual(await page.$$eval("#history .metric-highlight", items =>
			items.map(el => [el.id, el.firstElementChild?.id, el.textContent?.trim()])),
			work.flatMap(job => job.highlights.map(h => ["achievement-" + h.id, ("legacy" in h ? h.legacy : undefined) ?? "", h.text])));
		assert.equal((await page.$$("#history .experience-card")).length, work.length);
		// Open a fresh bookmark. Reload can restore scroll position instead of
		// navigating to the fragment, and the preceding test already opened it.
		await page.goto("about:blank");
		await page.goto("https://portfolio.test/#code-samples");
		await page.waitForSelector("#code-samples #personal-project", { visible: true, timeout: 3000 });
		await page.setJavaScriptEnabled(true);
		await page.goto("about:blank");
		await page.goto("https://portfolio.test/#more-work");
		await page.waitForSelector("#history[open] #more-work", { visible: true, timeout: 3000 });
		await page.close();
	}
} finally {
	await browser.close();
}
const pdf = "dist/resume.pdf";
const normalize = (s: string) => s.replace(/\s/g, "");
const extractPages = (args: string[]) =>
	execFileSync("pdftotext", [...args, pdf, "-"], { encoding: "utf8" }).split("\f");
const content = normalize(extractPages([]).join(""));
const sequence = (s: string) => normalize(s).replace(/[·•]/g, "");
for (const args of [[], ["-raw"], ["-layout"]]) {
	const pages = extractPages(args);
	assert.match(pages[1].trim(), /^Experience \(continued\)/i);
	for (const [index, job] of printWork.entries()) {
		const expected = [job.position, job.name, formatDateRange(job.startDate, job.endDate), ...job.highlights];
		assert(sequence(pages[index < 2 ? 0 : 1]).includes(sequence(expected.join(""))),
			args.join(" ") + " " + job.position);
	}
}
assert.match(execFileSync("pdfinfo", [pdf], { encoding: "utf8" }), /^Tagged:\s+yes$/m);
assert.match(
	execFileSync("pdfinfo", [pdf], { encoding: "utf8" }),
	/^Pages:\s+2$/m,
);
const markdown = readFileSync("dist/resume.md", "utf8");
const extract = (entry: string) =>
	execFileSync("unzip", ["-p", "dist/resume.docx", entry], { encoding: "utf8" })
		.replaceAll("&amp;", "&")
		.replaceAll("&apos;", "'")
		.replaceAll("&quot;", '"');
const word = extract("word/document.xml");
const wordRows = word.split("</w:p>").map(p => p.replace(/<[^>]+>/g, ""));
for (const job of printWork) {
	const start = wordRows.indexOf(job.position);
	assert(start >= 0);
	assert.deepEqual(wordRows.slice(start + 1, start + 2 + job.highlights.length),
		[job.name + " · " + formatDateRange(job.startDate, job.endDate), ...job.highlights]);
}
assert.equal(word.match(/<w:numPr>/g)?.length, printWork.flatMap(job => job.highlights).length);
assert(word.includes('<w:pageBreakBefore/>') || word.includes('<w:pageBreakBefore w:val="true"/>'));
const relationships = extract("word/_rels/document.xml.rels");
for (const job of data.work) {
	assert(markdown.includes(job.position));
	for (const [i, text] of job.highlights.entries()) assert(markdown.includes(text + " [Evidence](" +
		new URL("#achievement-" + job.highlightIds[i], data.basics.url).href + ")"), text);
}
for (const job of printWork) {
	for (const text of [job.position, job.name, formatDateRange(job.startDate, job.endDate), ...job.highlights])
		assert(word.includes(text), text);
}
for (const cert of data.certificates) {
	const label = cert.name + " — " + cert.issuer + ", " + cert.date.slice(0, 4);
	assert(markdown.includes(label) && word.includes(label), label);
	assert(content.includes(normalize(label)), label);
}
const annotations = execFileSync("pdfinfo", ["-url", pdf], { encoding: "utf8" })
	.split("\n")
	.flatMap(line => line.match(/^\s*\d+\s+Annotation\s+(\S+)/)?.[1] ?? []);
const expectedLinks = [
	data.basics.url,
	"mailto:" + data.basics.email,
	...data.basics.profiles.map((p) => p.url),
	...data.projects.map((p) => p.url),
	...data.certificates.map((c) => c.url),
];
for (const link of expectedLinks) {
	assert(annotations.includes(new URL(link).href), link);
	assert(markdown.includes(link), link);
	assert(relationships.includes(link), link);
}
