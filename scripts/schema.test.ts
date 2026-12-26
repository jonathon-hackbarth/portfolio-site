import { test } from "node:test";
import assert from "node:assert/strict";
import { schema } from "./schema";
import data from "../public/resume.json";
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
