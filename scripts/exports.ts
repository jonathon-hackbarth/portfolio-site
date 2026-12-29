import {
	Document,
	AlignmentType,
	BorderStyle,
	LevelFormat,
	LineRuleType,
	ExternalHyperlink,
	HeadingLevel,
	Packer,
	Paragraph,
	TextRun,
} from "docx";
import { writeFileSync } from "node:fs";
import { certificateLink, printWork, printSkills, formatDateRange } from "./print";
import { basics, work, skills, projects, certificates } from "../public/resume.json";

const lines: string[] = [];
const paragraphs: Paragraph[] = [];
const blue = "085BBE";
const navy = "10283E";
const ink = "26384A";
const font = "Arial";
// All spacing are in twentieths of a point.
function spacing(line: number, before = 0, after = 0) {
	return { line, before, after, lineRule: LineRuleType.EXACT };
}
const formats = {
	title: { size: 48, color: navy, bold: true, characterSpacing: -12 },
	specialty: { size: 24, color: blue, bold: true },
	heading: { size: 20, color: blue, bold: true, allCaps: true, characterSpacing: 25 },
	job: { size: 22, color: navy, bold: true },
	body: { size: 21, color: ink },
};
function row(
	text: string,
	kind: keyof typeof formats | "bullet" | "employer" | "skill" = "body",
) {
	const heading = kind === "heading";
	const job = kind === "job";
	const title = kind === "title";
	const bullet = kind === "bullet";
	const employer = kind === "employer";
	const continued = text === "Experience (continued)";
	const run = (text: string, bold = false, color = ink) =>
		new TextRun({ text, font, size: 21, bold, color });
	function runs() {
		if (kind === "employer") {
			const [name, dates] = text.split("  |  ");
			return [run(name, true, blue), run(" · " + dates, false, "455A70")];
		}
		if (kind === "skill") {
			const split = text.indexOf(" — ") + 3;
			return [run(text.slice(0, split), true), run(text.slice(split))];
		}
		return [new TextRun({ text, font, ...formats[kind === "bullet" ? "body" : kind] })];
	}
	const rhythm = {
		title: spacing(560),
		specialty: spacing(300, 0, 140),
		heading: spacing(260, continued ? 0 : 180, 160),
		job: spacing(270, 160, 30),
		employer: spacing(278, 0, 100),
		bullet: spacing(278, 0, 106),
		skill: spacing(278, 0, 56),
		body: spacing(278),
	};
	paragraphs.push(
		new Paragraph({
			heading: title ? HeadingLevel.TITLE : heading ? HeadingLevel.HEADING_1
				: job ? HeadingLevel.HEADING_2 : undefined,
			numbering: bullet ? { reference: "achievements", level: 0 } : undefined,
			border: heading ? { bottom: { style: BorderStyle.SINGLE, color: "99BDE9", size: 5, space: 3 } } : undefined,
			keepNext: heading || job || employer,
			keepLines: true,
			pageBreakBefore: continued,
			spacing: rhythm[kind],
			children: runs(),
		}),
	);
}
function links(items: { name: string; url?: string }[], after = 0) {
	lines.push(items.map((i) => i.url ? "[" + i.name + "](" + i.url + ")" : i.name).join(" · "));
	paragraphs.push(
		new Paragraph({
			spacing: spacing(240, 0, after),
			children: items.flatMap(({ name, url }, i) => [
				...(i ? [new TextRun({ text: "  ·  ", font, size: 21, color: ink })] : []),
				url ? new ExternalHyperlink({
					link: url,
					children: [
						new TextRun({ text: name, font, color: blue, size: 20, underline: {} }),
					],
				}) : new TextRun({ text: name, font, size: 20, color: ink }),
			]),
		}),
	);
}
lines.push("# " + basics.name, basics.label);
row(basics.name, "title");
row(basics.label, "specialty");
links([
	{ name: basics.email, url: "mailto:" + basics.email },
	{ name: basics.location.countryCode },
	{ name: new URL(basics.url).hostname, url: basics.url },
	...basics.profiles.map((p) => ({ name: p.network, url: p.url })),
], 220);
row(basics.summary);
// Markdown retains the complete history and stable evidence links.
lines.push(basics.summary, "## Skills");
for (const skill of skills) lines.push(skill.name + " — " + skill.keywords.join(", "));
lines.push("## Experience");
for (const job of work) {
	lines.push("### " + job.position, job.name + " · " + formatDateRange(job.startDate, job.endDate));
	if (job.summary) lines.push(job.summary);
	lines.push(job.highlights.map((text, i) =>
		"- " + text + " [Evidence](" + new URL("#achievement-" + job.highlightIds[i], basics.url).href + ")"
	).join("\n"));
}
row("Selected technical skills", "heading");
for (const skill of printSkills) row(skill.name + " — " + skill.keywords.join(", "), "skill");
row("Experience", "heading");
printWork.forEach((j, i) => {
	if (i === 2) row("Experience (continued)", "heading");
	if (i === 3) row("Earlier experience", "heading");
	row(j.position, "job");
	row(j.name + "  |  " + formatDateRange(j.startDate, j.endDate), "employer");
	for (const text of j.highlights) row(text, "bullet");
});
if (certificates.length) {
	lines.push("## Certifications");
	row("Certifications", "heading");
	links(certificates.map(certificateLink));
}
lines.push("## Projects");
row("Projects", "heading");
links(projects);
const margin = { top: 720, bottom: 720, left: 720, right: 720 };
const doc = new Document({
	creator: basics.name,
	numbering: {
		config: [{
			reference: "achievements",
			levels: [{
				level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
				style: {
					paragraph: { indent: { left: 315, hanging: 240 } },
					run: { font, size: 17, color: blue },
				},
			}],
		}],
	},
	title: basics.name + " Resume",
	sections: [{ properties: { page: { margin } }, children: paragraphs }],
});
writeFileSync("public/resume.docx", await Packer.toBuffer(doc));
writeFileSync("public/resume.md", lines.join("\n\n") + "\n");
