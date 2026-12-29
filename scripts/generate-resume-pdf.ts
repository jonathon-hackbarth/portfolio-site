#!/usr/bin/env node
import source from "../content/career.json";

import { launch } from "./browser";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const resumePath = join(__dirname, "../public/resume.json");
const outputPath = join(__dirname, "../public/resume.pdf");

interface Profile {
  network: string;
  url: string;
}

interface Basics {
  name: string;
  label: string;
  email: string;
  location?: {
    countryCode?: string;
  };
  url: string;
  summary: string;
  profiles?: Profile[];
}

interface Work {
  position: string;
  name: string;
  startDate: string;
  endDate?: string;
  summary?: string;
  highlights?: string[];
}

interface Education {
  studyType: string;
  area: string;
  endDate: string;
  institution: string;
}

import { certificateLink, printWork, printSkills, formatDate, formatDateRange } from "./print";
interface Skill {
  name: string;
  keywords: string[];
}

interface Project {
  url: string;
  name: string;
  description?: string;
  highlights?: string[];
}

interface ResumeData {
  basics: Basics;
  work?: Work[];
  education?: Education[];
  skills?: Skill[];
  certificates: typeof source.certificates;
  projects?: Project[];
}

function generateHighlightId(jobIdx: number, highlightIdx: number): string {
  return "achievement-" + source.work[jobIdx].print[highlightIdx].ids[0];
}

async function generateResumePDF(): Promise<void> {
  console.log("🔄 Generating resume PDF...");

  try {
    const resumeData: ResumeData = JSON.parse(
      readFileSync(resumePath, "utf-8"),
    );
    const { basics, education, projects } = resumeData;
    const work = printWork, skills = printSkills;

    // Generate HTML from resume data
    const html = generateResumeHTML(resumeData.certificates, basics, work, education, skills, projects);

    // Launch browser and generate PDF
    const browser = await launch();

    const page = await browser.newPage();
    await page.setContent(html);
    await page.evaluate(async () => { await document.fonts.ready; });

    await page.pdf({
      tagged: true,
      path: outputPath,
      format: "A4",
      margin: {
        top: "0.50in",
        right: "0.50in",
        bottom: "0.50in",
        left: "0.50in",
      },
      printBackground: true,
    });

    await browser.close();
    console.log(`✅ Resume PDF generated: ${outputPath}`);
  } catch (error) {
    console.error("❌ Error generating resume PDF:", error);
    process.exit(1);
  }
}

function generateResumeHTML(
  certificates: ResumeData["certificates"],
  basics: Basics,
  work?: Work[],
  education?: Education[],
  skills?: Skill[],
  projects?: Project[],
): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${basics.name} - Resume</title>
  <style>
    :root { --accent: #085bbe }
    * { margin: 0; padding: 0 }
    body { font: 10.5pt/1.32 Arial, sans-serif; color: #26384a }
    h1 { font-size: 24pt; letter-spacing: -.6pt; color: #10283e }
    .subtitle { font-size: 12pt; font-weight: bold; color: var(--accent) }
    .contact-info { display: flex; gap: 8px; margin: 9px 0 16px }
    a { color: var(--accent); text-underline-offset: 2px }
    h2, .continued { font-size: 10pt; text-transform: uppercase; letter-spacing: 1.3pt;
      color: var(--accent); border-bottom: 1px solid #085bbe66; padding-bottom: 5px; margin: 14px 0 9px }
    .continued { break-before: page; margin-top: 0; font-weight: bold }
    .job { break-inside: avoid; margin-bottom: 12px }
    .job-title { font-size: 11pt; font-weight: bold; color: #10283e }
    .date { font-weight: normal; color: #455a70 }
    .job-company { color: var(--accent); font-weight: bold; margin-top: 3px }
    ul { padding-left: 18px; margin-top: 8px }
    li { padding-left: 3px; margin-bottom: 7px }
    li::marker { color: var(--accent) }
    .skill-category { margin-bottom: 4px }
    .skill-category-title,.skill-keywords { display: inline }
    .skill-category-title { font-weight: bold }
    .skill-category-title::after { content: " — " }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <h1>${basics.name}</h1>
    <p class="subtitle">${basics.label}</p>

    <div class="contact-info">
      <a href="mailto:${basics.email}">${basics.email}</a>
      <span>•</span>
      <span>${basics.location?.countryCode || "US"}</span>
      <span>•</span>
      <a href="${basics.url}" target="_blank">${basics.url?.replace("https://", "").replace("http://", "")}</a>
      ${basics.profiles ? basics.profiles.map((p) => `<span>•</span><a href="${p.url}" target="_blank">${p.network}</a>`).join("") : ""}
    </div>

    <p class="summary">${basics.summary}</p>

    <!-- Skills -->
    ${
      skills && skills.length > 0
        ? `
    <section>
      <h2>Selected technical skills</h2>
      <div class="skills-grid">
        ${skills
          .map(
            (skill) => `
          <div class="skill-category">
            <div class="skill-category-title">${skill.name}</div>
            <div class="skill-keywords">${skill.keywords.join(", ")}</div>
          </div>
        `,
          )
          .join("")}
      </div>
    </section>
    `
        : ""
    }

    <!-- Experience -->
    ${
      work && work.length > 0
        ? `
    <section>
      <h2>Experience</h2>
      ${work
        .map(
          (job, jobIdx) => `
        ${jobIdx === 2 ? '<h2 class="continued">Experience (continued)</h2>' : ''}
        ${jobIdx === 3 ? '<h2>Earlier experience</h2>' : ''}
        <div class="job">
          <h3 class="job-title">${job.position}</h3>
          <p class="job-company">${job.name} <span class="date">· ${formatDateRange(job.startDate, job.endDate)}</span></p>
          ${
            job.highlights && job.highlights.length > 0
              ? `
            <ul class="highlights">
              ${job.highlights.map((h, highlightIdx) => `<li id="${generateHighlightId(jobIdx, highlightIdx)}" class="metric-highlight">${h}</li>`).join("")}
            </ul>
          `
              : ""
          }
        </div>
      `,
        )
        .join("")}
    </section>
    `
        : ""
    }

    <!-- Education -->
    ${
      education && education.length > 0
        ? `
    <section>
      <h2>Education</h2>
      ${education
        .map(
          (edu) => `
        <div class="edu">
          <div class="job-title">${edu.studyType} in ${edu.area}</div>
          <div class="date">${formatDate(edu.endDate)}</div>
          <div class="edu-school">${edu.institution}</div>
        </div>
      `,
        )
        .join("")}
    </section>
    `
        : ""
    }

    ${certificates.length ? `<section>
      <h2>Certifications</h2>
      ${certificates.map(certificateLink).map(({ name, url }) =>
        `<a href="${url.replaceAll("&", "&amp;")}">${name.replaceAll("&", "&amp;")}</a>`
      ).join(" · ")}
    </section>` : ""}

    <!-- Projects -->
    ${
      projects && projects.length > 0
        ? `
    <section>
      <h2>Projects</h2>
      ${projects.map(p => `<a href="${p.url}">${p.name}</a>`).join(" · ")}
    </section>
    `
        : ""
    }
  </div>
</body>
</html>
  `;
}

generateResumePDF();
