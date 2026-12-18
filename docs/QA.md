# Relatório de QA — SGS Segurança (v3 · Padrão Limpo Comercial SGG)

## Build e Segurança
- **Branch isolada:** cursor/sgs-redesign-misto (sem merge em main, sem deploy em produção)
- **Framework:** Astro 7.5.2
- **Typecheck:** npx astro check — **0 erros, 0 avisos**
- **Dependências:** npm audit --audit-level=moderate — **0 vulnerabilidades**

## QA na Prévia ao Vivo (https://cursor-sgs-redesign-misto.sgs-site-preview.pages.dev/)
- **Acessibilidade (@axe-core/playwright):**
  - Desktop 1440x900: **0 violações**
  - Mobile 390x844: **0 violações**
  - Mobile com menu aberto: **0 violações**
- **Rede, Console e Layout:**
  - Erros de console / pageerror: **0**
  - Requisições de rede com falha: **0**
  - Overflow horizontal: **false** (desktop e mobile)
- **Interações:** troca de abas em #modulos, simulador offline e menu mobile validados ao vivo.
- **Cabeçalhos e SEO:** X-Robots-Tag: noindex, nofollow, CSP estrita com SHA-256 e JSON-LD (Organization, WebSite, SoftwareApplication, FAQPage).
