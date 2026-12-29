import type { Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

export interface Problem {
  file: string;
  line: number;
  message: string;
}

interface RuleFile {
  appliesTo: string[];
  ids: Map<string, number>;
  problems: Problem[];
}

interface Line {
  text: string;
  number: number;
  isCode: boolean;
}

export const GROUPS = ['core', 'architectures', 'languages', 'frameworks', 'databases', 'tools'];

export const SECTIONS = [
  'Before reporting', 'Folder structure', 'Naming', 'Coding style', 'Models', 'Constraints', 'Errors', 'Parallel work',
  'Reliability', 'Security', 'Performance', 'Accessibility', 'Testing', 'Skip',
];

export const AUDIT_SECTIONS = ['Steps', 'Commands', 'Folder structure', 'Naming', 'Splitting logic', 'Repeated code', 'Report', 'Skip'];

const MAX_RULES = 60;
const MAX_WORDS = 1_200;
export const REVIEW = 'REVIEW.md';
export const AUDIT = 'AUDIT.md';
const GENERAL = 'general';
const EVERYTHING = 'everything';
const SKIP = 'Skip';
const SHORT_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RULE = /^- \*\*([^*]+)\*\*: \S/;
const LINK = /\[[^\]]*\]\([^)]*\)/;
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
 * Finds links, text a reader would not see, and code blocks that never end.
 *
 * @param file - The file's path, for the problems.
 * @param text - The file's content.
 * @returns The problems.
 */
