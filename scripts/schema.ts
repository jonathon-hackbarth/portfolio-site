import { z } from "zod";
const t = z
	.string()
	.trim()
	.min(1)
	.regex(/^[^<>]+$/);
const url = t
	.check(z.url())
	.startsWith("https://")
	.regex(/^[^"\s]+$/);
const list = z.array(t).min(1);
const month = t.regex(/^\d{4}-(0[1-9]|1[012])$/);
const empty = z.array(z.never());
export const schema = z
	.object({
		$schema: url,
		caseStudies: z
			.array(
				z
					.object({
						status: z.literal("approved"),
						slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
						title: t,
						steps: z.array(t).min(2),
					})
					.strict(),
			)
			.optional(),
		basics: z
			.object({
				name: t,
				label: t,
				image: url,
				email: t.check(z.email()),
				phone: z.literal(""),
				url,
				summary: t,
				location: z
					.object({
						address: z.literal(""),
						postalCode: z.literal(""),
						city: z.literal(""),
						countryCode: t,
						region: z.literal(""),
					})
					.strict(),
				profiles: z
					.array(z.object({ network: t, username: t, url }).strict())
					.min(1),
			})
			.strict(),
		work: z
			.array(
				z
					.object({
						name: t,
						position: t,
						description: t.optional(),
						url: url.optional(),
						location: t.optional(),
						startDate: month,
						print: z.array(z.object({ ids: list, text: t.optional() }).strict()),
						endDate: month.optional(),
						summary: t,
						highlights: z
							.array(
								z
									.object({
										id: z.string().regex(/^[a-z][a-z0-9-]+$/),
										legacy: z
											.string()
											.regex(/^job-\d+-highlight-\d+$/)
											.optional(),
										text: t,
									})
									.strict(),
							)
							.min(1),
					})
					.strict()
					.refine((j) => !j.endDate || j.endDate >= j.startDate),
			)
			.min(1),
		printSkills: z.array(z.object({ name: t, keywords: list }).strict()).min(1),
		skills: z
			.array(z.object({ name: t, keywords: list }).strict())
			.min(1),
		languages: z.array(z.object({ language: t, fluency: t }).strict()),
		projects: z.array(
			z
				.object({
					name: t,
					description: t,
					keywords: list,
					startDate: t,
					url,
					roles: list,
					entity: t,
					type: t,
					highlights: list,
				})
				.strict(),
		),
		certificates: z.array(
			z.object({ name: t, date: t.check(z.iso.date()), issuer: t, url }).strict(),
		),
		volunteer: empty,
		education: empty,
		awards: empty,
		publications: empty,
		interests: empty,
		references: empty,
		meta: z
			.object({
				version: z.literal("v1.0.0"),
				canonical: url,
				lastModified: t,
				highlightIdScheme: t,
				highlightIdNote: t,
			})
			.strict(),
	})
	.strict()
	.superRefine((data, ctx) => {
		const ids = new Set<string>();
		for (const h of data.work.flatMap((job) => job.highlights)) {
			for (const key of [h.id, h.legacy]) {
				if (!key) continue;
				if (ids.has(key))
					ctx.addIssue({ code: "custom", message: "Duplicate anchor" });
				ids.add(key);
			}
		}
		for (const [index, job] of data.work.entries()) {
			const local = new Set(job.highlights.map(h => h.id));
			const used = job.print.flatMap(row => row.ids);
			if (used.some(id => !local.has(id)) || used.length !== new Set(used).size ||
				job.print.some(row => row.ids.length > 1 && !row.text))
				ctx.addIssue({ code: "custom", path: ["work", index, "print"],
					message: "Use unique evidence from this role and provide copy for merged bullets" });
		}
		const evidence = new Set(
			data.work.flatMap((job) => job.highlights.map((h) => h.id)),
		);
		const slugs = new Set<string>();
		for (const [index, study] of (data.caseStudies ?? []).entries()) {
			if (slugs.has(study.slug))
				ctx.addIssue({
					code: "custom",
					path: ["caseStudies", index, "slug"],
					message: "Duplicate case study slug",
				});
			slugs.add(study.slug);
			if (
				new Set(study.steps).size !== study.steps.length ||
				study.steps.some((id) => !evidence.has(id))
			)
				ctx.addIssue({
					code: "custom",
					path: ["caseStudies", index, "steps"],
					message: "Use distinct canonical highlight IDs",
				});
		}
		if (data.basics.summary.split("{years}").length !== 2)
			ctx.addIssue({
				code: "custom",
				message: "Expected one tenure placeholder",
			});
	});
