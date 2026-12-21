import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const repo = process.cwd();
const mainRef = process.env.PARITY_MAIN_REF || 'origin/main';
const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'sgs-site-parity-'));
const mainWorktree = path.join(tempRoot, 'main');
const commands = [];

function run(command, args, cwd, { allowFailure = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (code) => {
      const result = { command: [command, ...args].join(' '), cwd, code: code ?? 1, stdout, stderr };
      commands.push({ command: result.command, cwd, exitCode: result.code });
      if (result.code !== 0 && !allowFailure) {
        reject(new Error(`${result.command} failed with exit ${result.code}\n${stderr.slice(-4000)}${stdout.slice(-4000)}`));
      } else resolve(result);
    });
  });
}

function normalize(value) {
  return value.replace(/\s+/g, ' ').trim();
}

function extractSection(html, id) {
  const opening = new RegExp(`<section\\b[^>]*\\bid=["']${id}["'][^>]*>`, 'i').exec(html);
  if (!opening) throw new Error(`section#${id} não encontrada`);
  const start = opening.index;
  const tokens = /<!--[^]*?-->|<section\b[^>]*>|<\/section\s*>/gi;
  tokens.lastIndex = start + opening[0].length;
  let depth = 1;
  let match;
  while ((match = tokens.exec(html))) {
    if (/^<section\b/i.test(match[0])) depth += 1;
    else if (/^<\/section/i.test(match[0])) depth -= 1;
    if (depth === 0) return html.slice(start, tokens.lastIndex);
  }
  throw new Error(`section#${id} sem fechamento`);
}

function stripExpectedModuleLink(section) {
  return section.replace(/<a\b[^>]*href=["']\/modulos\/["'][^>]*>[\s\S]*?<\/a>/gi, '');
}

function tokenLines(html) {
  return html
    .replace(/>\s*</g, '>\n<')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function classifyHunks(diff) {
  const hunks = [];
  let current = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('@@')) {
      current = { header: line, changed: [], lines: [] };
      hunks.push(current);
    } else if (current) {
      current.lines.push(line);
      if (/^[+-]/.test(line) && !line.startsWith('+++') && !line.startsWith('---')) current.changed.push(line.slice(1));
    }
  }
  const allowed = [
    /privacidade\//i,
    /termos\//i,
    /data-section-link|aria-current|site-header--inner/i,
    /href=["']\/modulos\/["']|catálogo completo dos 22 módulos/i,
    /canonical|og:|application\/ld\+json|robots/i,
    /legal-content|scroll-margin-top|\.text-link|\.nav-desktop a\[aria-current=/i,
  ];
  return hunks.map((hunk) => {
    const context = hunk.lines.join('\n');
    const assetHashDelta = hunk.changed.every(
      (line) => /\/_astro\/[^"']+\.(?:css|js)/.test(line) || line === '</script>',
    );
    const footerDelta = /site-footer|Navegação|#produto|#perfis|#modulos|#offline|#sophie|#seguranca|#perguntas/.test(context);
    const unexpected = hunk.changed.filter((line) => !allowed.some((pattern) => pattern.test(line)) && !assetHashDelta && !footerDelta);
    const reason = assetHashDelta ? 'hash de asset gerado por CSS/JS permitido' : footerDelta ? 'helper de navegação e links legais do Footer' : unexpected.length ? 'fora da allowlist' : 'allowlist da Onda 1';
    return { header: hunk.header, classification: unexpected.length ? 'regressão' : 'delta esperado', reason, unexpected: unexpected.slice(0, 3) };
  });
}

let failure;
try {
  await run('git', ['fetch', 'origin', 'main'], repo);
  await run('git', ['worktree', 'add', '--detach', mainWorktree, mainRef], repo);
  await run('npm', ['ci'], mainWorktree);
  await run('npm', ['run', 'build'], mainWorktree);
  await run('npm', ['ci'], repo);
  await run('npm', ['run', 'build'], repo);

  const mainHtml = await readFile(path.join(mainWorktree, 'dist/index.html'), 'utf8');
  const branchHtml = await readFile(path.join(repo, 'dist/index.html'), 'utf8');
  const mainModules = extractSection(mainHtml, 'modulos');
  const branchModules = extractSection(branchHtml, 'modulos');
  const moduleLinkAdded = !/href=["']\/modulos\/["']/i.test(mainModules) && /href=["']\/modulos\/["']/i.test(branchModules);
  const moduleLinkPreserved = /href=["']\/modulos\/["']/i.test(mainModules) && /href=["']\/modulos\/["']/i.test(branchModules);
  const modulesEqual = normalize(stripExpectedModuleLink(mainModules)) === normalize(stripExpectedModuleLink(branchModules));

  const mainTokens = path.join(tempRoot, 'main-index.tokens');
  const branchTokens = path.join(tempRoot, 'branch-index.tokens');
  await writeFile(mainTokens, `${tokenLines(mainHtml).join('\n')}\n`);
  await writeFile(branchTokens, `${tokenLines(branchHtml).join('\n')}\n`);
  const diffResult = await run('diff', ['-u', mainTokens, branchTokens], repo, { allowFailure: true });
  const hunks = classifyHunks(diffResult.stdout);
  const regressions = hunks.filter((hunk) => hunk.classification === 'regressão');
  const report = {
    mainRef,
    moduleSection: { equalAfterAllowlist: modulesEqual, moduleLinkAdded, moduleLinkPreserved, status: modulesEqual && (moduleLinkAdded || moduleLinkPreserved) ? 'pass' : 'fail' },
    fullPage: { hunks, status: regressions.length ? 'fail' : 'pass' },
    commands,
  };
  console.log(JSON.stringify(report, null, 2));
  if (!modulesEqual || (!moduleLinkAdded && !moduleLinkPreserved) || regressions.length) {
    const first = regressions[0] || { header: 'module-section', unexpected: ['seção de módulos divergente'] };
    console.error(`qa-parity: primeira divergência: ${first.header} — ${first.unexpected.join(' | ')}`);
    process.exitCode = 1;
  }
} catch (error) {
  failure = error;
  console.error(`qa-parity: ${error.message}`);
  process.exitCode = 1;
} finally {
  await run('git', ['worktree', 'remove', '--force', mainWorktree], repo, { allowFailure: true }).catch(() => {});
  await rm(tempRoot, { recursive: true, force: true });
}

if (failure) process.exitCode = 1;
