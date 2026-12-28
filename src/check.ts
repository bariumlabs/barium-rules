import type { Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface Problem {
  file: string;
  line: number;
  message: string;
}

interface Rule {
  id: string;
  line: number;
  needsExample: boolean;
}

interface Review {
  appliesTo: string | null;
  rules: Rule[];
  problems: Problem[];
}

interface Line {
  text: string;
  number: number;
  isCode: boolean;
}

const MAX_RULES = 15;
const MAX_WORDS = 400;
const REVIEW = 'REVIEW.md';
const EXAMPLES = 'examples.md';
const GENERAL = 'general';
const EVERYTHING = 'everything';
const SKIP = 'Skip';
const REQUIRED_SECTION = 'Always check';
const SECTIONS = [REQUIRED_SECTION, 'Only when it applies', SKIP];
const SHORT_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RULE = /^- \*\*([^*]+)\*\*: \S/;
const LINK = /\[[^\]]*\]\(([^)]*)\)/g;
const HTML = /<[a-z!/?]/i;
const INVISIBLE = /[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/u;
const FENCE = /^(`{3,}|~{3,})/;
const PLAIN_FENCE = /^(`{3,}|~{3,})[\w-]*\s*$/;
const LINK_DEFINITION = /^\s*\[[^\]]+\]:/;

const isHtml = (text: string) => text.includes('<!--') || HTML.test(removeCodeSpans(text));

