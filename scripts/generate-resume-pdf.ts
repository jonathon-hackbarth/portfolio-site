#!/usr/bin/env node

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

// The full inventory stays in JSON and on the website.
const printSkills = new Set([
  "Azure", "Microsoft 365", "Power Platform", "SharePoint", "Microsoft Purview", "Graph API",
  "Power Apps", "Power Automate", "Azure Automation", "Terraform", "Office JavaScript API",
  "Azure OpenAI", "GitHub Copilot", "Large Language Models", "Agentic AI Workflows",
  "Power BI", "SQL", "DAX", "ETL Pipelines", "Governance Automation",
  "Python", "PowerShell", "TypeScript", "JavaScript", "C#", "PowerFx",
]);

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
  projects?: Project[];
}

/**
 * Converts a date string in YYYY-MM format to 'Mon YYYY' format
 */
function formatDate(dateStr: string): string {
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
function formatDateRange(startDate: string, endDate?: string): string {
  const start = formatDate(startDate);
  const end = endDate ? formatDate(endDate) : "Present";
  return `${start} – ${end}`;
}

/**
 * Generates an index-based ID for a highlight: job-{jobIdx}-highlight-{highlightIdx}
 */
function generateHighlightId(jobIdx: number, highlightIdx: number): string {
  return `job-${jobIdx}-highlight-${highlightIdx}`;
}

async function generateResumePDF(): Promise<void> {
  console.log("🔄 Generating resume PDF...");

  try {
    const resumeData: ResumeData = JSON.parse(
      readFileSync(resumePath, "utf-8"),
    );
    const { basics, work, education, skills, projects } = resumeData;

    // Generate HTML from resume data
    const html = generateResumeHTML(basics, work, education, skills, projects);

    // Launch browser and generate PDF
    const browser = await launch();

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    await page.pdf({
      path: outputPath,
      format: "A4",
      margin: {
        top: "0.55in",
        right: "0.55in",
        bottom: "0.55in",
        left: "0.55in",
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
    body { font: 9.5pt/1.38 Arial, sans-serif; color: #26384a }
    h1 { font-size: 24pt; letter-spacing: -.6pt; color: #10283e }
    .subtitle { font-size: 12pt; font-weight: bold; color: var(--accent) }
    .contact-info { display: flex; gap: 8px; margin: 9px 0 16px }
    a { color: var(--accent); text-underline-offset: 2px }
    h2, .continued { font-size: 10pt; text-transform: uppercase; letter-spacing: 1.3pt;
      color: var(--accent); border-bottom: 1px solid #085bbe66; padding-bottom: 5px; margin: 19px 0 12px }
    .continued { break-before: page; margin-top: 0; font-weight: bold }
    .job { break-inside: avoid; margin-bottom: 18px }
    .job-title { font-size: 11pt; font-weight: bold; color: #10283e }
    .date { float: right; color: #455a70 }
    .job-company { color: var(--accent); font-weight: bold; margin-top: 3px }
    ul { padding-left: 18px; margin-top: 8px }
    li { padding-left: 3px; margin-bottom: 6px }
    li::marker { color: var(--accent) }
    .skill-category { margin-bottom: 10px }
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

    <!-- Experience -->
    ${
      work && work.length > 0
        ? `
    <section>
      <h2>Experience</h2>
      ${work
        .map(
          (job, jobIdx) => `
        ${jobIdx === 2 ? '<div class="continued">Earlier experience</div>' : ''}
        <div class="job">
          <div class="job-title">${job.position}</div>
          <div class="date">${formatDateRange(job.startDate, job.endDate)}</div>
          <div class="job-company">${job.name}</div>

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

    <!-- Skills -->
    ${
      skills && skills.length > 0
        ? `
    <section>
      <h2>Selected technical skills</h2>
      <div class="skills-grid">
        ${skills.filter(skill => skill.keywords.some(keyword => printSkills.has(keyword)))
          .map(
            (skill) => `
          <div class="skill-category">
            <div class="skill-category-title">${skill.name}</div>
            <div class="skill-keywords">${skill.keywords.filter(keyword => printSkills.has(keyword)).join(", ")}</div>
          </div>
        `,
          )
          .join("")}
      </div>
    </section>
    `
        : ""
    }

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
