import assert from 'node:assert/strict';
import { validateModulePages } from './module-quality.mjs';

let rejected = false;
try {
  validateModulePages({
    pages: [{
      slug: 'negative-fixture',
      html: '<article><div data-thin-body><section data-module-section="overview"><h2>Curto</h2><p>Texto curto.</p></section><section data-module-section="audience"></section><section data-module-section="deliverables"></section><section data-module-section="workflow"></section><section data-module-section="faq"><details data-faq-item></details><details data-faq-item></details><details data-faq-item></details></section></div><section class="module-cta" data-module-section="cta"></section></article>',
      summary: 'Texto curto.',
    }],
  });
} catch (error) {
  rejected = error instanceof Error && error.message.includes('mínimo 400');
}

assert.equal(rejected, true, 'O gate anti-conteúdo raso deveria rejeitar a fixture curta.');
console.log('qa-antithin-negative: fixture curta rejeitada pelo gate (falha esperada demonstrada)');
