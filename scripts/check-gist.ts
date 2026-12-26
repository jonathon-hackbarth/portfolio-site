import { isDeepStrictEqual } from "node:util";
import data from "../public/resume.json";
const res = await fetch(
	"https://api.github.com/gists/e125205972dd01bdcf6729c6960fe50c",
);
if (!res.ok) throw Error("Gist read failed " + res.status);
const remote = JSON.parse((await res.json()).files["resume.json"].content);
if (!isDeepStrictEqual(data, remote))
	throw Error("Gist differs. Review both versions before any publication.");
