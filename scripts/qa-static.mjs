import { readFile } from 'node:fs/promises';

const failures = [];
const expect = (condition, message) => {
  if (!condition) failures.push(message);
};
const read = (path) => readFile(path, 'utf8');

const packageJson = JSON.parse(await read('package.json'));
const config = await read('astro.config.mjs');
const layout = await read('src/layouts/BaseLayout.astro');
const header = await read('src/components/Header.astro');
const modules = await read('src/components/Modules.astro');
const css = await read('src/styles/global.css');
const motion = await read('src/scripts/motion.ts');
const qaScripts = await Promise.all(
  [
    'scripts/qa-site.mjs',
    'scripts/qa-redesign.mjs',
    'scripts/qa-prod.mjs',
    'scripts/qa-motion.mjs',
    'scripts/qa-v2.mjs',
    'scripts/qa-v3.mjs',
    'scripts/qa-v4.mjs',
    'scripts/qa-v4b.mjs',
    'scripts/qa-v4c.mjs',
    'scripts/qa-v5.mjs',
  ].map(read),
);

expect(config.includes('CF_PAGES_BRANCH'), 'Cloudflare branch guard não encontrado na configuração de build.');
expect(config.includes('const INDEXABLE = PUBLIC_INDEXABLE && !isCloudflarePreview'), 'Indexação não está em modo fail-closed para previews.');
expect(layout.includes('data-page-content'), 'Conteúdo da página não está isolado para inert durante o menu móvel.');
expect(layout.includes('{indexable && <script type="application/ld+json"'), 'JSON-LD ainda é emitido em builds noindex.');
expect(header.includes('aria-hidden="true"'), 'Menu móvel não inicia semanticamente oculto.');
expect(modules.includes("data-default-active={idx === 0 ? 'true' : 'false'}"), 'Painéis de módulos não possuem fallback progressivo.');
expect(!modules.includes('hidden={idx !== 0}'), 'Painéis de módulos ainda dependem de hidden no HTML inicial.');
expect(css.includes('.mobile-drawer[hidden]'), 'CSS não preserva o comportamento nativo do atributo hidden.');
expect(css.includes('.js.motion-ready:not(.reduce-motion)'), 'Reveals ainda podem ocultar conteúdo antes da inicialização do motion.');
expect(motion.includes('FOCUSABLE_SELECTOR'), 'Gerenciamento de foco do menu não foi implementado.');
expect(motion.includes("pageContent?.setAttribute('inert', '')"), 'Conteúdo de fundo não é tornado inerte durante o menu.');
expect(motion.includes("root.classList.add('motion-ready')"), 'Inicialização do motion não possui gate explícito.');

const staleSelectors = [
  'data-console-step',
  'data-console',
  'data-signal',
  'data-nav-toggle',
  'data-nav-link',
  '#jornada',
  '#faq',
  '.journey-frame',
  '.preloader',
  '.hero-title .w-in',
];
for (const source of qaScripts) {
  for (const selector of staleSelectors) expect(!source.includes(selector), `Seletor legado encontrado nos scripts de QA: ${selector}`);
}

for (const script of ['typecheck', 'build', 'lint:syntax', 'test:static', 'test:e2e']) {
  expect(typeof packageJson.scripts?.[script] === 'string', `Script obrigatório ausente: ${script}`);
}

if (failures.length) {
  console.error(failures.map((failure) => `FAIL: ${failure}`).join('\n'));
  process.exitCode = 1;
} else {
  console.log('qa-static: 19 checks passed');
}
