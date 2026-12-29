import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { svgoOptimizer } from "astro/config";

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

test("Astro inlines only matching SVG points and preserves hover styles and XML entities", async () => {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">
		<style>
			g[data-series="totals"] > circle[data-state~="active"]:nth-child(even) { fill: red }
			.point:hover { stroke: green }
		</style>
		<g data-series="totals">
			<circle class="point" data-state="active" cx="10" cy="10" r="5"/>
			<circle class="point" data-state="active current" cx="30" cy="10" r="5"/>
			<circle class="point" data-state="active" cx="50" cy="10" r="5"/>
			<circle class="point" data-state="inactive" cx="70" cy="10" r="5"/>
		</g>
		<g data-series="other">
			<circle cx="10" cy="25" r="4"/>
			<circle data-state="active" cx="30" cy="25" r="4"/>
		</g>
		<text y="35" aria-label="A &amp; B &quot;total&quot;">A &amp; B &lt; 10</text>
	</svg>`;
	const output = await svgoOptimizer().optimize(svg, "chart.svg");
	const points = output.match(/<circle\b[^>]*>/g) ?? [];
	assert.equal(points.length, 6);
	// Exclude odd positions, the inactive fourth point and the other series.
	const filled = points.filter(point => /\bfill[:=]/.test(point));
	assert.equal(filled.length, 1);
	assert.match(filled[0], /data-state="active current"/);
	assert.match(filled[0], /fill[:=]"?red/);
	assert.doesNotMatch(points.join(""), /\bstroke[:=]/);
	assert.match(output, /\.point:hover\s*\{\s*stroke:\s*green/);
	assert.equal(points.filter(point => point.includes('class="point"')).length, 4);
	assert.match(output, /aria-label="A &amp; B &quot;total&quot;"/);
	assert.match(output, />A &amp; B &lt; 10<\/text>/);
});
