# Publicação: Netlify

Decisão de 2026-12-22, pendente da confirmação do dono ao publicar.

## Por que Netlify

- O plano grátis permite uso comercial. São 300 créditos por mês: cada publicação em produção gasta 15, cada GB de tráfego 20 e cada 10 mil requisições 2. Sem créditos, os sites param até o mês seguinte.
- A documentação declara suporte a Cache Components, Server Actions e proxy no Node (não cita a versão 16.5).
- **Cloudflare, descartada por enquanto:** o adaptador `@opennextjs/cloudflare` tem um bug aberto com `cacheComponents` + `partialPrefetching`, que este projeto usa ([issue 1558](https://github.com/opennextjs/opennextjs-cloudflare/issues/1558)), e trata o `proxy.ts` como experimental.

## Configuração no repositório

- `netlify.toml`: comando `npm run build` (inclui o `postbuild`, que falha se houver segredo ou gabarito no navegador).
- `.node-version`: Node 24.
- O build roda na Netlify, a partir do GitHub. No Windows, o empacotamento do `proxy.ts` falha ([issue 3575](https://github.com/opennextjs/opennextjs-netlify/issues/3575)).

## Variáveis

| Nome | Quando | Observação |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | antes da primeira publicação | pública por definição |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | antes da primeira publicação | pública por definição |
| `SUPABASE_SECRET_KEY` | opcional | só para "Apagar minha conta"; marcar como secreta |

Não cadastrar `AZURE_*` nem `E2E_*`.

## Supabase (Authentication → URL Configuration)

- Site URL: `https://SITE.netlify.app`
- Redirect URLs: `https://SITE.netlify.app/auth/callback` e `http://localhost:3000/auth/callback`

Sem isso, o link do e-mail volta para o endereço errado e o login não termina.

## Limites conhecidos

- O e-mail padrão do Supabase só chega a membros da organização, até 2 por hora. Para convidar outras pessoas é preciso um SMTP próprio.
- O projeto grátis do Supabase pausa após uma semana sem uso, e com ele o login e as aulas.
- Há relatos de pré-carregamento em laço com Next 16.3 ([issue 3573](https://github.com/opennextjs/opennextjs-netlify/issues/3573)): conferir a aba Rede e o consumo de créditos logo após publicar. A correção relatada é `prefetch={false}` em `src/components/nav/local-link.tsx`.
- Se um build com cache falhar com ENOENT, usar "Clear cache and deploy".
