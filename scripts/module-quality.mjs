const PLACEHOLDERS = /\b(?:TODO|FIXME)\b|Lorem ipsum|example\.com|\[PREENCHER\]|meta-coment[aá]rio/;
const REQUIRED_SECTIONS = ['overview', 'audience', 'deliverables', 'workflow', 'faq', 'cta'];

/** @typedef {{ slug: string, html: string, summary?: string }} ModulePageHtml */

export function stripMarkup(value) {
  return value
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(value) {
  return stripMarkup(value).toLocaleLowerCase('pt-BR').match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function extractModuleBody(html) {
  const match = html.match(/<div[^>]*data-thin-body[^>]*>([\s\S]*?)<\/div>\s*<section[^>]*class="module-cta"/i);
  return match?.[1] ?? '';
}

export function extractModuleSummary(html) {
  return html.match(/<p[^>]*class="module-hero-summary"[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? '';
}

function shingles(tokens, size = 5) {
  const result = new Set();
  for (let index = 0; index <= tokens.length - size; index += 1) result.add(tokens.slice(index, index + size).join(' '));
  return result;
}

export function jaccard(left, right) {
  const a = shingles(tokenize(left));
  const b = shingles(tokenize(right));
  if (!a.size && !b.size) return 1;
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const item of a) if (b.has(item)) intersection += 1;
  return intersection / (a.size + b.size - intersection);
}

/** @param {{ pages?: ModulePageHtml[], minWords?: number, maxSimilarity?: number }} options */
export function validateModulePages({ pages, minWords = 400, maxSimilarity = 0.5 } = {}) {
  const failures = [];
  if (!Array.isArray(pages) || !pages.length) failures.push('Nenhuma página de detalhe foi encontrada.');
  const seenSlugs = new Set();

  for (const page of pages ?? []) {
    if (seenSlugs.has(page.slug)) failures.push(`Slug duplicado: ${page.slug}`);
    seenSlugs.add(page.slug);
    const body = extractModuleBody(page.html ?? '');
    const words = tokenize(body).length;
    if (words < minWords) failures.push(`${page.slug}: corpo com ${words} palavras; mínimo ${minWords}.`);
    for (const section of REQUIRED_SECTIONS) {
      if (!new RegExp(`data-module-section="${section}"`, 'i').test(page.html ?? '')) failures.push(`${page.slug}: seção obrigatória ausente: ${section}.`);
    }
    const faqCount = (page.html?.match(/data-faq-item/g) ?? []).length;
    if (faqCount < 3) failures.push(`${page.slug}: FAQ com ${faqCount} itens; mínimo 3.`);
    const html = page.html ?? '';
    if (PLACEHOLDERS.test(html) || /lorem ipsum|example\.com|meta-coment[aá]rio/i.test(html)) failures.push(`${page.slug}: placeholder ou meta-comentário encontrado.`);
  }

  for (let left = 0; left < (pages?.length ?? 0); left += 1) {
    for (let right = left + 1; right < (pages?.length ?? 0); right += 1) {
      const similarity = jaccard(extractModuleBody(pages[left].html), extractModuleBody(pages[right].html));
      if (similarity > maxSimilarity) failures.push(`${pages[left].slug} ↔ ${pages[right].slug}: similaridade ${similarity.toFixed(3)} > ${maxSimilarity}.`);
    }
    const hubSimilarity = jaccard(extractModuleBody(pages[left].html), pages[left].summary ?? '');
    if (hubSimilarity > maxSimilarity) failures.push(`${pages[left].slug}: similaridade com resumo do hub ${hubSimilarity.toFixed(3)} > ${maxSimilarity}.`);
  }

  if (failures.length) {
    const error = new Error(`Gate anti-conteúdo raso falhou:\n${failures.map((failure) => `- ${failure}`).join('\n')}`);
    error.failures = failures;
    throw error;
  }

  return pages.map((page) => ({ slug: page.slug, words: tokenize(extractModuleBody(page.html)).length }));
}
