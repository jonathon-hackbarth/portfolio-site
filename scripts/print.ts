import source from "../content/career.json";

export const printSkills = source.printSkills;
export const printWork = source.work.map(({ print, highlights, ...role }) => ({
	...role,
	highlights: print.map(row => {
		const item = highlights.find(h => h.id === row.ids[0]);
		if (!item) throw new Error("Missing print source " + row.ids[0]);
		return "text" in row && row.text ? row.text : item.text;
	}),
}));

/**
 * Converts a date string in YYYY-MM format to 'Mon YYYY' format
 */
export function formatDate(dateStr: string): string {
	if (!dateStr) return "";

	const parts = dateStr.split("-");
	const year = parts[0];
	const month = parts[1];

	if (!year) return "";

	if (!month) return year;

	const monthNum = parseInt(month, 10);
	const months = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec",
	];

	const monthStr = months[monthNum - 1] || "";
	return monthStr ? `${monthStr} ${year}` : year;
}

/**
 * Formats a date range with start and optional end date
 */
export function formatDateRange(startDate: string, endDate?: string): string {
	const start = formatDate(startDate);
	const end = endDate ? formatDate(endDate) : "Present";
	return `${start} – ${end}`;
}

export function certificateLink(c: { name: string; issuer: string; date: string; url: string }) {
	return { name: `${c.name} — ${c.issuer}, ${c.date.slice(0, 4)}`, url: c.url };
}
