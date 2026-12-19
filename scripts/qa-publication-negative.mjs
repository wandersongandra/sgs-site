import assert from 'node:assert/strict';
import { assertPublicationInvariant } from '../src/data/modules.ts';

let rejected = false;
try {
  assertPublicationInvariant([
    { slug: 'negative-publication-fixture', publishPage: true },
    { slug: 'empty-publication-fixture', publishPage: true, page: {} },
  ]);
} catch (error) {
  rejected = error instanceof Error
    && error.message.includes('negative-publication-fixture')
    && error.message.includes('empty-publication-fixture')
    && error.message.includes('Publication invariant failed');
  if (rejected) console.log(error.message);
}

assert.equal(rejected, true, 'O invariante de publicação deveria rejeitar módulo publicado sem conteúdo.');
console.log('qa-publication-negative: módulo publicado sem conteúdo rejeitado pelo invariante (falha esperada demonstrada)');
