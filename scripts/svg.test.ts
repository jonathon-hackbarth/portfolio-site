import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

test("Astro's SVG optimizer preserves matching styles and drops unused rules", async () => {
	const fromAstro = createRequire(import.meta.resolve("astro"));
	const { optimize } = await import(fromAstro.resolve("svgo"));
	const svg = `<svg xmlns="http://www.w3.org/2000/svg">
		<style>g > .bar {fill:red} .unused {fill:blue}</style>
		<g><rect class="bar" width="20" height="20"/></g>
	</svg>`;
	const { data } = optimize(svg);
	assert.match(data, /fill[:=]"?red/);
	assert.doesNotMatch(data, /unused|blue/);
});
