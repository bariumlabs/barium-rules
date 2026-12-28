import type { Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface Problem {
  file: string;
  line: number;
  message: string;
}

interface Review {
  appliesTo: string[];
  problems: Problem[];
}

interface Line {
  text: string;
  number: number;
  isCode: boolean;
}

export const SECTIONS = [
  'Before reporting', 'Folder structure', 'Naming', 'Coding style', 'Models', 'Constraints', 'Errors', 'Parallel work',
  'Reliability', 'Security', 'Performance', 'Accessibility', 'Testing', 'Skip',
];

const MAX_RULES = 60;
const MAX_WORDS = 1_200;
const REVIEW = 'REVIEW.md';
const GENERAL = 'general';
const EVERYTHING = 'everything';
const ARCHITECTURE = 'architecture';
const SKIP = 'Skip';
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
 * Reads a file of rules and checks its header, sections, rules and size.
 *
 * @param file - The file's path, for the problems.
 * @param text - The file's content.
 * @returns What it applies to and its problems.
 */
function parseReview(file: string, text: string): Review {
  const problems: Problem[] = [];
  const report = (line: number, message: string) => problems.push({ file, line, message });
  const { lines } = readLines(text);

  const header = lines[0]?.text === '---' && lines[2]?.text === '---' ? /^for: (\S.*)$/.exec(lines[1]!.text)?.[1] : undefined;
  const names = header?.split(',').map((name) => name.trim()) ?? [];
  if (names.includes('')) report(2, 'A name between commas is missing.');
  const appliesTo = names.filter((name) => name);
  if (!header) report(1, 'The file must start with a header holding only "for: <technology>".');

  const sections = new Map<string, { line: number; count: number }>();
  const ids: string[] = [];
  let section: string | null = null;
  let titles = 0;
  for (const { text: content, number, isCode } of lines.slice(header ? 3 : 0)) {
    if (!content.trim()) continue;
    if (isCode) {
      if (!ids.length && FENCE.test(content)) report(number, 'A code block must come after a rule.');
      continue;
    }
    if (/^# \S/.test(content)) {
      titles += 1;
      continue;
    }
    if (content.startsWith('## ')) {
      section = content.slice(3).trim();
      if (!SECTIONS.includes(section)) report(number, `Unknown section "${section}". CONTRIBUTING.md lists the sections.`);
      else if (sections.has(section)) report(number, `The section "${section}" is repeated.`);
      else sections.set(section, { line: number, count: 0 });
      continue;
    }
    const id = RULE.exec(content)?.[1];
    if (!id || !section) {
      report(number, 'Only headings, rules and code blocks are allowed. Write a rule as "- **short-id**: What to check.".');
      continue;
    }
    if (!SHORT_NAME.test(id)) report(number, `The id "${id}" must be lowercase words joined by hyphens.`);
    else if (ids.includes(id)) report(number, `The id "${id}" is repeated.`);
    ids.push(id);
    const current = sections.get(section);
    if (current) current.count += 1;
  }

  if (titles !== 1) report(1, 'The file needs one title, such as "# RabbitMQ".');
  if (![...sections.keys()].some((name) => name !== SKIP)) report(1, 'The file has nothing to check, only things to skip.');
  for (const [name, { line, count }] of sections) {
    if (!count) report(line, `The section "${name}" has no rules.`);
  }
  if (ids.length > MAX_RULES) report(1, `The file has ${ids.length} rules. The most is ${MAX_RULES}.`);
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > MAX_WORDS) report(1, `The file has ${words} words. The most is ${MAX_WORDS}.`);
  return { appliesTo, problems };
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
          : !texts.has(target) ? `The link "${target}" leads nowhere.` : null;
        if (message) problems.push({ file: `${folder}/${name}`, line: number, message });
      }
    }
  }
  const unlinked = [...texts.keys()].filter((name) => name !== REVIEW && !linked.has(name));
  return [...problems, ...unlinked.map((name) => ({ file: `${folder}/${name}`, line: 1, message: `${REVIEW} does not link to this file.` }))];
}

/**
 * Checks one technology's folder.
 *
 * @param root - The folder that holds every technology.
 * @param folder - The technology's folder name.
 * @returns The technologies it applies to and the problems.
 * @throws When a file cannot be read.
 */
async function checkTechnology(root: string, folder: string): Promise<Review> {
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

  const text = texts.get(REVIEW);
  if (text === undefined) {
    report(`${folder}/${REVIEW}`, 'The file is missing.');
    return { appliesTo: [], problems };
  }

  const review = parseReview(`${folder}/${REVIEW}`, text);
  problems.push(...review.problems);
  const kinds = folder === ARCHITECTURE ? [...texts].filter(([name]) => name !== REVIEW).map(([name, kind]) => parseReview(`${folder}/${name}`, kind)) : [];
  problems.push(...kinds.flatMap((kind) => kind.problems));
  const appliesTo = [review, ...kinds].flatMap((file) => file.appliesTo);
  const isWrong = folder === GENERAL ? appliesTo.some((name) => name !== EVERYTHING) : appliesTo.includes(EVERYTHING);
  if (isWrong) {
    report(`${folder}/${REVIEW}`, `Only "${GENERAL}" applies to "${EVERYTHING}", and it applies to nothing else.`, 2);
  }
  return { appliesTo, problems };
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
    for (const name of appliesTo) {
      const owner = owners.get(name.toLowerCase());
      if (!owner) owners.set(name.toLowerCase(), entry.name);
      else problems.push({ file: `${entry.name}/${REVIEW}`, line: 2, message: owner === entry.name ? `"${name}" is named twice.` : `"${name}" already has rules in "${owner}".` });
    }
  }
  return problems;
}
