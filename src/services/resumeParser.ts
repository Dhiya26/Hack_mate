import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AcademicYear,
  DEPARTMENT_OPTIONS,
  ExtractedResumeData,
  UserProfileExperience,
  UserProfileProject
} from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const KNOWN_PROGRAMMING_LANGUAGES = [
  'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C#', 'C', 'Go', 'Golang',
  'Rust', 'Kotlin', 'Swift', 'Dart', 'PHP', 'Ruby', 'Scala', 'R', 'MATLAB',
  'SQL', 'HTML', 'CSS', 'Shell', 'Bash', 'Verilog', 'VHDL', 'Solidity', 'Assembly'
];

const DEPARTMENT_ALIASES: Array<{ match: RegExp; value: typeof DEPARTMENT_OPTIONS[number] }> = [
  { match: /\b(b\.?\s*tech|bachelor)?\s*(in\s+)?artificial intelligence\s*(and|&)\s*data science\b|\bai\s*&\s*ds\b|\baids\b/i, value: 'B.Tech Artificial Intelligence and Data Science' },
  { match: /\bvlsi\b/i, value: 'B.Tech Electronics Engineering (VLSI Design & Technology)' },
  { match: /\brobotics\s*(and|&)\s*artificial intelligence\b|\brobotics\s*&\s*ai\b/i, value: 'BE Robotics and Artificial Intelligence' },
  { match: /\bcomputer science\b|\bcse\b|\bsoftware engineering\b|\binformation technology\b/i, value: 'BE Computer Science and Engineering' },
  { match: /\belectronics\s*(and|&)\s*communication\b|\bece\b/i, value: 'BE Electronics and Communication Engineering' },
  { match: /\belectrical\s*(and|&)\s*electronics\b|\beee\b/i, value: 'BE Electrical and Electronics Engineering' },
  { match: /\binstrumentation\s*(and|&)\s*control\b|\bice\b/i, value: 'BE Instrumentation and Control Engineering' },
  { match: /\bmechanical\b|\bmech\b/i, value: 'BE Mechanical Engineering' },
  { match: /\bcivil\b/i, value: 'BE Civil Engineering' },
];

type SectionKey =
  | 'summary'
  | 'education'
  | 'skills'
  | 'languages'
  | 'projects'
  | 'internships'
  | 'experience'
  | 'certifications'
  | 'achievements'
  | 'other';

const SECTION_PATTERNS: Array<{ key: SectionKey; regex: RegExp }> = [
  { key: 'languages', regex: /^(programming languages?|coding languages?|languages known)$/i },
  { key: 'skills', regex: /^(technical skills?|skills?|core competencies|technologies|tools\s*(&|and)\s*technologies|tech stack|skills\s*(&|and)\s*tools|skills\s*(&|and)\s*expertise)$/i },
  { key: 'projects', regex: /^(projects?|academic projects?|key projects?|personal projects?|selected projects?|hackathon projects?|notable projects?)$/i },
  { key: 'internships', regex: /^(internships?|internship experience|industrial training)$/i },
  { key: 'experience', regex: /^(experience|work experience|professional experience|employment|employment history|technical experience|positions? of responsibility|leadership)$/i },
  { key: 'certifications', regex: /^(certifications?|certificates?|licenses?\s*(&|and)\s*certifications?|courses?\s*(&|and)\s*certifications?|online courses?)$/i },
  { key: 'achievements', regex: /^(achievements?|honors?\s*(&|and)\s*awards?|awards?|accomplishments?|recognitions?|competitions?|hackathons?)$/i },
  { key: 'education', regex: /^(education|academic background|academics?|qualifications?)$/i },
  { key: 'summary', regex: /^(summary|profile|objective|career objective|about me|about|professional summary)$/i },
  { key: 'other', regex: /^(references?|hobbies|interests|publications?|extracurriculars?|activities|volunteer(ing)?|declaration|languages)$/i },
];

