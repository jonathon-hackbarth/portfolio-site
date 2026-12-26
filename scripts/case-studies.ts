import { schema } from "./schema";

export function caseStudyPaths(source: unknown) {
	const { work, caseStudies = [] } = schema.parse(source);
	const highlights = new Map(
		work.flatMap((job) => job.highlights.map((h) => [h.id, h.text] as const)),
	);
	return caseStudies.map(({ slug, title, steps }) => ({
		params: { slug },
		props: {
			title,
			steps: steps.map((id) => ({ id, text: highlights.get(id) })),
		},
	}));
}
