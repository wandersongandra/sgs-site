# Relatório de QA — SGS Segurança (Onda 1)

## Build e Segurança
- **Branch isolada:** `feat/wave2-module-detail-pages` (Onda 1 já integrada na `main`; Onda 2 permanece em PR separado)
- **Framework:** Astro 7.5.2
- **Typecheck:** `npm run typecheck` — **0 erros, 0 avisos, 0 hints**
- **Dependências:** npm audit --audit-level=moderate — **0 vulnerabilidades**
- **Static QA:** `npm run test:static` — 11 rotas públicas, 22 módulos, 7 páginas de detalhe, headers, sitemap, links e gate anti-conteúdo raso verificados
- **Indexação:** `npm run test:indexing:noindex` e `npm run test:indexing:index` — passaram

## QA de navegador
- **Acessibilidade (@axe-core/playwright):** gate configurado para WCAG 2A/2AA em desktop `1440x900`, tablet `768x900` e mobile `390x844`. O axe roda no estado inicial e nos estados interativos aplicáveis: drawer aberto, aba alterada por teclado, simulador offline ativo e FAQ aberto.
- **Rede, Console e Layout:** gate configurado para erros de console/pageerror, requisições falhas, overflow horizontal explícito (`scrollWidth <= innerWidth`) e contenção dos CTAs visíveis dentro da viewport nas onze rotas públicas e 404.
- **Interações cobertas no CI:** 11 rotas públicas + 404 em desktop/tablet/mobile, menu mobile com foco/Escape, abas por teclado, simulador offline, FAQ aberto, âncoras cross-page, deep link de módulo, no-JS, reduced motion, overflow, limites dos CTAs, console/rede e axe.
- **Capturas:** `scripts/qa-shots.mjs` registra Home, hub `/modulos/` e detalhe `/modulos/apr/` nos três viewports, incluindo topo, rolagem intermediária, página completa e drawer mobile aberto.
- **Vídeos:** `scripts/rec-prod.mjs` registra Home, hub e detalhe APR em desktop, tablet e mobile. O script exige Chromium funcional no ambiente de execução.

## Onda 2 — páginas de detalhe

- Rotas geradas apenas para os sete módulos com `publishPage: true`: APR, PT, Checklists, Não conformidades, Treinamentos, Acervo e RDO.
- Cada detalhe exige visão geral, público, entregáveis, fluxo, FAQ com três perguntas e CTA.
- `scripts/module-quality.mjs` roda no hook `astro:build:done` e em `qa-static`: mínimo de 400 palavras no corpo, seções obrigatórias, placeholders proibidos, similaridade de shingles limitada a 0,5 e comparação com o resumo do hub.
- `npm run test:antithin-negative` demonstra a rejeição de uma fixture curta; a falha é esperada dentro do teste e o comando termina com sucesso.
- `npm run test:parity` compara a Home com a `main`; a seção `#modulos` permanece igual após a allowlist e o link do catálogo já existente é preservado.
- O sitemap e os gates de indexação derivam as onze rotas públicas diretamente do catálogo.
- **Execução local nesta revisão:** bloqueada porque o Chromium do Playwright não estava disponível no ambiente; a instalação CDN retornou HTTP 403. O job `browser` do CI instala Chromium, usa cache e publica artefatos em caso de falha.
- **Cabeçalhos e SEO:** `X-Robots-Tag`, CSP estrita com hash, canonical por rota, sitemap com 11 URLs e JSON-LD condicional ao build indexável.

## Verificação read-only do deploy

O script `scripts/verify-deploy.mjs` mede o edge com apenas `GET`, seguindo redirects manualmente e sem credenciais. As rotas esperadas são derivadas de `src/data/modules.ts`; o script cobre status direto, 404 customizada, headers de segurança, cache, indexação, canonical, JSON-LD, `robots.txt`, sitemap, links do hub e as variantes de host.

### Antes do merge — preview

Depois que o Pages disponibilizar o preview da branch, execute com a URL real (não substitua por um nome presumido):

```bash
npm run verify:deploy -- \
  --base https://<preview-real>.pages.dev \
  --mode preview \
  --preview https://<preview-real>.pages.dev \
  --strict
```

