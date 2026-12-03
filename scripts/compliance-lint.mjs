import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const banned = [
  /sem\s+chasing/i, /Avaliação e Registro de Risco/i, /Diário de Início do Dia/i,
  /APRs? de altura.{0,64}pendentes/i, /SGS\s+Mob\b/i,
  /(?:100\s*%\s+(?:seguro|offline)|validade jurídica garantida|certificação LGPD|eSocial integrado)/i,
  /(?:elimina\s+(?:todos\s+os\s+)?(?:acidentes|multas)|documento impossível de remover)/i,
  /(?:offline.{0,55}(?:e|,)\s+não conformidades|não conformidades\s+(?:com|em modo)\s+offline)/i,
  /(?:Sophie.{0,32}ativa por padrão|monitoramento de gases em tempo real|substitui a PET)/i,
];
const violations = [];
async function walk(dir) {
  for (const file of await readdir(dir, { withFileTypes:true })) {
    const path = join(dir,file.name);
    if(file.isDirectory()) await walk(path);
    else if(/\.(astro|md|ts|mjs)$/.test(file.name)) {
      const source = await readFile(path,'utf8');
      for (const rule of banned) {
        const match = rule.exec(source);
        if(match) violations.push(`${path}:${source.slice(0,match.index).split('\n').length} — ${match[0]}`);
      }
    }
  }
}
await walk('src');
if (violations.length) throw new Error('Revisão comercial necessária:\n'+ violations.join('\n'));
console.log('Compliance editorial: nenhuma alegação bloqueada encontrada.');
