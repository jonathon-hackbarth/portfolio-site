import { launch } from "./browser";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import axe from "axe-core";
import data from "../public/resume.json";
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
		}
		await page.evaluate(() =>
			Promise.all(
				document
					.getAnimations()
					.filter((a) => a.effect?.getTiming().iterations !== Infinity)
					.map((a) => a.finished),
			),
		);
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
		const broken = await page.$$eval('a[href^="#"]', (links) =>
			links
				.filter((a) => !document.getElementById(a.hash.slice(1)))
				.map((a) => a.hash),
		);
		assert.deepEqual(broken, []);
		assert(
			await page.evaluate(
				() =>
					document.querySelector("#job-2-highlight-0")?.parentElement?.id ===
					"achievement-labor-savings",
			),
		);
		const cards = await page.$$(".metric-card");
		assert.equal(cards.length,4);
		for (const card of cards) {
			await card.click();
			await page.waitForSelector(".metric-highlight.active", { timeout: 3000 });
			await page.evaluate(() =>
				document
					.querySelectorAll(".metric-highlight.active")
					.forEach((el) => { el.classList.remove("active"); }),
			);
		}
		const resume = await page.$("#resume");
		assert(resume);
		const box = await resume.boundingBox();
		assert(box);
		await page.screenshot({
			path: `.cache/resume-${width}.png`,
			clip: { x: 0, y: box.y, width, height: 900 },
		});
		await page.addScriptTag({ content: axe.source });
		const failures = await page.evaluate(async () =>
			(
				await (window as unknown as Window & { axe: typeof axe }).axe.run()
			).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
		);
		assert.deepEqual(failures, []);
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