function findUnsafeText(file: string, text: string): Problem[] {
  const { lines, unclosed } = readLines(text);
  const problems = lines.flatMap(({ text: content, number, isCode }) => [
    ...(INVISIBLE.test(content.replaceAll('\t', '')) ? [{ file, line: number, message: 'The line has an invisible character.' }] : []),
    ...(!isCode && isHtml(content) ? [{ file, line: number, message: 'HTML is not allowed, since it can hide text.' }] : []),
    ...(!isCode && LINK.test(removeCodeSpans(content)) ? [{ file, line: number, message: 'A link is not allowed, since each file must be complete.' }] : []),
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
 * @param allowed - The sections it may have.
 * @returns What it applies to, the line of each rule's id, and its problems.
 */
function parseRules(file: string, text: string, allowed: string[]): RuleFile {
  const problems: Problem[] = [];
  const report = (line: number, message: string) => problems.push({ file, line, message });
  const { lines } = readLines(text);

  const header = lines[0]?.text === '---' && lines[2]?.text === '---' ? /^for: (\S.*)$/.exec(lines[1]!.text)?.[1] : undefined;
  const names = header?.split(',').map((name) => name.trim()) ?? [];
  if (names.includes('')) report(2, 'A name between commas is missing.');
  const appliesTo = names.filter((name) => name);
  if (!header) report(1, 'The file must start with a header holding only "for: <technology>".');

  const sections = new Map<string, { line: number; count: number }>();
  const ids = new Map<string, number>();
  let rules = 0;
  let section: string | null = null;
  let titles = 0;
  for (const { text: content, number, isCode } of lines.slice(header ? 3 : 0)) {
    if (!content.trim()) continue;
    if (isCode) {
      if (!rules && FENCE.test(content)) report(number, 'A code block must come after a rule.');
      continue;
    }
    if (/^# \S/.test(content)) {
      titles += 1;
      continue;
    }
    if (content.startsWith('## ')) {
      section = content.slice(3).trim();
      if (!allowed.includes(section)) report(number, `Unknown section "${section}". CONTRIBUTING.md lists the sections.`);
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
    else if (ids.has(id)) report(number, `The id "${id}" is repeated.`);
    ids.set(id, number);
    rules += 1;
    const current = sections.get(section);
    if (current) current.count += 1;
  }

  if (titles !== 1) report(1, 'The file needs one title, such as "# RabbitMQ".');
  if (![...sections.keys()].some((name) => name !== SKIP)) report(1, 'The file has nothing to check, only things to skip.');
  for (const [name, { line, count }] of sections) {
    if (!count) report(line, `The section "${name}" has no rules.`);
  }
  if (rules > MAX_RULES) report(1, `The file has ${rules} rules. The most is ${MAX_RULES}.`);
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > MAX_WORDS) report(1, `The file has ${words} words. The most is ${MAX_WORDS}.`);
  return { appliesTo, ids, problems: [...findUnsafeText(file, text), ...problems] };
}

/**
 * Checks one technology's REVIEW.md, and its AUDIT.md if it has one.
 *
 * @param root - The folder that holds the groups.
 * @param folder - The technology's path in that folder.
 * @returns What it applies to and its problems.
 * @throws When a file cannot be read.
 */
async function checkTechnology(root: string, folder: string): Promise<{ appliesTo: string[]; problems: Problem[] }> {
  const problems: Problem[] = [];
  const texts = new Map<string, string>();
  for (const entry of await listEntries(join(root, folder))) {
    if (entry.isFile() && [REVIEW, AUDIT].includes(entry.name)) texts.set(entry.name, await readFile(join(root, folder, entry.name), 'utf8'));
    else problems.push({ file: `${folder}/${entry.name}`, line: 1, message: `Only ${REVIEW} and ${AUDIT} are allowed here.` });
  }
  const name = basename(folder);
  if (!SHORT_NAME.test(name)) problems.push({ file: folder, line: 1, message: 'The folder name must be lowercase words joined by hyphens.' });

  const file = `${folder}/${REVIEW}`;
  const text = texts.get(REVIEW);
  if (text === undefined) return { appliesTo: [], problems: [...problems, { file, line: 1, message: 'The file is missing.' }] };
  const review = parseRules(file, text, SECTIONS);
  problems.push(...review.problems);
  const isWrong = name === GENERAL ? review.appliesTo.some((target) => target !== EVERYTHING) : review.appliesTo.includes(EVERYTHING);
  if (isWrong) problems.push({ file, line: 2, message: `Only "${GENERAL}" applies to "${EVERYTHING}", and it applies to nothing else.` });

  const auditText = texts.get(AUDIT);
  if (auditText !== undefined) problems.push(...checkAudit(`${folder}/${AUDIT}`, auditText, review));
  return { appliesTo: review.appliesTo, problems };
}

/**
 * Checks an AUDIT.md, and that it fits the REVIEW.md beside it.
 *
 * @param file - The file's path, for the problems.
 * @param text - The file's content.
 * @param review - The REVIEW.md in the same folder.
 * @returns The problems.
 */
function checkAudit(file: string, text: string, review: RuleFile): Problem[] {
  const { appliesTo, ids, problems } = parseRules(file, text, AUDIT_SECTIONS);
  const isSame = appliesTo.join() === review.appliesTo.join();
  const repeated = [...ids].filter(([id]) => review.ids.has(id));
  return [
    ...problems,
    ...(appliesTo.length && !isSame ? [{ file, line: 2, message: `The names after "for" must be the same as in ${REVIEW}.` }] : []),
    ...repeated.map(([id, line]) => ({ file, line, message: `The id "${id}" is already used in ${REVIEW}.` })),
  ];
}

/**
 * Lists every technology's folder.
 *
 * @param root - The folder that holds the groups.
 * @returns The folders' paths in that folder, and a problem for anything unexpected.
 * @throws When a folder cannot be read.
 */
async function listTechnologies(root: string): Promise<{ folders: string[]; problems: Problem[] }> {
  const folders: string[] = [];
  const problems: Problem[] = [];
  for (const group of await listEntries(root)) {
    if (!group.isDirectory() || !GROUPS.includes(group.name)) {
      problems.push({ file: group.name, line: 1, message: 'Unknown group. CONTRIBUTING.md lists the groups.' });
      continue;
    }
    for (const entry of await listEntries(join(root, group.name))) {
      const path = `${group.name}/${entry.name}`;
      if (entry.isDirectory()) folders.push(path);
      else problems.push({ file: path, line: 1, message: 'Only folders are allowed here, one per technology.' });
    }
  }
  return { folders, problems };
}

/**
 * Checks the format of every technology's rules.
 *
 * @param root - The folder that holds the groups.
 * @returns The problems, or an empty list when all is well.
 * @throws When a folder or file cannot be read.
 */
export async function checkCollection(root: string): Promise<Problem[]> {
  const { folders, problems } = await listTechnologies(root);
  if (!folders.length && !problems.length) return [{ file: '.', line: 1, message: 'There are no rules here.' }];
  const names = new Map<string, string>();
  const owners = new Map<string, string>();
  for (const folder of folders) {
    const name = basename(folder);
    const used = names.get(name);
    if (used) problems.push({ file: folder, line: 1, message: `The name "${name}" is already used by "${used}".` });
    else names.set(name, folder);

    const { appliesTo, problems: found } = await checkTechnology(root, folder);
    problems.push(...found);
    for (const target of appliesTo) {
      const owner = owners.get(target.toLowerCase());
      if (!owner) owners.set(target.toLowerCase(), folder);
      else problems.push({ file: `${folder}/${REVIEW}`, line: 2, message: owner === folder ? `"${target}" is named twice.` : `"${target}" already has rules in "${owner}".` });
    }
  }
  return problems;
}
