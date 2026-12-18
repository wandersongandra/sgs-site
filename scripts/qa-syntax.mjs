import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

async function filesIn(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await filesIn(target)));
    else if (entry.isFile() && entry.name.endsWith('.mjs')) files.push(target);
  }
  return files;
}

const files = ['astro.config.mjs', ...(await filesIn('scripts'))];
const failures = files.filter((file) => spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' }).status !== 0);
if (failures.length) {
  console.error(`qa-syntax: ${failures.length} file(s) failed`);
  process.exitCode = 1;
} else {
  console.log(`qa-syntax: ${files.length} files passed`);
}
