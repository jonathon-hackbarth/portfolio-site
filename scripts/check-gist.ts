import { isDeepStrictEqual } from "node:util";
import data from "../public/resume.json";
const res = await fetch(
	"https://api.github.com/gists/e125205972dd01bdcf6729c6960fe50c",
);
if (!res.ok) throw Error("Gist read failed " + res.status);
const remote = JSON.parse((await res.json()).files["resume.json"].content);
if (!isDeepStrictEqual(data, remote)) {
	for (const job of remote.work) {
		const local = data.work.find(
			(j) => j.startDate === job.startDate && j.name === job.name,
		);
		const unmatched = job.highlights.filter(
			(h: string) => !local?.highlights.includes(h),
		);
		console.error(
			job.startDate,
			unmatched.length,
			"Gist highlights require comparison",
		);
	}
	throw Error("Gist differs. Review both versions before any publication.");
}
