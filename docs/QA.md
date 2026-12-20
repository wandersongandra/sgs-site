# Relatório de QA — SGS Segurança (Onda 1)

## Build e Segurança
- **Branch isolada:** `feat/wave2-module-detail-pages` (Onda 1 já integrada na `main`; Onda 2 permanece em PR separado)
- **Framework:** Astro 7.5.2
- **Typecheck:** `npm run typecheck` — **0 erros, 0 avisos, 0 hints**
- **Dependências:** npm audit --audit-level=moderate — **0 vulnerabilidades**
- **Static QA:** `npm run test:static` — 11 rotas públicas, 22 módulos, 7 páginas de detalhe, headers, sitemap, links e gate anti-conteúdo raso verificados
- **Indexação:** `npm run test:indexing:noindex` e `npm run test:indexing:index` — passaram

## QA de navegador
- **Acessibilidade (@axe-core/playwright):** gate configurado para WCAG 2A/2AA em desktop, mobile e menu aberto; resultado definitivo depende da execução do job `browser`.
- **Rede, Console e Layout:** gate configurado para erros de console/pageerror, requisições falhas e overflow horizontal nas onze rotas; resultado definitivo depende do job `browser`.
- **Interações cobertas no CI:** 11 rotas públicas em desktop/mobile, menu mobile com foco/Escape, abas por teclado, âncoras cross-page, deep link de módulo, no-JS, reduced motion, overflow, console/rede e axe.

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

O preview deve responder `noindex, nofollow`, `Disallow: /`, sem canonical e sem JSON-LD. Se o nome do projeto ou a URL não forem conhecidos, a checagem pages.dev fica explicitamente `NÃO EXECUTADO` e requer confirmação humana.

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

## Onda 2.2 — reconciliação do edge e classificação de probes

O verificador agora diferencia três situações:

- uma resposta HTTP é sempre avaliada pelo conteúdo medido; header, status ou HTML incorreto continua `FAIL` (ou `WARN` quando a própria checagem é condicional);
- falha de certificado (`ERR_CERT_*`, hostname mismatch ou verificação TLS) é `FAIL`;
- DNS sem resolução, conexão recusada, timeout e falha de rede/egress são `INCONCLUSIVO`.

`--strict` promove somente `WARN` a `FAIL`. `--require-complete` é opt-in e também retorna exit `1` quando houver `INCONCLUSIVO`; sem ele, `INCONCLUSIVO` não transforma uma execução sem FAIL em falha. O exit `2` continua reservado a uso/configuração inválidos. O teste `npm run qa:verifier-classify` cobre certificado, DNS, timeout, conexão recusada, header errado e essas duas políticas.

Quando o `sitemap.xml` medido não contém rotas esperadas do catálogo atual, o JSON e a saída humana exibem um aviso `STALE_DEPLOY`: `Deploy target appears older than current catalog; run preview or await deploy.` O aviso não remove nem reclassifica o FAIL do sitemap, das rotas ou dos headers.

### Baseline read-only do edge (antes de qualquer mudança de zona)

| Host/URL | Medição registrada | Classificação | Fonte/limite |
| --- | --- | --- | --- |
| `https://sgsseguranca.com.br/` | `200`; HSTS `max-age=15552000`, sem `includeSubDomains` | fato medido | GET HTTPS com validação TLS |
| `https://www.sgsseguranca.com.br/` | `200`; não redirecionou para o apex; HSTS igual ao apex | fato medido | GET HTTPS com validação TLS |
| `https://app.sgsseguranca.com.br/` | `307 → /login`; HSTS `max-age=31536000; includeSubDomains` | fato medido | GET HTTPS; não é alteração do site institucional |
| `http://sgsseguranca.com.br/` | `301 → https://sgsseguranca.com.br/` | fato externo fornecido para a onda; não repetido no sandbox | checagem local HTTP bloqueada por egress |
| `*.sgsseguranca.com.br` restante | não inventariado | pendente | exige inventário DNS/Cloudflare humano |

O verificador não consulta `pages.dev` sem nome real do projeto e não faz requests para hostname presumido. `--pages-dev` e `--preview` permanecem `NÃO EXECUTADO` enquanto esses valores não forem fornecidos.

### Runbook humano — HSTS

Não executar automaticamente e não fornecer token ao repositório. Antes de escolher uma política:

1. No Cloudflare, abra **SSL/TLS → Edge Certificates → HTTP Strict Transport Security (HSTS)** e registre o max-age, `includeSubDomains` e `Preload` atuais. A opção de subdomínios exige HTTPS válido em cada subdomínio que será coberto.
2. Faça o inventário de todos os subdomínios DNS/proxied e valide HTTPS individualmente (incluindo `app` e `www`). Não habilite `includeSubDomains` enquanto houver hostname desconhecido ou sem certificado válido.
3. Escolha explicitamente uma opção: **A**, alinhar a zona a `max-age=31536000; includeSubDomains` e manter o fallback do repo; ou **B**, alinhar o fallback do repo ao valor da zona (`max-age=15552000`, sem `includeSubDomains`). Nenhuma opção foi escolhida nesta onda.
4. Mantenha **Preload desligado**. Preload é uma decisão separada e pode tornar hosts sem HTTPS inacessíveis.
5. Após a mudança aprovada, rode `npm run verify:deploy -- --base https://sgsseguranca.com.br --mode production --strict --json` e repita a medição no apex, `www`, uma página de detalhe e `404`.

Rollback seguro: registrar o valor anterior antes de salvar; voltar ao max-age/configuração anterior no mesmo painel; manter `Preload` desligado; aguardar propagação e repetir os GETs. Reduzir max-age não remove imediatamente uma política já memorizada pelo navegador, portanto a reversão deve ser comunicada como mitigação gradual.

### Runbook humano — `www` → apex e HTTP → HTTPS

1. Em **Rules → Redirect Rules** (Single Redirects), confirme primeiro se já existe regra terminante para `www`; regras de redirect são avaliadas em ordem e a primeira correspondente vence.
2. Para `www.sgsseguranca.com.br`, configure uma regra explícita que preserve caminho e query e direcione para `https://sgsseguranca.com.br` com status permanente aprovado pela equipe. Teste temporariamente com status não permanente se a política interna exigir validação antes de cachear o redirect.
3. Confirme também **SSL/TLS → Edge Certificates → Always Use HTTPS** para o salto HTTP→HTTPS e verifique que não há loop com a regra de host.
4. Teste `https://www.sgsseguranca.com.br/modulos/apr/`, `http://sgsseguranca.com.br/` e o apex com `curl -I` ou pelo verificador; registre status, `Location` absoluta, preservação de path/query e tempo de propagação.

Rollback: desabilitar a Redirect Rule criada (sem apagar o registro), restaurar a configuração anterior de Always Use HTTPS se ela tiver sido alterada e repetir os testes. Nenhuma regra de zona foi criada ou alterada pela Onda 2.2; `_redirects` no repositório não é substituto para uma regra por host.

### Comandos desta onda

```bash
npm run qa:verifier-classify
npm run verify:deploy -- --base https://sgsseguranca.com.br --mode production --strict --json
npm run verify:deploy -- --base https://sgsseguranca.com.br --mode production --strict --require-complete --json
```

O primeiro comando é um gate local determinístico. Os dois últimos medem o edge real; o segundo também falha quando uma checagem fica `INCONCLUSIVO`. Não usar `--require-complete` para transformar indisponibilidade de DNS/egress em evidência de segurança.
