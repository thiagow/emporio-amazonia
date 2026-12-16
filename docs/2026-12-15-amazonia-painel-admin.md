# Painel administrativo Amazônia — plano de implementação

> Spec: `docs/superpowers/specs/2026-12-15-amazonia-painel-admin-design.md`. Execução inline (pedido do usuário: prosseguir até concluir, economizando crédito): o código vive nos arquivos, não repetido aqui.

**Goal:** catálogo lido do Supabase no build, com painel `/admin` (e-mail e senha) e publicação por build hook.

**Architecture:** Supabase `amazonia-emporio` (`dvpbcemapniswwmokkjj`, sa-east-1): schema + RLS + bucket via migrations versionadas em `supabase/migrations/`. O Astro lê com a chave publicável no build; o painel é uma página estática com `supabase-js`; Edge Function `publicar` dispara o hook.

**Tech Stack:** Astro 7, `@supabase/supabase-js` 2, Supabase Postgres/Auth/Storage/Edge Functions, Netlify.

## Global Constraints
- Site nunca importa do `_studio/`; credenciais nunca em arquivo versionado nem no chat.
- Chave pública só a publicável/anon; `.env` fora do git.
- `unidade_medida` ∈ `unidade|peso|volume`; granel migrado como `peso`, passo 100, máximo 5000.
- Formato da mensagem: `• 2x Nome (rótulo)`, `• 400 g de Nome`, `• 250 mL de Nome`; ≥1000 vira kg/L com vírgula.

Base de caminhos: `clientes/amazonia-emporio/sites/catalogo/` (abaixo, `S/`).

### Task 1: Schema, RLS e bucket
**Files:** Create `S/supabase/migrations/0001_catalogo.sql`.
- Tabelas, enum, checks, trigger de variante, `atualizado_em`, `is_admin()`, políticas, bucket `produtos`.
- Aplicar com `apply_migration`; conferir `get_advisors security` sem alertas de RLS.

### Task 2: Mapeamento linha → produto (TDD)
**Files:** Create `S/src/lib/unidades.mjs`, `S/src/lib/unidades.test.mjs`.
**Produces:** `qtdTexto(unidade, qtd) → string`, `linhaPedido(item) → string`, `precoRef(unidade, valor) → string|null`, `montarCatalogo(categorias, produtos, variantes) → {categorias, produtos}`.
- Teste: `node --test S/src/lib/unidades.test.mjs`.

### Task 3: Migração dos dados e fotos
**Files:** Create `S/scripts/migrar.mjs`, `S/scripts/verificar-rls.mjs`.
- Dados via SQL gerado a partir de `produtos.json`; fotos via Storage com política temporária de envio, removida em seguida.
- Conferir contagens (7 categorias, 11 produtos) e RLS anônima.

### Task 4: Site lendo do Supabase
**Files:** Modify `S/src/lib/catalogo.ts`, `S/src/components/Etiqueta.astro`, `S/src/components/Pedido.astro`, `S/astro.config.mjs`, `S/package.json`; Create `S/.env.example`; Delete `S/src/data/produtos.json`.
- Build falha com mensagem clara sem env; fotos remotas otimizadas (`image.remotePatterns`).
- `npm run build -w …` com os mesmos produtos.

### Task 5: Painel `/admin` e Edge Function
**Files:** Create `S/src/pages/admin.astro`, `S/src/admin/*.ts`, `S/supabase/functions/publicar/index.ts`.
- Login, lista, formulário, categorias, publicar. `noindex`, fora do sitemap.
- Testar no navegador com usuário de teste criado pelo usuário.

### Task 6: Verificação e entrega
- `npm run verify -- amazonia-emporio/catalogo --sem-lighthouse`; docs do site (`jornada.md`) e instruções de deploy Netlify; commit, PR.
