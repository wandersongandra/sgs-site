# Triagem de dependências · Astro 5 / Cloudflare Pages

Escopo: somente `sgs-site`, build estático e uma Pages Function. Contagens abaixo são **pacotes/entradas da auditoria**, não contagem de CVEs. Auditoria em 04/12/2026:

| Comando | Base do PR #4 | Depois do hardening |
|---|---:|---:|
| `npm audit --omit=dev` | 5 entradas | 3 entradas (2 altas, 1 crítica; exit 1) |
| `npm audit --json` | 8 entradas | 5 entradas (2 moderadas, 2 altas, 1 crítica; exit 1) |

`--omit=dev` classifica o lockfile, não o que executa no navegador ou no Worker. Não mudamos o tipo de dependência para esconder alertas.

## Execução entregue

- **Navegador:** scripts locais gerados pela Vite para motion (GSAP, Lenis) e formulário (Zod Mini 4.6.7). O widget Turnstile é o único script remoto permitido pela CSP. Não há execução do servidor Astro, do servidor de desenvolvimento Vite, de Sharp, de Lighthouse ou do compilador esbuild no navegador.
- **Cloudflare Pages Function:** o código da aplicação usa Zod Mini **4.6.7** com JIT desativado e Web APIs. O manifesto do Wrangler também traz o roteador e os shims da plataforma; a árvore do Wrangler 4.171.0 consultada separadamente retornou zero avisos. O bundle não inclui Astro, Zod 3 nem módulos nativos do Node importados pela aplicação. O alerta de Zod informado pelo npm é da cópia 3.25.76 usada pelo Astro, não da cópia do formulário.
- Não foi encontrado, pela comparação com os bundles e pelo escopo dos alertas desta execução, alerta residual nas dependências efetivamente embarcadas. Isso não é um parecer de segurança geral. O Cloudflare remoto ainda não foi testado.

## Corrigidos com alterações compatíveis no lockfile

| Pacote | Antes → depois | Superfície e registro |
|---|---|---|
| esbuild sob Astro | 0.27.7 → 0.28.2 | Ferramenta de build/desenvolvimento. [GHSA-g7r4-m6w7-qqqr](https://github.com/advisories/GHSA-g7r4-m6w7-qqqr). |
| Sharp sob Astro | 0.34.5 → 0.35.6 | Ferramenta de imagens no build. [GHSA-f88m-g3jw-g9cj](https://github.com/advisories/GHSA-f88m-g3jw-g9cj), [GHSA-rgj7-g3m4-5g8c](https://github.com/advisories/GHSA-rgj7-g3m4-5g8c), [GHSA-wq5f-xc86-pv6w](https://github.com/advisories/GHSA-wq5f-xc86-pv6w). |
| ws sob Puppeteer | 8.22.1 → 8.23.1 | Ferramenta de QA, cadeia Lighthouse → Puppeteer. [CVE-2026-140009](https://github.com/advisories/GHSA-37g9-w4hg-h9qr). |

## Permanecem abertos

| Pacote | Cadeia | Decisão |
|---|---|---|
| Astro 5.18.2 | raiz → Astro | Última versão 5.x no registro consultado; os advisories exigem majors posteriores. Este site não entrega runtime Astro, SSR, server islands, MDX/JSX ou um endpoint Astro de imagem; o compilador ainda roda no pipeline. Não é seguro tratar entradas de build não confiáveis como permitidas. Nenhuma migração major neste PR. |
| Zod 3.25.76 | Astro → Zod 3 | [CVE-2023-54404](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5), presente na cadeia do compilador/coleções. A versão indicada como corrigida está na linha 4; forçar substituição da API privada do Astro 5 não é uma atualização compatível. O formulário e a Function usam a cópia 4.6.7. |
| zod-to-ts 1.2.0 | Astro → zod-to-ts → Zod 3 | Alerta transitivo do npm, não um CVE independente. É usado na geração de tipos, não no código estático nem na Function. |
| glob 13.0.6 | Lighthouse → Sentry → bundler-plugins → glob | [CVE-2026-118773](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) e [CVE-2026-137196](https://github.com/advisories/GHSA-qxr8-q827-836c). O patch 13 para o primeiro não resolve o segundo; o npm indica troca fora da cadeia compatível. QA local apenas. |
| minimatch 10.2.6 | Lighthouse → Sentry → bundler-plugins → glob → minimatch | [CVE-2026-118764](https://github.com/advisories/GHSA-g3hv-75wg-m249) e [CVE-2026-140006](https://github.com/advisories/GHSA-c859-jr93-m5j4). Correção fora da major dessa cadeia. QA local apenas. |

Revisar a atualização do Astro em um PR separado, limitar o build a fontes revisadas, manter o servidor dev restrito à máquina local e impedir que arquivos não confiáveis entrem no pipeline. Gate de segurança geral: **não aprovado para publicação**.

### Avisos do Astro retornados pelo registry

- [GHSA-j687-52p2-xcff](https://github.com/advisories/GHSA-j687-52p2-xcff) · CVE-2026-41067 · faixa `<6.1.6`.
- [GHSA-xr5h-phrj-8vxv](https://github.com/advisories/GHSA-xr5h-phrj-8vxv) · CVE-2026-45028 · faixa `<6.1.10`.
- [GHSA-jrpj-wcv7-9fh9](https://github.com/advisories/GHSA-jrpj-wcv7-9fh9) · CVE-2026-54298 · faixa `<6.4.6`.
- [GHSA-f48w-9m4c-m7f5](https://github.com/advisories/GHSA-f48w-9m4c-m7f5) · CVE-2026-59729 · faixa `<7.0.6`.
- [GHSA-7pw4-f3q4-r2p2](https://github.com/advisories/GHSA-7pw4-f3q4-r2p2) · CVE-2026-59727 · faixa `>=3.10.0 <7.0.4`.
- [GHSA-4g3v-8h47-v7g6](https://github.com/advisories/GHSA-4g3v-8h47-v7g6) · CVE-2026-73422 · faixa `>=2.9.0 <=7.0.9`.
- [GHSA-2pvr-wf23-7pc7](https://github.com/advisories/GHSA-2pvr-wf23-7pc7) · CVE-2026-54299 · faixa `<6.4.6`.
- [GHSA-8hv8-536x-4wqp](https://github.com/advisories/GHSA-8hv8-536x-4wqp) · CVE-2026-50146 · faixa `<6.3.3`.
- [GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) · sem CVE informado pelo registro consultado · faixa `<7.2.8`.
- [GHSA-376h-93r7-7g6f](https://github.com/advisories/GHSA-376h-93r7-7g6f) · CVE-2026-84376 · faixa `<=7.2.3`.
- [GHSA-98hj-9722-w3j8](https://github.com/advisories/GHSA-98hj-9722-w3j8) · CVE-2026-114128 · faixa `<7.3.2`.
- [GHSA-mh32-jxcr-mh9f](https://github.com/advisories/GHSA-mh32-jxcr-mh9f) · CVE-2026-126361 · faixa `<=7.4.4`.
- [GHSA-r3h5-4585-7x3w](https://github.com/advisories/GHSA-r3h5-4585-7x3w) · CVE-2026-126364 · faixa `>=5.14.3 <=7.4.6`.