const removeCodeSpans = (text: string) => text.replace(/`[^`]*`/g, '');

/**
 * Lists a folder in name order, without the files macOS adds.
 *
 * @param path - The folder's path.
 * @returns The entries.
 * @throws When the folder cannot be read.
 */
async function listEntries(path: string): Promise<Dirent[]> {
  const entries = await readdir(path, { withFileTypes: true });
  return entries.filter((entry) => entry.name !== '.DS_Store').sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Splits text into numbered lines, marking those in code blocks.
 *
 * @param text - The text.
 * @returns The lines, and the line of a code block that never ends, if any.
 */
function readLines(text: string): { lines: Line[]; unclosed: number | null } {
  let fence: { mark: string; line: number } | null = null;
  const lines = text.split(/\r?\n/).map((content, index) => {
    const number = index + 1;
    if (fence) {
      if (content.trimEnd() === fence.mark) fence = null;
      return { text: content, number, isCode: true };
    }
    const mark = FENCE.exec(content)?.[1];
    if (mark) fence = { mark, line: number };
    return { text: content, number, isCode: mark !== undefined };
  });
  return { lines, unclosed: (fence as { line: number } | null)?.line ?? null };
}

/**
 * Finds text a reader would not see, and code blocks that never end.
 *
 * @param file - The file's path, for the problems.
 * @param text - The file's content.
 * @returns The problems.
 */
function findHiddenText(file: string, text: string): Problem[] {
  const { lines, unclosed } = readLines(text);
  const problems = lines.flatMap(({ text: content, number, isCode }) => [
    ...(INVISIBLE.test(content.replaceAll('\t', '')) ? [{ file, line: number, message: 'The line has an invisible character.' }] : []),
    ...(!isCode && isHtml(content) ? [{ file, line: number, message: 'HTML is not allowed, since it can hide text.' }] : []),
    ...(!isCode && LINK_DEFINITION.test(content) ? [{ file, line: number, message: 'A link definition is not allowed, since it can hide text.' }] : []),
    ...(isCode && FENCE.test(content) && !PLAIN_FENCE.test(content) ? [{ file, line: number, message: 'A code block may name only its language, since the rest is hidden.' }] : []),
  ]);
  return unclosed === null ? problems : [...problems, { file, line: unclosed, message: 'The code block never ends.' }];
}

/**
 * Reads a REVIEW.md and checks its header, sections, rules and size.
 *
 * @param file - The file's path, for the problems.
 * @param text - The file's content.
 * @returns What it applies to, its rules and its problems.
 */
function parseReview(file: string, text: string): Review {
  const problems: Problem[] = [];
  const report = (line: number, message: string) => problems.push({ file, line, message });
  const { lines } = readLines(text);

  const appliesTo = lines[0]?.text === '---' && lines[2]?.text === '---' ? /^applies_to: (\S.*)$/.exec(lines[1]!.text)?.[1]?.trim() ?? null : null;
  if (!appliesTo) report(1, 'The file must start with a header holding only "applies_to: <technology>".');

  const sections = new Map<string, { line: number; count: number }>();
  const rules: Rule[] = [];
  let section: string | null = null;
  let titles = 0;
  for (const { text: content, number } of lines.slice(appliesTo ? 3 : 0)) {
    if (!content.trim()) continue;
    if (/^# \S/.test(content)) {
      titles += 1;
      continue;
    }
    if (content.startsWith('## ')) {
      section = content.slice(3).trim();
      if (!SECTIONS.includes(section)) report(number, `Unknown section "${section}". Use "Always check", "Only when it applies" or "Skip".`);
      else if (sections.has(section)) report(number, `The section "${section}" is repeated.`);
      else sections.set(section, { line: number, count: 0 });
      continue;
    }
    const id = RULE.exec(content)?.[1];
    if (!id || !section) {
      report(number, 'Only headings and rules are allowed. Write a rule as "- **short-id**: What to check.".');
      continue;
    }
    if (!SHORT_NAME.test(id)) report(number, `The id "${id}" must be lowercase words joined by hyphens.`);
    else if (rules.some((rule) => rule.id === id)) report(number, `The id "${id}" is repeated.`);
    rules.push({ id, line: number, needsExample: section !== SKIP });
    const current = sections.get(section);
    if (current) current.count += 1;
  }

  if (titles !== 1) report(1, 'The file needs one title, such as "# RabbitMQ".');
  if (!sections.has(REQUIRED_SECTION)) report(1, `The section "${REQUIRED_SECTION}" is missing.`);
  for (const [name, { line, count }] of sections) {
    if (!count) report(line, `The section "${name}" has no rules.`);
  }
  if (rules.length > MAX_RULES) report(1, `The file has ${rules.length} rules. The most is ${MAX_RULES}.`);
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > MAX_WORDS) report(1, `The file has ${words} words. The most is ${MAX_WORDS}.`);
  return { appliesTo, rules, problems };
}

/**
 * Checks that an example has code to catch, then code to leave alone.
 *
 * @param lines - The lines under the example's heading.
 * @returns True when it has both.
 */
function hasBothParts(lines: Line[]): boolean {
  const parts: { label: string; code: number }[] = [];
  for (const { text, isCode } of lines) {
    if (!text.trim()) continue;
    if (!isCode) parts.push({ label: text.trim(), code: 0 });
    else if (parts.length && !FENCE.test(text)) parts.at(-1)!.code += 1;
  }
  return parts.length === 2 && parts[0]!.label === 'Catch:' && parts[1]!.label === 'Leave alone:' && parts.every((part) => part.code > 0);
}

/**
 * Checks that rules and examples match, and that each example is complete.
 *
 * @param folder - The technology's folder name, for the problems.
 * @param text - The content of the examples file.
 * @param rules - The technology's rules.
 * @returns The problems.
 */
function checkExamples(folder: string, text: string, rules: Rule[]): Problem[] {
  const file = `${folder}/${EXAMPLES}`;
  const { lines } = readLines(text);
  const headings = lines.filter((line) => !line.isCode && line.text.startsWith('## '));
  const seen = new Set<string>();
  const problems = headings.flatMap(({ text: heading, number }, index) => {
    const id = heading.slice(3).trim();
    const messages: string[] = [];
    if (!rules.some((rule) => rule.id === id)) messages.push(`No rule has the id "${id}".`);
    if (seen.has(id)) messages.push(`The example "${id}" is repeated.`);
    if (!hasBothParts(lines.slice(number, (headings[index + 1]?.number ?? lines.length + 1) - 1))) {
      messages.push(`The example "${id}" needs "Catch:" and then "Leave alone:", each followed by a code block.`);
    }
    seen.add(id);
    return messages.map((message) => ({ file, line: number, message }));
  });
  const missing = rules.filter((rule) => rule.needsExample && !seen.has(rule.id));
  return [...problems, ...missing.map(({ id, line }) => ({ file: `${folder}/${REVIEW}`, line, message: `The rule "${id}" has no example.` }))];
}

/**
 * Checks that every link names a file in the same folder, and that every detail file is linked.
 *
 * @param folder - The technology's folder name, for the problems.
 * @param texts - The content of each markdown file, by name.
 * @returns The problems.
 */
function checkLinks(folder: string, texts: Map<string, string>): Problem[] {
  const problems: Problem[] = [];
  const linked = new Set<string>();
  for (const [name, text] of texts) {
    for (const { text: content, number, isCode } of readLines(text).lines) {
      if (isCode) continue;
      for (const [, target = ''] of removeCodeSpans(content).matchAll(LINK)) {
        if (name === REVIEW) linked.add(target);
        const message = !/^[\w-]+\.md$/.test(target) ? `The link "${target}" must name a markdown file in the same folder.`
          : target === EXAMPLES ? 'The examples are never sent in a review, so do not link to them.'
            : !texts.has(target) ? `The link "${target}" leads nowhere.` : null;
        if (message) problems.push({ file: `${folder}/${name}`, line: number, message });
      }
    }
  }
  const unlinked = [...texts.keys()].filter((name) => name !== REVIEW && name !== EXAMPLES && !linked.has(name));
  return [...problems, ...unlinked.map((name) => ({ file: `${folder}/${name}`, line: 1, message: `${REVIEW} does not link to this file.` }))];
}

/**
 * Checks one technology's folder.
 *
 * @param root - The folder that holds every technology.
 * @param folder - The technology's folder name.
 * @returns The technology it applies to and the problems.
 * @throws When a file cannot be read.
 */
async function checkTechnology(root: string, folder: string): Promise<{ appliesTo: string | null; problems: Problem[] }> {
  const problems: Problem[] = [];
  const report = (file: string, message: string, line = 1) => problems.push({ file, line, message });
  if (!SHORT_NAME.test(folder)) report(folder, 'The folder name must be lowercase words joined by hyphens.');

  const texts = new Map<string, string>();
  for (const entry of await listEntries(join(root, folder))) {
    if (entry.isFile() && entry.name.endsWith('.md')) texts.set(entry.name, await readFile(join(root, folder, entry.name), 'utf8'));
    else report(`${folder}/${entry.name}`, 'Only markdown files are allowed here.');
  }
  for (const [name, text] of texts) problems.push(...findHiddenText(`${folder}/${name}`, text));
  problems.push(...checkLinks(folder, texts));

  const [reviewText, examplesText] = [texts.get(REVIEW), texts.get(EXAMPLES)];
  if (reviewText === undefined) report(`${folder}/${REVIEW}`, 'The file is missing.');
  if (examplesText === undefined) report(`${folder}/${EXAMPLES}`, 'The file is missing.');
  if (reviewText === undefined) return { appliesTo: null, problems };

  const review = parseReview(`${folder}/${REVIEW}`, reviewText);
  problems.push(...review.problems);
  if (examplesText !== undefined) problems.push(...checkExamples(folder, examplesText, review.rules));
  if (review.appliesTo && (folder === GENERAL) !== (review.appliesTo === EVERYTHING)) {
    report(`${folder}/${REVIEW}`, `Only "${GENERAL}" applies to "${EVERYTHING}", and it applies to nothing else.`, 2);
  }
  return { appliesTo: review.appliesTo, problems };
}

/**
 * Checks the format of every technology's rules.
 *
 * @param root - The folder that holds a folder per technology.
 * @returns The problems, or an empty list when all is well.
 * @throws When the folder or a file cannot be read.
 */
export async function checkCollection(root: string): Promise<Problem[]> {
  const entries = await listEntries(root);
  if (!entries.length) return [{ file: '.', line: 1, message: 'There are no rules here.' }];
  const problems: Problem[] = [];
  const owners = new Map<string, string>();
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      problems.push({ file: entry.name, line: 1, message: 'Only folders are allowed here, one per technology.' });
      continue;
    }
    const { appliesTo, problems: found } = await checkTechnology(root, entry.name);
    problems.push(...found);
    if (!appliesTo) continue;
    const owner = owners.get(appliesTo.toLowerCase());
    if (owner) problems.push({ file: `${entry.name}/${REVIEW}`, line: 2, message: `"${appliesTo}" already has rules in "${owner}".` });
    else owners.set(appliesTo.toLowerCase(), entry.name);
  }
  return problems;
}
