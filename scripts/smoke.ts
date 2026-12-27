import { launch } from "./browser";
import { checkLinks, probeLinks } from "./links";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import axe from "axe-core";
import data from "../public/resume.json";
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
const browser = await launch();
mkdirSync(".cache", { recursive: true });
try {
	for (const width of [390, 1440]) {
		const page = await browser.newPage();
		await page.setViewport({ width, height: 900 });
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
		if (width === 390) {
			const toggle = "#mobile-menu-toggle";
			await page.focus(toggle);
			await page.keyboard.press("Enter");
			assert(await page.$('#mobile-menu-toggle[aria-expanded="true"]'));
			assert(await page.$('#mobile-menu a[href="#hero"]:focus'));
			await page.keyboard.press("Tab");
			assert(await page.$('#mobile-menu a[href="#impact"]:focus'));
			await page.keyboard.press("Escape");
			assert(await page.$('#mobile-menu-toggle[aria-expanded="false"]:focus'));
			await page.keyboard.press("Space");
			await page.keyboard.press("Tab");
			await page.keyboard.press("Enter");
			assert.equal(new URL(page.url()).hash, "#impact");
			assert.equal(await page.$("#mobile-menu.open"), null);
			await page.goto("https://portfolio.test/");
		}
		for (const dark of [true, false]) {
			await page.emulateMediaFeatures([
				{ name: "prefers-color-scheme", value: dark ? "light" : "dark" },
			]);
			await page.click("#theme-toggle");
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
				await page.$eval("details", (panel, open) => { panel.open = open; }, expanded);
				const failures = await page.evaluate(async () =>
					(
						await (window as unknown as Window & { axe: typeof axe }).axe.run()
					).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
				);
				assert.deepEqual(failures, [], `axe at ${width}px, dark=${dark}, expanded=${expanded}: ${JSON.stringify(failures)}`);
				assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
			}
			await page.$eval("details", panel => { panel.open = false; });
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
		const external = checkLinks(hrefs, ids, data.basics.url);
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
		assert.deepEqual(order.slice(5 + data.basics.profiles.length), data.projects
			.filter(project => new URL(project.url).href !== new URL(data.basics.url).href)
			.map(project => project.url));
		assert.equal((await page.$$("#hero a[download]")).length, 4);
		assert(await page.$("#history:not([open])"));
		const cards = await page.$$(".metric-card");
		assert.deepEqual(await page.$$eval(".metric-card", links => links.map(a => a.getAttribute("href"))),
			["#achievement-labor-savings", "#achievement-copilot-readiness", "#achievement-azure-terraform", "#achievement-mentoring"]);
		const figure = await page.$eval(".result strong", el => el.textContent);
		assert(figure && data.work.some(job => job.highlights.some(text =>
			text.includes(figure + " in annual labor cost savings"))));
		for (const card of cards) {
			await card.evaluate(el => el.scrollIntoView({ behavior: "instant", block: "center" }));
			await card.click();
			const href = await card.evaluate(el => el.getAttribute("href"));
			await page.waitForSelector(`#history[open] ${href}.metric-highlight.active`, { timeout: 3000 });
			await page.waitForFunction(() => {
				const rect = document.querySelector(".metric-highlight.active")?.getBoundingClientRect();
				return rect && rect.top >= 72 && rect.bottom <= innerHeight;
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
	}
} finally {
	await browser.close();
}
const pdf = "dist/resume.pdf";
const normalize = (s: string) => s.replace(/\s/g, "");
const pages = execFileSync("pdftotext", [pdf, "-"], { encoding: "utf8" }).split(
	"\f",
);
assert.match(pages[1], /^Earlier experience/i);
for (const [index, job] of data.work.entries()) {
	assert(
		normalize(pages[index < 2 ? 0 : 1]).includes(normalize(job.position)),
		job.position,
	);
}
const content = normalize(pages.join(""));
for (const job of data.work)
	for (const bullet of job.highlights)
		assert(content.includes(normalize(bullet)), bullet);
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
const relationships = extract("word/_rels/document.xml.rels");
for (const job of data.work) {
	for (const text of [job.position, ...job.highlights]) {
		assert(markdown.includes(text), text);
		assert(word.includes(text), text);
	}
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
