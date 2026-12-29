import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { AUDIT, checkCollection, REVIEW } from './check.ts';

const FORMAT = 1;
const RULES = 'rules';
const OUTPUT = 'dist';
const FILE = 'rules.json';
const FULL_COMMIT = /^[0-9a-f]{40}$/;

/**
 * Reads every file of rules.
 *
 * @param root - The folder that holds the groups.
 * @returns Each file's path in that folder, with its content, in the same order on every computer.
 */
async function readRules(root: string): Promise<Record<string, string>> {
  const paths = (await readdir(root, { recursive: true })).filter((path) => [REVIEW, AUDIT].includes(basename(path))).sort();
  const files = await Promise.all(paths.map(async (path) => [path.replaceAll('\\', '/'), await readFile(join(root, path), 'utf8')]));
  return Object.fromEntries(files);
}

/**
 * Writes the rules as one file, with its checksum beside it.
 *
 * @param tag - The release's tag.
 * @param commit - The commit it is built from.
 * @throws When the tag, the commit or a rule is wrong. Nothing is written then.
 */
async function writeRelease(tag: string, commit: string): Promise<void> {
  const { version } = JSON.parse(await readFile('package.json', 'utf8')) as { version: string };
  if (tag !== `v${version}`) throw new Error(`The tag must be v${version}, the version in package.json.`);
  if (!FULL_COMMIT.test(commit)) throw new Error('Give all 40 characters of the commit.');
  const [problem] = await checkCollection(RULES);
  if (problem) throw new Error(`${join(RULES, problem.file)}:${problem.line} ${problem.message}`);

  const content = { format: FORMAT, version, commit, license: await readFile('LICENSE', 'utf8'), files: await readRules(RULES) };
  const text = `${JSON.stringify(content, null, 2)}\n`;
  const checksum = createHash('sha256').update(text).digest('hex');
  await mkdir(OUTPUT, { recursive: true });
  await writeFile(join(OUTPUT, FILE), text);
  await writeFile(join(OUTPUT, `${FILE}.sha256`), `${checksum}  ${FILE}\n`);
}

try {
  await writeRelease(process.argv[2] ?? '', process.argv[3] ?? '');
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
