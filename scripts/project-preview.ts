import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import axe from "axe-core";
import { launch } from "./browser";
import { project } from "../src/projects/career-operations";
import { work } from "../content/career.json";

// Run after build. Keep all requests inside the static output.
const origin = "https://portfolio.test";
const ids = work.flatMap(job => job.highlights.map(h => h.id));
const json = readFileSync("dist/resume.json", "utf8");
assert.deepEqual(JSON.parse(json).work.flatMap((job: { highlightIds: string[] }) => job.highlightIds), ids);
for (const text of [
  json, readFileSync("dist/resume.md", "utf8"),
  execFileSync("pdftotext", ["dist/resume.pdf", "-"], { encoding: "utf8" }),
  execFileSync("unzip", ["-p", "dist/resume.docx", "word/document.xml"], { encoding: "utf8" }),
]) assert.doesNotMatch(text, /Career Operations Agent|approval-gated|career-operations-agent|Pilot in progress|fell short of its original goals|Learning experiment/i);

mkdirSync(".cache", { recursive: true });
const browser = await launch();
try {
  for (const width of [390, 1440, 320]) {
    for (const theme of ["light", "dark"]) {
      const page = await browser.newPage();
      await page.setViewport({ width, height: width < 500 ? 844 : 900 });
      await page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: "reduce" },
        { name: "prefers-color-scheme", value: theme },
      ]);
      await page.setRequestInterception(true);
      page.on("request", req => {
        const url = new URL(req.url());
        if (url.origin !== origin) return void req.abort();
        const file = `dist${url.pathname.replace(/\/$/, "/index.html")}`;
        const contentType = file.endsWith(".html") ? "text/html" : file.endsWith(".css")
          ? "text/css" : file.endsWith(".js") ? "text/javascript" : "image/webp";
        void req.respond({ body: readFileSync(file), contentType });
      });
      async function check(name: string, selector: string, expected: string) {
        await page.waitForSelector("#theme-toggle:not([hidden])");
        assert.equal(await page.evaluate(() => document.documentElement.classList.contains("theme-dark")), theme === "dark");
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
          getComputedStyle(document.documentElement).scrollBehavior === "auto"));
        // Pin approved rendered copy, including diagram labels, across themes.
        const text = await page.$eval(selector, el => el.textContent.replace(/\s+/g, " ").trim());
        assert.equal(createHash("sha256").update(text).digest("hex"), expected);
        await page.addScriptTag({ content: axe.source });
        assert.deepEqual(await page.evaluate(async () =>
          (await (window as unknown as { axe: typeof axe }).axe.run()).violations.map(v => v.id)), []);
        if (width !== 320) await page.screenshot({ fullPage: true, path: `.cache/${name}-${width}-${theme}.png` });
      }
      await page.goto(origin);
      await check("home", "#personal-project", "72758649f13a330e65f492065d79fa5a01eca1e88bdda9a4fbe583f0454c3806");
      assert.deepEqual(await page.$$eval("#history .metric-highlight", list => list.map(e => e.id)), ids.map(id => `achievement-${id}`));
      await page.emulateMediaType("print");
      assert(await page.$eval("#code-samples", e => getComputedStyle(e).display === "none"));
      await page.emulateMediaType("screen");
      assert(await page.$("#impact + #code-samples + #resume > #history:not([open])"));
      assert.equal((await page.$$('a[href="/case-studies/career-operations-agent/"]')).length, 1);
      assert.equal(await page.$eval("#projects-title", e => e.textContent), "What I’m building now");
      assert.doesNotMatch(await page.$eval("main", e => e.textContent), /quikconvert|Personal Portfolio Site|Leadership and other projects/i);
      assert.equal(ids.length, 36);
      assert.equal((await page.$$("#history .experience-card")).length, 7);
      await page.focus("#resume-heading");
      await page.keyboard.press("Enter");
      assert(await page.$("#history[open]"));
      if (width !== 320) {
        await page.screenshot({ fullPage: true, path: `.cache/expanded-${width}-${theme}.png` });
      }
      await page.keyboard.press("Enter");
      assert(await page.$("#history:not([open])"));
      if (width === 390 && theme === "dark") {
        const targets = work.flatMap(job => job.highlights.flatMap(h => {
          const id = `achievement-${h.id}`;
          return "legacy" in h && h.legacy ? [[id, id], [h.legacy, id]] : [[id, id]];
        }));
        assert.equal(targets.length, 66);
        for (const [fragment, id] of targets) {
          await page.evaluate(hash => { location.hash = hash; }, fragment);
          await page.waitForSelector(`#history[open] #${id}.active:focus`, { timeout: 3000 });
          await page.keyboard.press("Tab");
          await page.$eval("#history", panel => { panel.removeAttribute("open"); });
        }
      }
      await page.focus("#impact > .example:last-of-type");
      await page.keyboard.press("Tab");
      assert(await page.$("#personal-project a:focus-visible"));
      await Promise.all([page.waitForNavigation(), page.keyboard.press("Enter")]);
      assert.equal(page.url(), origin + project.path);
      await check("story", "article", "05d751cdbd075dc014abfbc2b0126d3e8d7f127365ec0d38b7708e346a1fb7b1");
      assert.equal(await page.$eval("article p a", e => e.getAttribute("href")), "https://github.com/jonathon-hackbarth/portfolio-site/pull/26");
      assert.equal(await page.$$eval("ol li", list => list.length), 8);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await page.waitForSelector("main:focus", { timeout: 3000 });
      await page.keyboard.press("Tab");
      assert(await page.$("article p a:focus-visible"));
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await page.waitForSelector("#step-2:focus", { timeout: 3000 });
      await page.focus(".nav-profile");
      await Promise.all([page.waitForNavigation(), page.keyboard.press("Enter")]);
      assert.equal(page.url(), `${origin}/#hero`);
      await page.close();
      console.log(width, theme, "passed");
    }
  }
} finally {
  await browser.close();
}
