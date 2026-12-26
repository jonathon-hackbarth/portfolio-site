// The full inventory stays in JSON and on the website.
export const printSkills = new Set([
	"Azure",
	"Microsoft 365",
	"Power Platform",
	"SharePoint",
	"Microsoft Purview",
	"Graph API",
	"Power Apps",
	"Power Automate",
	"Azure Automation",
	"Terraform",
	"Office JavaScript API",
	"Azure OpenAI",
	"GitHub Copilot",
	"Large Language Models",
	"Agentic AI Workflows",
	"Power BI",
	"SQL",
	"DAX",
	"ETL Pipelines",
	"Governance Automation",
	"Python",
	"PowerShell",
	"TypeScript",
	"JavaScript",
	"C#",
	"PowerFx",
]);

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
