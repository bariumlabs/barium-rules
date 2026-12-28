import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { checkCollection } from './check.ts';

const root = process.argv[2] ?? 'rules';

if (!(await stat(root).catch(() => null))?.isDirectory()) {
  console.error(`There is no folder at ${root}.`);
  process.exitCode = 1;
} else {
  const problems = await checkCollection(root);
  for (const { file, line, message } of problems) console.log(`${join(root, file)}:${line} ${message}`);
  console.log(problems.length ? `\n${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} found.` : 'All rules are well formed.');
  if (problems.length) process.exitCode = 1;
}
