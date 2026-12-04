# Checklist de lançamento · site comercial SGS

Este documento **não autoriza nem executa publicação**. Mantenha as prévias com `PUBLIC_INDEXABLE=false`, use apenas uma caixa controlada nos testes e não reutilize configuração de produção em branches.

## 1. Projeto Cloudflare Pages e variáveis

Build: `npm run build`; saída: `dist`; Node de referência: `.node-version`; branch de produção: `main` quando houver autorização. Confira `functions/api/lead.ts` e o roteamento do pacote em `dist/_routes.json`.

| Nome no projeto | Tipo e escopo |
|---|---|
| `PUBLIC_INDEXABLE` | Variável de build. `false` por padrão e na prévia. Só virar `true` após o gate técnico e autorização. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Chave pública de build. Use widgets diferentes para teste e produção. Sem chave, WhatsApp e e-mail continuam acessíveis. |
| `TURNSTILE_SECRET_KEY` | Secret da Function, do mesmo widget. |
| `RESEND_API_KEY` | Secret da Function. Escopo só de envio, restrito ao domínio quando disponível. |
| `LEAD_FROM_EMAIL` | Binding da Function; remetente no subdomínio verificado no Resend. Não é um campo preenchido pelo visitante. |
| `LEAD_TO_EMAIL` | Binding da Function; caixa comercial controlada e confirmada. |
| `LEAD_ALLOWED_ORIGINS` | Binding: lista de origens HTTPS exatas, sem barra, separadas por vírgula. O código exige a mesma origem da URL recebida. Adicione www somente se for servir o formulário ali, com hostname correspondente no widget; em caso de redirect canonical, não inclua. |

Nunca registrar token, IP de visitante, corpo do formulário, chave do Resend ou segredo do widget em logs de aplicação. A Function envia ao Turnstile o IP informado pela borda quando disponível. Confirme a política de privacidade, os fornecedores e a retenção efetiva antes de abrir o formulário ao público.

## 2. Rate limiting na zona

Cloudflare Dashboard → Security → WAF → Rate limiting rules, no domínio da zona. Expressão:

```text
(http.host eq "sgsseguranca.com.br" and http.request.method eq "POST" and http.request.uri.path eq "/api/lead")
```

- Característica: endereço IP; avaliação: 5 solicitações em 60 segundos, **se a janela estiver disponível no plano**. Ação inicial: bloquear temporariamente, revisar em testes com redes compartilhadas e registrar exceções por procedimento. Não simular contador dentro da Function.
- Se um segundo host realmente servir a rota, **incluí-lo de forma explícita** na regra e revisar widget, configuração de origens e canonical.
- A zona própria não protege automaticamente o domínio técnico `pages.dev`. Não forneça segredos ou allowlist de produção à prévia; avalie restringir o domínio técnico antes do lançamento.

## 3. DNS do remetente Resend

1. Cadastre o subdomínio de envio escolhido no Resend, por exemplo `mail.sgsseguranca.com.br`. Evite mudar MX e SPF do domínio principal se ele já recebe e-mail.
2. Publique **os registros exatos gerados pelo painel** do Resend. O SPF é TXT no host de retorno informado; se o painel solicitar MX para retorno, publique-o apenas nesse host. Não crie dois TXT SPF no mesmo nome. O DKIM usa o seletor e o valor fornecidos pelo Resend; não invente seletor ou chave, nem aplique proxy aos registros de autenticação.
3. Verifique o DMARC aplicável ao domínio do remetente, incluindo herança da política do domínio raiz. Se a organização optar por DMARC próprio no subdomínio, publique TXT em `_dmarc.mail.sgsseguranca.com.br`; monitore inicialmente conforme a política da empresa e avance a aplicação só após confirmar alinhamento SPF/DKIM e demais remetentes autorizados. Defina o destino de relatórios com o responsável pelo domínio.
4. Aguarde o status verificado no Resend. Envie somente um teste autorizado a uma caixa de teste controlada. Confirme a recepção e `Authentication-Results` (SPF, DKIM, DMARC), além do evento do provedor. Aceite do Resend sozinho não comprova entrega.
5. Confira HTTPS e certificados atuais de **todos os subdomínios**, inclusive o app, antes de liberar HSTS com `includeSubDomains`. A palavra `preload` no cabeçalho não inscreve o domínio em nenhuma lista. Não solicite inscrição sem uma decisão separada.

Referências: [domínios do Resend](https://resend.com/docs/dashboard/domains/introduction), [cabeçalhos Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/) e [validação Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## 4. Verificações HTTP antes de indexar

Rode **apenas após um deploy futuro autorizado**, com `BASE` apontando para a prévia ou ambiente sob sua administração. Nenhum comando abaixo envia lead:

```sh
BASE=https://HOST-DE-HOMOLOGACAO
curl -fsS -D - -o /dev/null "$BASE/"
curl -fsS -D - -o /dev/null "$BASE/demonstracao/"
curl -fsS "$BASE/robots.txt"
curl -fsS "$BASE/sitemap-index.xml"
curl -sS -D - -o /dev/null -w '404 HTTP %{http_code}\n' "$BASE/rota-inexistente-para-validacao/"
curl -sS -D - -o /dev/null -w 'GET /api/lead HTTP %{http_code}\n' "$BASE/api/lead"
```

Na prévia: confirmar `X-Robots-Tag: noindex, nofollow`, meta robots, `Disallow: /` e sitemap vazio. Na API: GET é `405`, sem cache e noindex. Na rota ausente: status 404 e página dedicada, não fallback de aplicação. Compare o bundle e o HTML com o commit aprovado, mantenha uma versão anterior identificada e documente como restaurar o deploy anterior.

Após liberar indexação em produção: o índice XML referencia o sitemap filho; apenas páginas canônicas reais aparecem; API e 404 continuam fora do índice. Confirme isso no domínio público antes de enviar o sitemap ao Search Console.

## 5. Go/No-Go

**NO-GO para publicação neste PR.** O relatório [de dependências](SECURITY-DEPENDENCIES.md) separa os avisos de build/desenvolvimento do código enviado ao navegador e à Function. Há alertas em Astro 5 e ferramentas transitivas; manter uma decisão explícita de segurança antes da publicação, sem trocar de versão major neste branch. Também faltam configuração real de Pages/Turnstile/Resend/WAF, teste de entrega e validação HTTP no ambiente administrado. Nenhum desses controles foi configurado remotamente por este PR.
