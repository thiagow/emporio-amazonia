# Painel administrativo do catálogo — Empório Amazônia

Data: 2026-12-15 · Site: `amazonia-emporio/catalogo` · Status: aprovado pelo usuário em conversa.

## Objetivo

A loja cadastra e edita os produtos exibidos no site sem mexer em código. Os produtos fixos de `src/data/produtos.json` migram para o Supabase do usuário. Mudanças acontecem algumas vezes por semana.

## Decisões

| Tema | Decisão |
|---|---|
| Atualização do site | Rebuild automático: o painel chama uma Edge Function que dispara o build hook do Netlify. O site segue estático (SEO, LCP e prateleira 3D intactos). |
| Login | E-mail e senha (Supabase Auth). Sem cadastro público; acesso só para quem está na tabela `admins`. Um perfil único: todo admin pode tudo. |
| Onde fica o painel | `/admin` no mesmo projeto Astro: página estática, `noindex`, fora do sitemap, fala com o Supabase pelo navegador (`supabase-js`). |
| Unidade de medida | Campo `unidade_medida` (`unidade`, `peso`, `volume`) substitui o booleano `granel`. |
| Fora do escopo | `negocio.json` (endereço, WhatsApp, horários) continua em arquivo. Permissões por papel. |

## Dados

```
categorias 1 ── N produtos 1 ── N variantes
admins (user_id → auth.users)
publicacoes (histórico dos rebuilds)
```

**categorias**: `id` uuid PK · `slug` texto único · `nome` texto · `ordem` int.

**produtos**: `id` uuid PK · `slug` texto único · `nome` texto obrigatório · `categoria_id` FK → categorias (restrict) · `fato` texto · `uso` texto · `foto_path` texto (caminho no bucket `produtos`) · `foto_alt` texto · `unidade_medida` enum `unidade|peso|volume` (padrão `unidade`) · `passo` int · `quantidade_max` int · `preco_referencia` numeric (por kg ou por litro) · `publicado` bool · `ordem` int · `criado_em`, `atualizado_em` timestamptz.

Restrições (`check`): em `peso`/`volume`, `passo > 0` e `quantidade_max` (se houver) múltiplo de `passo`; em `unidade`, `passo`, `quantidade_max` e `preco_referencia` nulos; preços ≥ 0.

**variantes**: `id` uuid PK · `produto_id` FK → produtos (cascade) · `rotulo` texto · `preco` numeric nulo = "consulte" · `ordem` int. Só para produtos `unidade` (trigger recusa variante em produto peso/volume; ao trocar a unidade o painel avisa e apaga as variantes).

**admins**: `user_id` PK FK → auth.users · `email` · `criado_em`. Preenchida pelo dono no painel do Supabase.

**publicacoes**: `id` · `pedido_por` uuid · `pedido_em` timestamptz · `status` (`enviado|falhou`) · `detalhe` texto.

**Acesso (RLS)**
- `anon`: lê categorias, produtos publicados e as variantes deles.
- Admin (`is_admin()`): lê e grava tudo, incluindo `publicacoes`.
- Bucket `produtos`: leitura pública; envio e remoção só admin.

## Exibição por unidade

| unidade_medida | Cadastro | Etiqueta | WhatsApp |
|---|---|---|---|
| unidade | variantes (rótulo, preço) | variante + 1, 2, 3… | `• 2x Mel puro Mel do Sol (200 g)` |
| peso | passo, máximo, preço/kg | − 100 g + · "R$ x/kg" | `• 400 g de Nozes` |
| volume | passo, máximo, preço/L | − 50 mL + · "R$ x/L" | `• 250 mL de Óleo de coco` |

Peso a partir de 1000 g aparece em kg ("1,5 kg"); volume a partir de 1000 mL em L.

## Painel `/admin`

- **Login**: e-mail, senha, "Esqueci minha senha" (e-mail de redefinição do Supabase). Após entrar, se não estiver em `admins`: "Sem acesso" e sai.
- **Produtos**: lista com foto, nome, categoria, unidade, preço e situação; filtro por categoria, busca, alerta de publicado sem foto; setas para ordenar no corredor.
- **Produto**: nome (slug gerado, editável), categoria, fato, uso, unidade com o bloco correspondente, foto com prévia e alt, publicado, apagar com confirmação.
- **Categorias**: criar, renomear, ordenar, apagar só se vazia.
- **Topo**: "N alterações não publicadas" (produtos/categorias com `atualizado_em` posterior à última publicação), botão **Publicar no site**, data da última publicação.
- **Fotos**: JPG/PNG/WebP até 5 MB, reduzidas no navegador para 1600 px (WebP) antes do envio. Troca apaga a antiga só depois que a nova sobe.

## Publicação

1. Botão chama a Edge Function `publicar` com o JWT do usuário.
2. A função confere `is_admin`, chama o build hook (segredo `NETLIFY_BUILD_HOOK`) e grava em `publicacoes`.
3. Netlify gera o site (~1–2 min). Build falho não troca o site no ar.

Deploy: o site passa de "arrastar e soltar" para site Netlify ligado ao GitHub (base `clientes/amazonia-emporio/sites/catalogo`). Variáveis: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`.

## Build

`src/lib/catalogo.ts` lê o Supabase com a chave anônima no build e devolve o mesmo formato que os componentes já usam. Fotos remotas são otimizadas pelo Astro (`image.domains`). Supabase fora do ar ou chave ausente: build falha com mensagem clara. Produto publicado sem foto fica fora e é listado no log.

## Migração

Script único lê `produtos.json`, cria categorias, produtos (granel → `peso`, passo 100, máximo 5000) e variantes, e sobe as fotos ao Storage. Depois o `produtos.json` sai do site.

## Erros

Formulário preserva o digitado em falha; sessão expirada volta ao login; validação no formulário espelhada por `check`/`unique` no banco; botão Publicar desativado durante o envio; falha do hook registrada e exibida.

## Testes

- Unitários (`node --test`): conversão linha → produto, ordenação, descarte sem foto, texto de quantidade e linha do WhatsApp para as três unidades.
- RLS: com chave anônima não grava nem lê despublicado.
- Migração: contagens e o site gerado com os mesmos produtos de antes.
- Navegador: login admin, criar produto a granel, salvar; usuário fora de `admins` recusado.
- `npm run verify` aprovado depois da troca.