function cleanHeading(line: string): string {
  return line
    .replace(/^[\s•▪●◦\-*#|:]+/, '')
    .replace(/[\s|:]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectSection(line: string): SectionKey | null {
  const cleaned = cleanHeading(line);
  if (!cleaned || cleaned.length > 48) return null;
  for (const { key, regex } of SECTION_PATTERNS) {
    if (regex.test(cleaned)) {
      return key;
    }
  }
  return null;
}

function splitSections(lines: string[]): Record<SectionKey, string[]> {
  const sections: Record<SectionKey, string[]> = {
    summary: [],
    education: [],
    skills: [],
    languages: [],
    projects: [],
    internships: [],
    experience: [],
    certifications: [],
    achievements: [],
    other: [],
  };

  let current: SectionKey = 'other';
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const detected = detectSection(line);
    if (detected) {
      current = detected;
      continue;
    }
    sections[current].push(line);
  }

  return sections;
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/[),.;]+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.replace(/^[\s•▪●◦\-*]+/, '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function tokenizeSkillList(lines: string[]): string[] {
  const collected: string[] = [];
  for (const line of lines) {
    // Strip leading category labels like "Frameworks: React, Node.js"
    const withoutLabel = line.replace(/^[A-Za-z0-9\s/&+-]{2,30}:\s*/, '');
    const parts = withoutLabel
      .split(/[,•▪●◦|;/]+/)
      .map(p => p.trim().replace(/^\(|\)$/g, ''))
      .filter(p => p.length > 0 && p.length <= 42);
    collected.push(...parts);
  }
  return uniqueStrings(collected);
}

function extractProgrammingLanguages(lines: string[], fullText: string): string[] {
  const found: string[] = [];
  const source = lines.length > 0 ? lines.join(' , ') : fullText;

  for (const lang of KNOWN_PROGRAMMING_LANGUAGES) {
    const escaped = lang.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // Match standalone token (special handling for C, C++, C#, R)
    let regex: RegExp;
    if (lang === 'C') {
      regex = /(?:^|[\s,;|/(])C(?=$|[\s,;|/)])/;
    } else if (lang === 'R') {
      regex = /(?:^|[\s,;|/(])R(?=$|[\s,;|/)])/;
    } else if (lang === 'C++' || lang === 'C#') {
      regex = new RegExp(`(?:^|[\\s,;|/(])${escaped}(?=$|[\\s,;|/)])`, 'i');
    } else {
      regex = new RegExp(`\\b${escaped}\\b`, 'i');
    }
    if (regex.test(source)) {
      found.push(lang === 'Golang' ? 'Go' : lang);
    }
  }

  return uniqueStrings(found);
}

function extractFullName(headerLines: string[], email: string | null): string | null {
  for (const raw of headerLines.slice(0, 6)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.length < 3 || line.length > 48) continue;
    if (email && line.toLowerCase().includes(email.toLowerCase())) continue;
    if (/[@:/\\|0-9]/.test(line)) continue;
    if (/^(resume|curriculum vitae|cv|portfolio|profile)$/i.test(line)) continue;
    if (detectSection(line)) continue;

    // Require 1 to 4 alphabetical words
    const words = line.split(/\s+/);
    if (words.length >= 1 && words.length <= 4 && words.every(w => /^[A-Za-z][A-Za-z.'-]*$/.test(w))) {
      // Convert ALL CAPS name to Title Case cleanly
      if (line === line.toUpperCase() && line.length > 3) {
        return words
          .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(' ');
      }
      return line;
    }
  }
  return null;
}

function extractDepartment(text: string): string | null {
  for (const option of DEPARTMENT_OPTIONS) {
    if (text.toLowerCase().includes(option.toLowerCase())) {
      return option;
    }
  }
  for (const alias of DEPARTMENT_ALIASES) {
    if (alias.match.test(text)) {
      return alias.value;
    }
  }
  return null;
}

function extractAcademicYear(text: string): AcademicYear | null {
  if (/\b(1st|first)\s*year\b|\bfreshman\b|\byear\s*[:\-]?\s*(i|1)\b/i.test(text)) return '1st Year';
  if (/\b(2nd|second)\s*year\b|\bsophomore\b|\byear\s*[:\-]?\s*(ii|2)\b/i.test(text)) return '2nd Year';
  if (/\b(3rd|third)\s*year\b|\bjunior\b|\byear\s*[:\-]?\s*(iii|3)\b/i.test(text)) return '3rd Year';
  if (/\b(4th|fourth|final)\s*year\b|\bsenior\b|\byear\s*[:\-]?\s*(iv|4)\b/i.test(text)) return '4th Year';

  // Infer from graduation year range like "2024 - 2028" when present
  const rangeMatch = text.match(/\b(202[2-9])\s*[-–—to]+\s*(202[5-9]|203[0-2])\b/i);
  if (rangeMatch) {
    const startYear = Number(rangeMatch[1]);
    const currentYear = new Date().getFullYear();
    const diff = currentYear - startYear;
    if (diff <= 0) return '1st Year';
    if (diff === 1) return '2nd Year';
    if (diff === 2) return '3rd Year';
    if (diff === 3) return '4th Year';
  }

  return null;
}

function isBulletLine(line: string): boolean {
  return /^[•▪●◦\-*]\s+/.test(line.trim());
}

function extractProjects(lines: string[]): UserProfileProject[] {
  const projects: UserProfileProject[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.length < 3) continue;
    if (isBulletLine(line)) continue;
    if (/^(https?:\/\/|github\.com|tech stack|technologies|tools)/i.test(line)) continue;

    // Common resume header format: "Project Name | Role" or "Project Name - Role"
    const parts = line.split(/\s*[|–—]\s*/).map(p => p.trim()).filter(Boolean);
    const projectName = parts[0]?.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!projectName || projectName.length < 3 || projectName.length > 90) continue;
    // Skip sentence-like description lines
    if (projectName.endsWith('.') && projectName.split(/\s+/).length > 7) continue;

    const role = parts[1] && parts[1].length <= 50 && !/\d{4}/.test(parts[1])
      ? parts[1]
      : 'Contributor';

    const won = /\b(winner|won|1st place|first place|2nd place|3rd place|runner[- ]up)\b/i.test(line);
    const competitionMatch = line.match(/\b(hackathon|hack|ideathon|sih|smart india|summit|competition|challenge)\b[^|•,]*/i);

    projects.push({
      id: `proj-resume-${Date.now()}-${projects.length}`,
      projectName,
      role,
      competitionName: competitionMatch ? competitionMatch[0].trim() : '',
      participated: Boolean(competitionMatch || won),
      won,
      winningPosition: won ? 1 : null
    });

    if (projects.length >= 8) break;
  }

  return projects;
}

function extractExperiences(lines: string[], prefix: string): UserProfileExperience[] {
  const experiences: UserProfileExperience[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.length < 4) continue;
    if (isBulletLine(line)) continue;
    if (/^(https?:\/\/)/i.test(line)) continue;

    // Skip lines that look like pure date ranges
    if (/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})/i.test(line) && line.length < 28) continue;

    const sepParts = line
      .split(/\s*[|–—]\s*|\s+at\s+/i)
      .map(p => p.trim())
      .filter(Boolean);

    if (sepParts.length >= 2) {
      const role = sepParts[0].slice(0, 70);
      const association = sepParts[1]
        .replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}.*/i, '')
        .replace(/\b\d{4}\s*[-–—].*/, '')
        .trim()
        .slice(0, 80);

      if (role && association) {
        experiences.push({
          id: `${prefix}-${Date.now()}-${experiences.length}`,
          role,
          association
        });
      }
    } else if (line.length <= 75 && !line.endsWith('.')) {
      experiences.push({
        id: `${prefix}-${Date.now()}-${experiences.length}`,
        role: line,
        association: prefix === 'intern' ? 'Internship' : 'Organization'
      });
    }

    if (experiences.length >= 8) break;
  }

  return experiences;
}