O preview deve responder `noindex, nofollow`, `Disallow: /`, sem canonical e sem JSON-LD. O apex do projeto documentado é `sgs-site-preview.pages.dev`; o alias da branch precisa ser descoberto após cada push e não deve ser presumido.

### Depois do merge — produção

Confirme no Cloudflare Pages que `PUBLIC_INDEXABLE=true` está definido no ambiente de produção e rode:

```bash
npm run verify:deploy -- \
  --base https://sgsseguranca.com.br \
  --mode production \
  --pages-dev https://<projeto-real>.pages.dev \
  --preview https://<preview-real>.pages.dev \
  --strict
```

Para gerar um JSON puro localmente, use `npm --silent run verify:deploy -- ... --json` (ou `node scripts/verify-deploy.mjs ... --json`). O workflow manual `.github/workflows/verify-deploy.yml` executa a mesma verificação diretamente com `--json --strict`, publica o relatório como artifact e não é acionado por `pull_request`.

Exit codes: `0` sem FAIL (`INCONCLUSIVO` permitido por padrão), `1` com FAIL (ou WARN promovido por `--strict`) e `2` para erro de uso/configuração. Com `--require-complete`, qualquer `INCONCLUSIVO` também retorna `1`. O script não altera o site, não desativa TLS e não repete respostas 4xx esperadas.

## Onda 2.3 — coerência de indexação, sitemap e edge

O layout agora usa uma única decisão efetiva (`isIndexable`) para `meta robots`, canonical e JSON-LD. Em um build de preview, todas as rotas públicas ficam com `noindex, nofollow`, sem canonical e sem JSON-LD; em um build indexável, cada rota mantém canonical absoluto, JSON-LD parseável e `index, follow`. A 404 continua sem canonical e sem JSON-LD em qualquer modo.

O `qa-static` deixou de depender de uma string-fonte para validar a supressão do canonical: ele lê o HTML gerado e verifica os sinais em conjunto. `qa-indexing` cobre os mesmos sinais em todas as onze rotas e faz `JSON.parse` de cada bloco JSON-LD no modo indexável. O sitemap continua usando somente URLs canônicas de produção; a ordem não é contrato e os gates comparam conjuntos ordenados.

O verificador de deploy também compara o conjunto de URLs do sitemap sem depender da ordem. Assim, um preview pode servir o sitemap canônico de produção sem ser tratado como divergente por ordenação; a expectativa de indexação do HTML continua sendo a do alvo (preview sem canonical/JSON-LD, produção com ambos).

O classificador de probes cobre erros reais de `fetch` com `TypeError: fetch failed`: códigos TLS (`CERT_HAS_EXPIRED`, `DEPTH_ZERO_SELF_SIGNED_CERT`, `ERR_TLS_CERT_ALTNAME_INVALID`) são `FAIL`; DNS e timeout (`ENOTFOUND`, `UND_ERR_CONNECT_TIMEOUT`) são `INCONCLUSIVO`, inclusive quando aninhados em `cause`. Resposta HTTP incorreta nunca é rebaixada.

`--strict` promove somente `WARN` a `FAIL`. `--require-complete` é opt-in e também retorna exit `1` quando houver `INCONCLUSIVO`; sem ele, `INCONCLUSIVO` não transforma uma execução sem FAIL em falha. O exit `2` continua reservado a uso/configuração inválidos. O teste `npm run qa:verifier-classify` cobre certificado, DNS, timeout, conexão recusada, header errado, aninhamento e essas duas políticas.

Quando o `sitemap.xml` medido não contém rotas esperadas do catálogo atual, o JSON e a saída humana exibem um aviso `STALE_DEPLOY`: `Deploy target appears older than current catalog; run preview or await deploy.` O aviso não remove nem reclassifica o FAIL do sitemap, das rotas ou dos headers.

### Baseline read-only do edge (Onda 2.3)

