import type { z } from "zod";
import type { schema } from "./schema";
type Career = z.infer<typeof schema>;
export function experience(
	work: { startDate: string; endDate?: string }[],
	asOf: string,
) {
	const month = (value: string) =>
		Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7));
	const now = month(asOf);
	let covered = 0,
		last = 0;
	for (const job of [...work].sort((a, b) =>
		a.startDate.localeCompare(b.startDate),
	)) {
		const end = Math.min(now, job.endDate ? month(job.endDate) : now);
		covered += Math.max(0, end - Math.max(last, month(job.startDate)));
		last = Math.max(last, end);
	}
	return Math.floor(covered / 12);
}
export function exportResume(data: Career, asOf: string) {
	const { caseStudies: _studies, printSkills: _printSkills, ...resume } = data;
	return {
		...resume,
		basics: {
			...data.basics,
			summary: data.basics.summary.replace(
				"{years}",
				String(experience(data.work, asOf)),
			),
		},
		work: data.work.map(({ print: _print, ...job }) => ({
			...job,
			highlightIds: job.highlights.map(h => h.id),
			highlights: job.highlights.map((h) => h.text),
		})),
	};
}
