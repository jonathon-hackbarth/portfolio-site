import {
	Document,
	ExternalHyperlink,
	HeadingLevel,
	Packer,
	Paragraph,
	TextRun,
} from "docx";
import { writeFileSync } from "node:fs";
import { certificateLink, printSkills, formatDateRange } from "./print";
import { basics, work, skills, projects, certificates } from "../public/resume.json";

const lines: string[] = [];
const paragraphs: Paragraph[] = [];
const blue = "085BBE";
function row(
	text: string,
	kind: "title" | "heading" | "job" | "bullet" | "body" = "body",
) {
	const heading = kind === "heading";
	const job = kind === "job";
	const title = kind === "title";
	const bullet = kind === "bullet";
	lines.push(
		(title ? "# " : heading ? "## " : job ? "### " : bullet ? "- " : "") + text,
	);
	paragraphs.push(
		new Paragraph({
			heading: title
				? HeadingLevel.TITLE
				: heading
					? HeadingLevel.HEADING_1
					: job
						? HeadingLevel.HEADING_2
						: undefined,
			bullet: bullet ? { level: 0 } : undefined,
			keepNext: heading || job,
			keepLines: true,
			pageBreakBefore: text === "Earlier experience",
			spacing: { before: job || heading ? 130 : 0, after: 75, line: 260 },
			children: [
				new TextRun({
					text,
					font: "Arial",
					size: title ? 44 : heading ? 25 : job ? 22 : 19,
					bold: title || heading || job,
					color: heading ? blue : title ? "000000" : "172B40",
				}),
			],
		}),
	);
}
function links(items: { name: string; url: string }[]) {
	lines.push(items.map((i) => "[" + i.name + "](" + i.url + ")").join(" · "));
	paragraphs.push(
		new Paragraph({
			spacing: { after: 120 },
			children: items.flatMap(({ name, url }, i) => [
				...(i ? [new TextRun("  ·  ")] : []),
				new ExternalHyperlink({
					link: url,
					children: [
						new TextRun({ text: name, color: blue, size: 19, underline: {} }),
					],
				}),
			]),
		}),
	);
}
row(basics.name, "title");
row(basics.label);
links([
	{ name: basics.email, url: "mailto:" + basics.email },
	{ name: new URL(basics.url).hostname, url: basics.url },
	...basics.profiles.map((p) => ({ name: p.network, url: p.url })),
]);
row(basics.summary);
row("Experience", "heading");
work.forEach((j, i) => {
	if (i === 2) row("Earlier experience", "heading");
	row(j.position, "job");
	row(j.name + "  |  " + formatDateRange(j.startDate, j.endDate));
	for (const text of j.highlights) row(text, "bullet");
});
row("Selected technical skills", "heading");
for (const skill of skills) {
	const keywords = skill.keywords.filter((k) => printSkills.has(k));
	if (keywords.length) row(skill.name + " — " + keywords.join(", "));
}
if (certificates.length) {
	row("Certifications", "heading");
	links(certificates.map(certificateLink));
}
row("Projects", "heading");
links(projects);
const margin = { top: 760, bottom: 760, left: 800, right: 800 };
const doc = new Document({
	creator: basics.name,
	title: basics.name + " Resume",
	sections: [{ properties: { page: { margin } }, children: paragraphs }],
});
writeFileSync("public/resume.docx", await Packer.toBuffer(doc));
writeFileSync("public/resume.md", lines.join("\n\n") + "\n");
