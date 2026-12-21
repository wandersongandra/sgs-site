import assert from 'node:assert/strict';
import { validateModulePages } from './module-quality.mjs';

let rejected = false;
try {
  validateModulePages({
    pages: [{
      slug: 'negative-fixture',
      html: '<article><div data-thin-body><section><h2>Texto de teste</h2><p>TODO preencher com a evidência real.</p></section></div><section class="module-cta"></section></article>',
      summary: 'Texto de teste.',
    }],
  });
} catch (error) {
  rejected = error instanceof Error && error.message.includes('placeholder');
}

assert.equal(rejected, true, 'O gate anti-conteúdo deveria rejeitar a fixture com placeholder.');
console.log('qa-antithin-negative: fixture com placeholder rejeitada pelo gate (falha esperada demonstrada)');
