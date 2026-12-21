# Segurança

## Cabeçalhos (gerados em `dist/_headers` pela integração `sgs-prod-files` em `astro.config.mjs`)
| Cabeçalho | Valor |
| --- | --- |
| Content-Security-Policy | `default-src 'self'`; `script-src 'self'` + hash SHA-256 do único script inline; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'none'`; `frame-ancestors 'none'` |
| Strict-Transport-Security | `edgePolicy.hsts.value` (`max-age=31536000; includeSubDomains`) como fallback declarado no repositório |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| Cross-Origin-Opener-Policy | `same-origin` |
| Cross-Origin-Resource-Policy | `same-origin` |
| X-Permitted-Cross-Domain-Policies | `none` |
| X-Robots-Tag | `noindex, nofollow` (enquanto `PUBLIC_INDEXABLE` não for `true`) |

Além da regra ampla de preview, o `_headers` contém regras específicas para `https://:project.pages.dev/*` e `https://:version.:project.pages.dev/*`. Elas removem (`! X-Robots-Tag`) uma eventual herança e aplicam `noindex, nofollow` às URLs pages.dev, inclusive quando um build indexável é gerado para validação local.

`style-src` mantém `'unsafe-inline'` porque o Astro injeta CSS inline; o site não recebe entrada de usuário e não usa biblioteca de motion que escreva transformações inline.

### HSTS e precedência do edge

`src/data/site.ts` declara o fallback usado pelo `_headers` e pelo verificador. A política efetiva pode ser acrescentada ou sobrescrita pela zona Cloudflare; por isso o valor do arquivo não substitui a medição no edge. A política **A** foi aplicada na zona: `max-age=31536000; includeSubDomains`, com `Preload` desligado.

Medição read-only da Onda 2.3 (20/12/2026), feita com `curl -sSIL --max-time 20` e validação TLS padrão:

| Alvo | Resultado medido | HSTS medido |
| --- | --- | --- |
| `https://sgsseguranca.com.br/` | `200` | `max-age=31536000; includeSubDomains` |
| `https://www.sgsseguranca.com.br/` | `301 → https://sgsseguranca.com.br/`, final `200` | `max-age=31536000; includeSubDomains` |
| `https://sgsseguranca.com.br/onda-23-404-probe/` | `404` | `max-age=31536000; includeSubDomains` |
| `https://app.sgsseguranca.com.br/` | `307 → /login`, final `200` | `max-age=31536000; includeSubDomains` |

Nenhuma das quatro respostas continha o token `preload`. O inventário de hosts foi limitado aos subdomínios referenciados no repositório/documentação (`www`, `app`); qualquer outro hostname DNS continua pendente de confirmação humana. A política da zona tem precedência sobre o fallback do repositório, e a reversão deve ser feita no painel Cloudflare; reduzir max-age não apaga imediatamente uma política já memorizada pelos navegadores.

## Dependências
- Astro atualizado de 5.18 para **7.5.2** (o 5.x tinha alerta crítico no `npm audit`).
- `overrides` para `css-what@^8.1.0` (dependência transitiva do svgo, usada só no build).
- `npm audit`: **0 vulnerabilidades** (produção e desenvolvimento) em 18/12/2026.

## Outros
- Sem segredos, sem `.env`, sem chamadas a APIs externas no site institucional. Fontes self-hosted; WhatsApp, e-mail e o app são links externos voluntários.
- Links externos com `rel="noopener noreferrer"`.
- O CI executa `npm audit --audit-level=moderate` antes do typecheck e do build.
