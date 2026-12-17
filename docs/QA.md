# Relatório de QA — SGS Segurança (Redesign Comercial SaaS v2)

## Ambiente e Build
- **Branch isolada:** `cursor/sgs-redesign-misto` (sem merge em `main`, sem deploy em produção)
- **Framework:** Astro `7.5.2` (build estático com geração automática de `_headers`, `robots.txt` com `Disallow: /` em preview e `sitemap.xml`)
- **Typecheck:** `npx astro check` — **0 erros, 0 avisos**
- **Segurança de dependências:** `npm audit --audit-level=moderate` — **0 vulnerabilidades**

## Checklist de Qualidade (Preview Local e Live)
- **Acessibilidade (`@axe-core/playwright`):**
  - Desktop `1440x900`: **0 violações**
  - Mobile `390x844`: **0 violações**
  - Mobile com menu aberto: **0 violações**
- **Estabilidade e Rede:**
  - Erros de console / `pageerror`: **0**
  - Requisições de rede com falha: **0**
  - Overflow horizontal (`scrollWidth > innerWidth`): **false** em desktop e mobile
- **Interações testadas:**
  - Troca de abas em `#modulos` (ex.: `Campo e operação` → `Controle de documentos`)
  - Simulador de modo offline (`Simular sem internet` → `Sem internet · Fila local (3)` → `Restaurar conexão`)
  - Abertura e fechamento do menu mobile (`aria-expanded`, tecla `Escape`)
- **Veracidade e CTA:**
  - Único CTA de contato: WhatsApp `https://wa.me/553186937268` (`(31) 8693-7268`)
  - Sem preços (apenas "Planos sob consulta"), sem métricas/clientes/depoimentos fictícios
  - Todos os 22 módulos e 5 frentes derivados de `src/data/content.ts`
- **SEO e Cabeçalhos:**
  - JSON-LD `Organization`, `WebSite`, `SoftwareApplication` e `FAQPage`
  - Preview marcado como `noindex, nofollow` via meta e `X-Robots-Tag`
  - CSP estrita com hash SHA-256 dos scripts inline em `_headers`