function extractListEntries(lines: string[]): string[] {
  return uniqueStrings(
    lines
      .map(l => l.replace(/^[\s•▪●◦\-*]+/, '').trim())
      .filter(l => l.length >= 3 && l.length <= 160)
  ).slice(0, 12);
}

/**
 * Extracts raw text lines from a PDF file using pdfjs-dist, preserving visual line ordering.
 */
export async function extractPdfTextLines(file: File): Promise<string[]> {
  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const allLines: string[] = [];

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    // Group text items by rounded Y coordinate to reconstruct visual lines
    const rows = new Map<number, Array<{ x: number; str: string }>>();
    for (const item of content.items as any[]) {
      if (!item || typeof item.str !== 'string') continue;
      const text = item.str.trim();
      if (!text) continue;
      const y = Math.round((item.transform?.[5] ?? 0) / 3) * 3;
      const x = item.transform?.[4] ?? 0;
      const bucket = rows.get(y) || [];
      bucket.push({ x, str: text });
      rows.set(y, bucket);
    }

    const sortedYs = Array.from(rows.keys()).sort((a, b) => b - a);
    for (const y of sortedYs) {
      const items = (rows.get(y) || []).sort((a, b) => a.x - b.x);
      const line = items.map(i => i.str).join(' ').replace(/\s+/g, ' ').trim();
      if (line) allLines.push(line);
    }
  }

  return allLines;
}

