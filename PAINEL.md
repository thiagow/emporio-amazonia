# Painel administrativo do catálogo

Spec: `docs/superpowers/specs/2026-12-15-amazonia-painel-admin-design.md`.

- **Supabase:** projeto `amazonia-emporio` (`dvpbcemapniswwmokkjj`, São Paulo). Schema em `supabase/migrations/`, função de publicação em `supabase/functions/publicar/`.
- **Painel:** `/admin` do próprio site, com login por e-mail e senha. Só entra quem está na tabela `admins`.
- **Site:** antes de cada build, `src/lib/sincronizar.mjs` traz os produtos e as fotos do Supabase para `src/data/catalogo.gerado.json` e `src/assets/produtos/`. Os dois ficam fora do git. Sem as variáveis abaixo, o build para com uma mensagem.

## Configuração (uma vez)

1. **Criar o admin.** No Supabase, vá em Authentication > Users > Add user, informe e-mail e senha e marque "Auto confirm". Depois, no SQL Editor:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'email-do-admin@exemplo.com';
   ```
2. **Ligar o site ao Git no Netlify.** Crie o site a partir do repositório no GitHub, com estes valores:
   - Base directory: vazio (raiz do repositório)
   - Build command: `npm run build`
   - Publish directory: `dist`

   Em Environment variables, defina `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`, ambos copiados do `.env.example` e de Settings > API Keys do Supabase.
3. **Criar o build hook.** No Netlify, vá em Site configuration > Build & deploy > Build hooks > Add build hook e copie a URL. No Supabase, vá em Edge Functions > Secrets e crie `NETLIFY_BUILD_HOOK` com essa URL.
4. **Liberar a redefinição de senha.** No Supabase, vá em Authentication > URL Configuration e informe a URL do site em Site URL. Em Redirect URLs, adicione `https://<domínio>/admin/`.

## Uso

Para editar os produtos, entre em `/admin`, edite e clique em **Publicar no site**. O Netlify gera o site de novo em cerca de 1 a 2 minutos. Se esse build falhar, a versão anterior continua no ar.

## Comandos

- `node --test src/lib/unidades.test.mjs src/admin/slug.test.mjs`: testes de unidade, mensagem e validação.
- `node --env-file=.env scripts/verificar-rls.mjs`: confere que a chave pública só lê o que está publicado.
- `scripts/migrar-sql.mjs`: gerou a migração inicial a partir do antigo `produtos.json`. Fica guardado só como histórico.

## Observações

- O aviso do Supabase sobre `is_admin()` (SECURITY DEFINER executável por `anon`) é esperado. A função só responde verdadeiro ou falso para o próprio login, e as regras de leitura pública dependem dela.
- Gergelim e tâmaras foram migrados como rascunho e sem foto. Para entrarem no site, basta enviar a foto e publicar pelo painel.
