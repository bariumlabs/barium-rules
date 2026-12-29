import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';

const SCRIPT = join(import.meta.dirname, '..', 'src', 'release.ts');
const COMMIT = 'a'.repeat(40);
const REVIEW = '---\nfor: RabbitMQ\n---\n# RabbitMQ\n\n## Errors\n- **ack-after-work**: Acknowledge after the wörk is saved.\n';

/**
 * Writes a small project to a temporary folder, removed when the test ends.
 *
 * @param t - The running test.
 * @param review - The content of its one file of rules.
 * @returns The folder's path.
 */
async function writeProject(t: TestContext, review = REVIEW): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'barium-rules-release-'));
  t.after(() => rm(root, { recursive: true }));
  const files = {
    'package.json': '{ "version": "1.2.3" }',
    LICENSE: 'MIT License\n',
    'rules/.DS_Store': 'x',
    'rules/tools/rabbitmq/REVIEW.md': review,
  };
  for (const [path, text] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return root;
}

const release = (cwd: string, ...args: string[]) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf8' });

test('writes the rules as one file, with a checksum that matches', async (t) => {
  const root = await writeProject(t);
  const { status, stderr } = release(root, 'v1.2.3', COMMIT);
  assert.equal(status, 0, stderr);

  const text = await readFile(join(root, 'dist', 'rules.json'), 'utf8');
  assert.deepEqual(JSON.parse(text), {
    format: 1,
    version: '1.2.3',
    commit: COMMIT,
    license: 'MIT License\n',
    files: { 'tools/rabbitmq/REVIEW.md': REVIEW },
  });
  assert.equal(
    await readFile(join(root, 'dist', 'rules.json.sha256'), 'utf8'),
    `${createHash('sha256').update(text).digest('hex')}  rules.json\n`,
  );
});

test('writes the same file each time', async (t) => {
  const root = await writeProject(t);
  release(root, 'v1.2.3', COMMIT);
  const first = await readFile(join(root, 'dist', 'rules.json'), 'utf8');
  release(root, 'v1.2.3', COMMIT);
  assert.equal(await readFile(join(root, 'dist', 'rules.json'), 'utf8'), first);
});

test('refuses a tag that differs from the version, or is not one', async (t) => {
  const root = await writeProject(t);
  for (const tag of ['v1.2.4', '1.2.3', '', 'v1.2.3 ']) {
    const { status, stderr } = release(root, tag, COMMIT);
    assert.equal(status, 1);
    assert.match(stderr, /The tag must be v1\.2\.3/);
  }
  assert.ok(!(await readdir(root)).includes('dist'));
});

test('refuses a commit that is not whole', async (t) => {
  const { status, stderr } = release(await writeProject(t), 'v1.2.3', 'abc123');
  assert.equal(status, 1);
  assert.match(stderr, /40 characters/);
});

test('refuses rules with a problem', async (t) => {
  const root = await writeProject(t, REVIEW.replace('# RabbitMQ\n', ''));
  const { status, stderr } = release(root, 'v1.2.3', COMMIT);
  assert.equal(status, 1);
  assert.match(stderr, /needs one title/);
  assert.ok(!(await readdir(root)).includes('dist'));
});