| Host/URL | Medição registrada | Classificação | Fonte/limite |
| --- | --- | --- | --- |
| `https://sgsseguranca.com.br/` | `200`; HSTS `max-age=31536000; includeSubDomains` | fato medido | `curl -sSIL --max-time 20`, TLS validado |
| `https://www.sgsseguranca.com.br/` | `301 → https://sgsseguranca.com.br/`, final `200`; HSTS `max-age=31536000; includeSubDomains` | fato medido | `curl -sSIL --max-time 20`, TLS validado |
| `https://sgsseguranca.com.br/onda-23-404-probe/` | `404`; HSTS `max-age=31536000; includeSubDomains` | fato medido | `curl -sSIL --max-time 20`, TLS validado |
| `https://app.sgsseguranca.com.br/` | `307 → /login`, final `200`; HSTS `max-age=31536000; includeSubDomains` | fato medido | `curl -sSIL --max-time 20`, TLS validado; app fora do escopo do site institucional |
| `*.sgsseguranca.com.br` não referenciado no repo/docs | não inventariado | pendente | exige inventário DNS/Cloudflare humano |

Nenhuma resposta medida continha `preload`. A política de zona observada é a **A** (`max-age=31536000; includeSubDomains`); o fallback do repositório permanece igual e não houve alteração de HSTS nesta onda. A política da zona tem precedência e o rollback deve ser feito no painel, lembrando que reduzir max-age não remove imediatamente uma política já memorizada.

O nome do projeto pages.dev foi descoberto na documentação do repositório como `sgs-site-preview.pages.dev`. O alias da branch do PR precisa ser obtido depois do push; não reutilizar um alias antigo nem inventar hostname.

## Histórico da Onda 2.2 — classificação de probes

O verificador agora diferencia três situações:

- uma resposta HTTP é sempre avaliada pelo conteúdo medido; header, status ou HTML incorreto continua `FAIL` (ou `WARN` quando a própria checagem é condicional);
- falha de certificado (`ERR_CERT_*`, hostname mismatch ou verificação TLS) é `FAIL`;
- DNS sem resolução, conexão recusada, timeout e falha de rede/egress são `INCONCLUSIVO`.

`--strict` promove somente `WARN` a `FAIL`. `--require-complete` é opt-in e também retorna exit `1` quando houver `INCONCLUSIVO`; sem ele, `INCONCLUSIVO` não transforma uma execução sem FAIL em falha. O exit `2` continua reservado a uso/configuração inválidos. O teste `npm run qa:verifier-classify` cobre certificado, DNS, timeout, conexão recusada, header errado e essas duas políticas.

Quando o `sitemap.xml` medido não contém rotas esperadas do catálogo atual, o JSON e a saída humana exibem um aviso `STALE_DEPLOY`: `Deploy target appears older than current catalog; run preview or await deploy.` O aviso não remove nem reclassifica o FAIL do sitemap, das rotas ou dos headers.

### Runbook humano — `www` → apex e HTTP → HTTPS

1. Em **Rules → Redirect Rules** (Single Redirects), confirme primeiro se já existe regra terminante para `www`; regras de redirect são avaliadas em ordem e a primeira correspondente vence.
2. Para `www.sgsseguranca.com.br`, configure uma regra explícita que preserve caminho e query e direcione para `https://sgsseguranca.com.br` com status permanente aprovado pela equipe. Teste temporariamente com status não permanente se a política interna exigir validação antes de cachear o redirect.
3. Confirme também **SSL/TLS → Edge Certificates → Always Use HTTPS** para o salto HTTP→HTTPS e verifique que não há loop com a regra de host.
4. Teste `https://www.sgsseguranca.com.br/modulos/apr/`, `http://sgsseguranca.com.br/` e o apex com `curl -I` ou pelo verificador; registre status, `Location` absoluta, preservação de path/query e tempo de propagação.

Rollback: desabilitar a Redirect Rule criada (sem apagar o registro), restaurar a configuração anterior de Always Use HTTPS se ela tiver sido alterada e repetir os testes. Nenhuma regra de redirect de zona foi criada ou alterada pela Onda 2.3; `_redirects` no repositório não é substituto para uma regra por host.

### Comandos desta onda

```bash
npm run qa:verifier-classify
npm run verify:deploy -- --base https://sgsseguranca.com.br --mode production --strict --json
npm run verify:deploy -- --base https://sgsseguranca.com.br --mode production --strict --require-complete --json
```

O primeiro comando é um gate local determinístico. Os dois últimos medem o edge real; o segundo também falha quando uma checagem fica `INCONCLUSIVO`. Não usar `--require-complete` para transformar indisponibilidade de DNS/egress em evidência de segurança.
