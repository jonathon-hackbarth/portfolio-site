import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../content/career.json";
import { caseStudyPaths } from "./case-studies";
import { exportResume } from "./career";
import { schema } from "./schema";

const evidence = data.work.flatMap((job) => job.highlights).slice(0, 2);
const steps = evidence.map((h) => h.id);
const study = { status: "approved", slug: "test", title: "Test", steps };
const source = { ...data, caseStudies: [study] };

test("only explicit approvals produce paths and ordered public evidence", () => {
	assert.deepEqual(caseStudyPaths({ ...data, caseStudies: [] }), []);
	assert.deepEqual(caseStudyPaths(source), [
		{
			params: { slug: "test" },
			props: {
				title: "Test",
				steps: evidence.map(({ id, text }) => ({ id, text })),
			},
		},
	]);
	assert.equal(
		"caseStudies" in exportResume(schema.parse(source), "2026-01"),
		false,
	);
});

for (const [reason, invalid] of Object.entries({
	draft: { status: "draft" },
	unapproved: { status: undefined },
	incomplete: { steps: steps.slice(1) },
	unverified: { steps: [...steps, "missing-id"] },
	repeated: { steps: [...steps, steps[0]] },
	unsafe: { slug: "../test" },
	duplicate: { slug: "other" },
	extra: { notes: "test" },
})) {
	test(`reject entire route set for ${reason} submission`, () => {
		assert.throws(
			() =>
				caseStudyPaths({
					...data,
					caseStudies: [
						{ ...study, slug: "other" },
						{ ...study, ...invalid },
					],
				}),
			/caseStudies/,
		);
	});
}
