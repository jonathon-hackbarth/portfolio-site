import { schema } from "./schema";
import data from "../public/resume.json";
const result = schema.safeParse(data);
if (!result.success)
	throw Error(
		result.error.issues.map((i) => i.path.join(".") + " " + i.code).join("\n"),
	);
console.log("Validated public resume v1");
