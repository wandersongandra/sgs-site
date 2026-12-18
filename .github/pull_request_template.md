## Onda 1 — fundação multipágina, legais e catálogo

### Escopo

- [x] Rotas `/`, `/modulos/`, `/privacidade/`, `/termos/` e `404`
- [x] Catálogo tipado com 22 módulos e IDs estáveis
- [x] Navegação cross-page, breadcrumbs e links legais
- [x] Canonical, JSON-LD condicional, robots e sitemap
- [x] `_headers` com segurança, cache e noindex explícito para pages.dev
- [x] CI com quality, build/static e browser gates

### Segurança e veracidade

- [x] Sem dependências novas
- [x] Sem backend, formulário, analytics ou mudança no app
- [x] Sem CNPJ, endereço, DPO ou preços inventados
- [x] Campos legais ausentes no repositório permanecem declarados como pendência

### Validação

- [x] `npm run typecheck`
- [x] `npm run lint:syntax`
- [x] `npm run test:static`
- [x] `npm run test:indexing:noindex`
- [x] `npm run test:indexing:index`
- [x] `npm audit --audit-level=moderate`
- [ ] `npm run test:e2e` local — depende do Chromium disponível
- [ ] CI browser gate — obrigatório antes do merge

### Pendências fora do repositório

- [ ] Confirmar dados jurídicos oficiais antes de substituir o texto provisório das páginas legais
- [ ] Validar domínio, SSL, regras Cloudflare Pages e Search Console após publicação
