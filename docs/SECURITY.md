# Segurança

## Cabeçalhos (gerados em `dist/_headers` pela integração `sgs-prod-files` em `astro.config.mjs`)
| Cabeçalho | Valor |
| --- | --- |
| Content-Security-Policy | `default-src 'self'`; `script-src 'self'` + hash SHA-256 do único script inline; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'none'`; `frame-ancestors 'none'` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| X-Content-Type-Options | `nosniff` |
| X-Frame-Options | `DENY` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=(), usb=()` |
| Cross-Origin-Opener-Policy | `same-origin` |
| Cross-Origin-Resource-Policy | `same-origin` |
| X-Permitted-Cross-Domain-Policies | `none` |
| X-Robots-Tag | `noindex, nofollow` (enquanto `PUBLIC_INDEXABLE` não for `true`) |

Além da regra ampla de preview, o `_headers` contém regras específicas para `https://:project.pages.dev/*` e `https://:version.:project.pages.dev/*`. Elas removem (`! X-Robots-Tag`) uma eventual herança e aplicam `noindex, nofollow` às URLs pages.dev, inclusive quando um build indexável é gerado para validação local.

`style-src` mantém `'unsafe-inline'` porque o Astro injeta CSS inline e o GSAP escreve estilos inline; o site não recebe entrada de usuário.

## Dependências
- Astro atualizado de 5.18 para **7.5.2** (o 5.x tinha alerta crítico no `npm audit`).
- `overrides` para `css-what@^8.1.0` (dependência transitiva do svgo, usada só no build).
- `npm audit`: **0 vulnerabilidades** (produção e desenvolvimento) em 18/12/2026.

## Outros
- Sem segredos, sem `.env`, sem chamadas a APIs externas no site institucional. Fontes self-hosted; WhatsApp, e-mail e o app são links externos voluntários.
- Links externos com `rel="noopener noreferrer"`.
- O CI executa `npm audit --audit-level=moderate` antes do typecheck e do build.