/**
 * Parses a PDF resume into structured HackMate profile fields without fabricating missing data.
 */
export async function parseResumePdf(file: File): Promise<ExtractedResumeData> {
  const lines = await extractPdfTextLines(file);
  const fullText = lines.join('\n');

  const emailMatch = fullText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  const email = emailMatch ? emailMatch[0].trim() : null;

  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)\d{3,5}[\s.-]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0].trim() : null;

  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9._%-]+\/?/i);
  const linkedinUrl = linkedinMatch ? normalizeUrl(linkedinMatch[0]) : null;

  const githubMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_-]+\/?/i);
  const githubUrl = githubMatch ? normalizeUrl(githubMatch[0]) : null;

  const sections = splitSections(lines);
  const firstSectionIndex = lines.findIndex(l => detectSection(l) !== null);
  const headerLines = firstSectionIndex >= 0 ? lines.slice(0, firstSectionIndex) : lines.slice(0, 8);

  const fullName = extractFullName(headerLines, email);
  const department = extractDepartment(sections.education.join(' ') + '\n' + headerLines.join(' ') + '\n' + fullText);
  const academicYear = extractAcademicYear(sections.education.join(' ') + '\n' + fullText);

  const education = sections.education.length > 0
    ? sections.education.join('\n').trim()
    : null;

  const programmingLanguages = extractProgrammingLanguages(sections.languages, fullText);
  const rawSkills = tokenizeSkillList(sections.skills);
  const technicalSkills = uniqueStrings(
    rawSkills.filter(s => !programmingLanguages.some(l => l.toLowerCase() === s.toLowerCase()))
  );

  const projects = extractProjects(sections.projects);
  const internships = extractExperiences(sections.internships, 'intern');
  const workExperience = extractExperiences(sections.experience, 'exp');
  const certifications = extractListEntries(sections.certifications);
  const achievements = extractListEntries(sections.achievements);

  return {
    fullName,
    email,
    phone,
    department,
    academicYear,
    technicalSkills,
    programmingLanguages,
    projects,
    internships,
    workExperience,
    certifications,
    achievements,
    education,
    linkedinUrl,
    githubUrl
  };
}
