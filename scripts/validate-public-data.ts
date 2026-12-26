import { schema } from "./schema";
import { exportResume } from "./career";
import data from "../content/career.json";
import { writeFileSync } from "node:fs";
const date = process.env.RESUME_AS_OF ?? new Date().toISOString().slice(0, 7);
if (!/^\d{4}-(0[1-9]|1[012])$/.test(date)) throw Error("Invalid RESUME_AS_OF");
const resume = exportResume(schema.parse(data), date);
writeFileSync("public/resume.json", JSON.stringify(resume, null, 2) + "\n");
