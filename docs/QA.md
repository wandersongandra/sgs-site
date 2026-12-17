# QA do redesign (17/12/2026)

Prévia: https://cursor-sgs-redesign-misto.sgs-site-preview.pages.dev (Cloudflare Pages, projeto `sgs-site-preview`, ambiente preview; produção intocada).

| Verificação | Resultado |
| --- | --- |
| `npm run build` (Astro 7.5.2) | OK, 2 páginas |
| `astro check` (TypeScript estrito) | 0 erros, 0 avisos |
| axe-core (WCAG 2.0/2.1/2.2 A/AA + best-practice) 390×844 | 0 violações |
| axe-core 1440×900 | 0 violações |
| axe-core com menu mobile aberto | 0 violações |
| Erros de console / pageerror / requisições falhas | 0 (mobile e desktop) |
| Overflow horizontal | nenhum (scrollWidth = viewport em 390 e 1440) |
| `prefers-reduced-motion` | sem erros, título visível sem animação |
| Cabeçalhos de segurança na prévia | CSP com hash, HSTS, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP, X-Robots-Tag noindex |
| robots.txt / meta robots | `Disallow: /` / `noindex, nofollow` |
| JSON-LD | Organization, WebSite, SoftwareApplication, FAQPage (9 perguntas) |
| WhatsApp | 4 links, todos `wa.me/553186937268` |
| `npm audit` | 0 vulnerabilidades |

Script: `QA_BASE=<url> QA_OUT=shots node scripts/qa-redesign.mjs` (screenshots em `shots/`, fora do git).
