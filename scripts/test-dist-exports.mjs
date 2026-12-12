import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const consumer = await mkdtemp(join(tmpdir(), 'markus-packed-'));
const npm = (args, cwd) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd,
  encoding: 'utf8',
});
const run = (args) => execFileSync(process.execPath, args, { cwd: consumer, stdio: 'inherit' });

try {
  const packages = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], new URL('..', import.meta.url)));
  const archives = packages.map(({ filename }) => join(consumer, filename));
  await writeFile(join(consumer, 'package.json'), '{"private":true}\n');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--package-lock=false', ...archives], consumer);

  const behavior = `assert.equal(
  pkg.markdownToHtml('# Heading 1\\n\\nStrong emphasis, aka bold, with **asterisks**.'),
  '<h1>Heading 1</h1>\\n<p>Strong emphasis, aka bold, with <strong>asterisks</strong>.</p>',
);`;
  const esm = `import assert from 'node:assert/strict';
import * as pkg from '@codemonster-ru/markus';
${behavior}`;
  const cjs = `const assert = require('node:assert/strict');
const pkg = require('@codemonster-ru/markus');
${behavior}`;
  const api = "const html: string = pkg.markdownToHtml('# Heading 1');";
  const esmTypes = "import * as pkg from '@codemonster-ru/markus'; " + api;
  const cjsTypes = "import pkg = require('@codemonster-ru/markus'); " + api;

  await writeFile(join(consumer, 'consumer.mjs'), esm);
  await writeFile(join(consumer, 'consumer.cjs'), cjs);
  await writeFile(join(consumer, 'consumer.mts'), esmTypes);
  await writeFile(join(consumer, 'consumer.cts'), cjsTypes);
  run(['consumer.mjs']);
  run(['consumer.cjs']);
  run([require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--module', 'node16', 'consumer.mts', 'consumer.cts']);
} finally {
  await rm(consumer, { recursive: true, force: true });
}
