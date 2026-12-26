import puppeteer from "puppeteer";
export function launch() {
	return puppeteer.launch({
		args: process.env.LOCAL_ISOLATED_CHROME === "1" ? ["--no-sandbox"] : [],
	});
}
