import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const banned = [
  /\bchasing\b/i,
  /Análise de Risco de Rotina|Avaliação e Registro de Risco|Diário de Início do Dia/iu,
  /APRs? de altura.{0,64}pendentes/iu, /SGS\s*[- ]?\s*Mob\b/iu,
  /\bICP\s*[-‑–]?\s*Brasil\b/iu,
  /100\s*%\s+(?:segur[oa]|offline)|validade jurídica garantida|certifica(?:ção|d[oa])\s+LGPD|eSocial integrado/iu,
  /elimina(?:ção de|r)?\s+(?:todos\s+os\s+)?(?:acidentes|multas)|documento impossível de remover/iu,
  /offline.{0,56}(?:e|,)\s+não conformidades|não conformidades\s+(?:com|em modo)\s+offline|\bNC\s+offline/iu,
  /app(?:licativo)?\s+nativo\s+(?:publicado|disponível)|Sophie.{0,32}ativa por padrão/iu,
  /monitoramento de gases em tempo real|substitui(?:ção de)?\s+(?:a\s+)?PET|\bcatracas?\b/iu,
  /emissão médica de ASO|\bERP\b|\bestoque\b|controle de ponto|folha de pagamento|\bCRM\b/iu,
];
const texts = /\.(astro|tsx?|jsx?|mjs|json|mdx?)$/iu;
const violations = [];

async function walk(dir) {
  for (const file of await readdir(dir, { withFileTypes:true })) {
    const path = join(dir,file.name);
    if(file.isDirectory()) await walk(path);
    else if(texts.test(file.name)) {
      const source = await readFile(path,'utf8');
      for (const rule of banned) {
        const match = rule.exec(source);
        if(match) violations.push(`${path}:${source.slice(0,match.index).split('\n').length} — ${match[0]}`);
      }
    }
  }
}
await walk('src');
for (const [name, title, code] of [
  ['arr', 'Análise de Risco Rápida', 'ARR'], ['did', 'Início do Dia', 'DID'],
]) {
  const module = await readFile(`src/content/modules/${name}.md`,'utf8');
  const data = await readFile('src/data/content.ts','utf8');
  if (!module.includes(`title: "${title}"`) || !module.includes(`code: "${code}"`)
    || !new RegExp(`name: '${code}',\\s*full: '${title}'`,'u').test(data)) {
    violations.push(`Expansão canônica de ${code} divergente na coleção ou na Home.`);
  }
}
if (violations.length) throw new Error('Revisão comercial necessária:\n'+ violations.join('\n'));
console.log('Compliance editorial OK: extensões de texto e nomes canônicos ARR/DID verificados.');
