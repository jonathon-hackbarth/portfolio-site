import { test } from "node:test";
import assert from "node:assert/strict";
import { schema } from "./schema";
import data from "../content/career.json";
test("public data round trips", () =>
	assert.deepEqual(schema.parse(data), data));
for (const [name, change] of Object.entries({
	empty: { work: [] },
	private: { basics: { ...data.basics, notes: "test" } },
	url: { basics: { ...data.basics, url: "javascript:test" } },
	dates: { work: [{ ...data.work[0], endDate: "1900-01" }] },
	markup: { basics: { ...data.basics, summary: "<script>" } },
})) {
	test("reject " + name, () =>
		assert.equal(schema.safeParse({ ...data, ...change }).success, false),
	);
}
import { experience, exportResume } from "./career";
test("résumé revision date stays fixed across export months", () => {
	const source = schema.parse(data);
	for (const month of ["2026-12", "2027-12"]) {
		assert.equal(exportResume(source, month).meta.lastModified, data.meta.lastModified);
	}
});
test("count complete years excluding gaps, overlaps and future time", () => {
	assert.equal(
		experience(
			[
				{ startDate: "2023-01" },
				{ startDate: "2020-01", endDate: "2021-01" },
				{ startDate: "2020-03", endDate: "2021-01" },
			],
			"2024-01",
		),
		2,
	);
	assert.equal(experience([{ startDate: "2020-02" }], "2021-01"), 0);
});
test("reordering retains legacy anchors and exports plain strings", () => {
	const source = schema.parse(data);
	source.work.reverse();
	for (const job of source.work) job.highlights.reverse();
	const h = source.work
		.flatMap((j) => j.highlights)
		.find((h) => h.id === "labor-savings");
	assert.equal(h?.legacy, "job-2-highlight-0");
	assert.equal(
		exportResume(source, "2026-01").work[3].highlights.at(-1),
		h?.text,
	);
	source.work.push(source.work[0]);
	assert(!schema.safeParse(source).success);
});
