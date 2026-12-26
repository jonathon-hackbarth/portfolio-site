import assert from "node:assert/strict";
import test from "node:test";
import { checkLinks, probeLinks } from "./links";

test("resolves local fragments and deduplicates external targets", () => {
	const site = "https://site.test";
	const links = (hrefs: string[]) => checkLinks(hrefs, ["resume"], site);
	assert.deepEqual([...links(["/#resume", "mailto:a@example.org", "https://other.test/#a", "https://other.test/#b"])], ["https://other.test/"]);
	assert.throws(() => links([`${site}/#gone`]), /Missing target/);
	assert.throws(() => links(["/missing-test-file.pdf"]), /Missing file/);
	assert.throws(() => links(["javascript:void(0)"]), /Invalid public link/);
});

test("reports broken URLs and network failures together", async () => {
	const urls = new Set(["https://gone.test/", "https://offline.test/"]);
	await assert.rejects(probeLinks(urls, async url => {
		if (url === "https://gone.test/") return new Response(null, { status: 404 });
		throw new Error("timeout");
	}), /gone.test.*404.*offline.test.*timeout/s);
});
