---
nivel: alto
degrau: T3
escopo: site
publicacao: netlify
teto_geracao_creditos: 0
aprovado: 2026-11-18
---

# Estudo — amazonia-emporio/catalogo

Criado em 2026-11-17. Fonte única das decisões do site. `brief.md`, `jornada.md` e `brand/DESIGN.md` são derivados deste arquivo e saem na mesma passada. Como preencher: `.claude/skills/site-maker/references/estudo-modelo.md`. Na aprovação única o Claude grava `aprovado` aqui e as datas dos arquivos derivados.

## Decisões travadas

- **Nível:** alto · **degrau:** T3 (padrão do nível).
- **Escopo:** site (catálogo de uma página, com carrinho que monta o pedido e abre o WhatsApp).
- **Publicação:** Netlify.
- **Teto de geração (Higgsfield):** 0 créditos. O usuário citou o Google Flow como opção para imagens extras: feito pelo usuário, sempre a partir da foto real do produto da loja como referência (teardown reverso, `CLAUDE.md`, Geração): o produto fica igual ao real (rótulo, embalagem, cor, formato) e muda só fundo, luz e enquadramento. Produto inventado ou sem foto real de referência não entra. Decisão do usuário em 2026-11-18.
- **WhatsApp do pedido:** `5562993154356` (o da bio do Instagram), escolhido pelo usuário em 2026-11-17.
- **Endereço publicado:** o da ficha do Google enviada pelo usuário (Av. W-5, Sítios Santa Luzia, Aparecida de Goiânia, 74922-685), na seção "A loja" que substitui a placa de consulta; pedido do usuário em 2026-11-18. Horário segue pendente.
- **Direção revista (usuário, 2026-11-18):** "não falamos apenas de um catálogo, mas de um site que explica, convence e vende". A gramática continua galeria-catalogo (o produto real é o herói), com atos de argumento entre a prateleira e os corredores; ver 4.1.
- **Pasta:** `clientes/amazonia-emporio/sites/catalogo`, branch `amazonia-emporio`.

---

# PACOTE DE DECISÃO

O build lê só esta metade.

## 1. O negócio, o público e a frase

- **Negócio:** loja de produtos naturais em Aparecida de Goiânia (GO): castanhas, grãos e sementes, chás, encapsulados, nutracêuticos e uma linha de marca própria (Whey Protein Natural). Fonte: bio e destaques do Instagram, ficha do Google.
- **Público e estágio:** moradores de Aparecida e da região sul de Goiânia que já compram natural e já conversam com a loja pelo Instagram. Sabem o que querem; o atrito é descobrir **o que a loja tem** e escrever o pedido item por item no WhatsApp. Estágio: consciente do produto, decidindo onde e como comprar.
- **Objetivo:** transformar a visita em um pedido completo no WhatsApp da loja, já escrito.
- **CTA principal:** `Montar pedido` (leva ao catálogo). A ação final do carrinho é `Enviar pedido no WhatsApp` (botão de envio, também `data-cta`).
- **A frase:** *"Tudo o que o Empório tem está aqui; eu escolho, e o pedido chega pronto no WhatsApp da loja."* Aparece na placa do hero (versão curta) e no passo a passo.

## 2. Direção criativa

**Recomendada: galeria / catálogo** (`_studio/estilos/galeria-catalogo.md`). A pergunta do visitante é "o que vocês têm?". Custo: tokens; a técnica de T3 é código (WebGL), sem geração. Proíbe: ato fixado de argumento, frase única de hero, texto sobre mídia com scrim, persuasão nas etiquetas. Toda etiqueta de produto segue o mesmo esquema (nome · fato · medida), sem "qualidade que você sente".

**Alternativa: editorial em capítulos**, com uma categoria por capítulo e banda que cresce em cada abertura. Descartada como recomendação: alonga a rolagem até o produto, e o visitante desta loja já sabe o que procura.

Referências analisadas no acervo: `phantom-land` (grade 3D arrastável, base do padrão `grade-3d-arrastavel`), `square` e `seed` (varejo, nota 8 e 5: etiqueta factual e foto de produto em fundo limpo). Ver seção 9.

**Movimento-assinatura:** *a prateleira do Empório*. A abertura é uma parede curva de potes e pacotes que o visitante arrasta como quem passa a mão pela prateleira. Tocar num produto leva direto à etiqueta dele no catálogo, com o botão de adicionar.

**Fingerprint:**

| Dimensão | Valor |
|---|---|
| gramatica | galeria-catalogo |
| navegacao | indice de objetos |
| hero | prateleira 3d arrastavel |
| atos | 1 prateleira + 4 motivos + corredores com uso + 1 orbita |
| fechamento | placa de consulta |
| assinatura | prateleira curva arrastavel que entrega cada pote direto no carrinho do whatsapp |

**Teste da troca de logo:** trocando "Empório Amazônia" por outra loja natural, a estrutura serviria; o que prende o site a esta marca: as fotos dos produtos reais da loja na prateleira, o verde-floresta e o petróleo do logo e dos destaques, as categorias exatas dos destaques do Instagram, a linha Whey Protein Natural de marca própria com os ingredientes do rótulo e o WhatsApp da loja no pedido. Sem as fotos reais, o site falha neste teste: por isso as fotos são bloqueantes (seção 8).

### 2.1 Ambição

**Degrau: T3** (padrão do nível alto).

| Seção | Técnica | Padrão | Gatilho | Reserva (sem JS, toque, reduzido) | Razão |
|---|---|---|---|---|---|
| Prateleira (hero) | WebGL: parede curva instanciada com atlas das fotos dos produtos, arrastável com inércia | `grade-3d-arrastavel` adaptado | ponteiro e toque (arrastar), roda; foco por teclado | lista HTML de produtos sempre no DOM; sem WebGL, com movimento reduzido ou pelo botão "Lista", vira grade rolável de fotos com links para as etiquetas | o visitante vê de uma vez **tudo o que a loja tem**, que é a primeira metade da frase |
| Whey Protein Natural | ingredientes em órbita lenta em volta da foto do pote, com o texto sempre de pé | `ingredientes-orbitais` | entrada na tela | ingredientes em lista sob a foto | mostra o que a marca própria tem dentro sem texto de propaganda |
| Catálogo | reveal por objeto, tilt na foto (só mouse), contador do carrinho que pula ao adicionar | motor (`data-sc-in`, `tilt`, `count`) | entrada na tela, clique | tudo visível, sem translação | o carrinho reage na hora: o visitante sente que o pedido está sendo montado |

**Adaptações do `grade-3d-arrastavel`** (a ficha é de portfólio em tela cheia): (1) a seção tem altura `100svh` no fluxo da página, não `position: fixed`, e a página continua rolando para o catálogo; (2) no celular o canvas usa `touch-action: pan-y`: o arraste horizontal move a prateleira e o vertical rola a página, porque `touch-action: none` prenderia o visitante no hero; (3) o clique não abre página: rola até `#p-<slug>` e destaca a etiqueta; (4) rótulo no atlas = nome do produto e a medida, sem índice.

**Fora do degrau acima (T4):** cadeia de cenas gerada (um voo pela floresta até a loja). Fica fora porque o teto é 0, a gramática de catálogo proíbe mais de um scrub e o visitante quer o produto, não um filme.

**Custo:** T3 escolhido ≈ 188 KB gzip de Three.js e da cena (dentro de `js_3d_kb` 200), baixados só quando o canvas aparece, mais o atlas montado em tempo real das fotos (12 a 16 fotos WebP de 640 px, ≈ 0,5 MB). Carrinho em JS próprio ≈ 4 KB. Motor e órbita dentro de `js_kb` 100. O T4 custaria geração paga e 3 a 8 MB de vídeo.

**Kit de microinterações:** botões com hover só com ponteiro fino, pressão `scale(.97)` na origem central e saída mais curta que a entrada; "Adicionar" troca para "Adicionado ✓" por 1,2 s e o contador do botão do pedido pula; a gaveta do pedido entra pela direita em 280 ms e sai em 200 ms, interrompível, sem salto de layout; seletor de quantidade com estados de foco; FAQ em acordeão com entrada e saída assimétricas; `.sc-grain` só na prateleira e na placa de consulta.

## 3. Sistema visual

| Papel | OKLCH | Hex | Procedência |
|---|---|---|---|
| `--sc-canvas` | `oklch(0.961 0.012 122)` | `#f2f4ec` | folha do logo (`#88a757`) clareada até papel; fundo das fotos de produto em fundo branco |
| `--sc-surface` | `oklch(0.989 0.008 118)` | `#fbfcf7` | mesma matiz, superfície da etiqueta e da gaveta |
| `--sc-ink` | `oklch(0.247 0.040 158)` | `#10251a` | círculo verde-floresta do logo (`#001903`), um degrau mais claro para texto |
| `--sc-ink-soft` | `oklch(0.452 0.030 142)` | `#4b5b4a` | o mesmo verde dessaturado; texto secundário tingido |
| `--sc-accent` | `oklch(0.392 0.068 190)` | `#014d4b` | petróleo dos círculos de destaque do Instagram (medido: `#014d4b`) |
| `--sc-accent-ink` | `oklch(0.961 0.012 122)` | `#f2f4ec` | canvas sobre o acento |

**Contraste calculado:** ink/canvas 14,54:1 · ink/surface 15,65:1 · ink-soft/canvas 6,54:1 · ink-soft/surface 7,04:1 · accent-ink/accent 8,74:1 · accent/canvas (link) 8,74:1. Delimitação de componente: campos e seletores com borda `--sc-ink-soft` (6,54:1); a etiqueta se separa do fundo pela superfície e por sombra curta `--sc-e1`, sem hairline com sombra larga. O acento ocupa só o botão principal, o botão do pedido e o contador.

**Tipografia (Fontsource, `latin`, variável):** display **Bricolage Grotesque** (41 KB): grotesca com desenho de mão, que conversa com etiqueta de mercearia e com os títulos em caixa-alta dos posts; texto **Instrument Sans** (30 KB). Total ≈ 71 KB. O logo (serifa clássica) fica como imagem; a serifa não vira voz do site, para não cair no grupo "fundo creme com serifa".

**Raio:** `--sc-r-sm` 6 px (campos), `--sc-r-md` 12 px (etiquetas e foto), `--sc-r-lg` 20 px (gaveta e placa). **Imagem:** produto recortado em fundo claro, de frente, luz suave; nada de arte de post com texto. **Ícones:** Phosphor `regular` (sacola, mais, menos, lixeira, WhatsApp, x, lista, setas).

## 4. Seções com a copy escrita

| # | Seção | Objeto | Tecnologia | Padrão | Técnica de movimento | Copy final | Assets (arquivo) |
|---|---|---|---|---|---|---|---|
| 0 | Barra | logo, índice, pedido | HTML + SVG | `header-vidro` adaptado | vidro no scroll | ver abaixo | `brand/logos/logo.svg` (pendente) |
| 1 | Prateleira (hero) | produtos vendidos | foto real em atlas WebGL | `grade-3d-arrastavel` adaptado | arrastar com inércia | ver abaixo | `src/assets/produtos/*.webp` |
| 2 | Índice de corredores | categorias | HTML | — | — | ver abaixo | — |
| 3 | Corredores (catálogo) | produtos vendidos | foto real | componente próprio `Etiqueta` | reveal, tilt (mouse) | ver abaixo | idem |
| 4 | Marca própria | pote Whey Protein Natural | foto real + chips | `ingredientes-orbitais` | órbita lenta | ver abaixo | `whey-protein-natural.webp` |
| 5 | Como pedir | passos reais | HTML | `lista-passos-fixa` | passo em destaque | ver abaixo | — |
| 6 | Perguntas | texto | HTML `details` | `faq-acordeao` | acordeão | ver abaixo | — |
| 7 | Placa de consulta + rodapé | dados da loja | HTML | `rodape` | — | ver abaixo | — |
| G | Gaveta do pedido | carrinho | HTML + JS | componente próprio `Pedido` | entra pela direita | ver abaixo | — |

### 0 · Barra

Logo à esquerda (imagem com `alt="Empório Amazônia"`). No centro, o índice que salta, gerado do `produtos.json` só com categorias que têm produto publicado, na ordem: **Castanhas · Grãos e sementes · Chás · Nutracêuticos · Ômega 3 · Mel e doces · Linha própria**. Na prévia aparecem cinco: Castanhas, Grãos e sementes, Nutracêuticos, Mel e doces, Linha própria (`#linha-propria`, a seção 4). No celular o índice vira faixa rolável horizontal logo abaixo da barra. À direita, o botão do pedido: `Pedido (0)`, que **sempre** abre a gaveta (vazia, ela mostra o próprio estado vazio).

### 1 · Prateleira (hero)

Parede curva com as fotos dos produtos. A placa é um elemento HTML **irmão** do canvas, posicionado sobre o canto inferior esquerdo da seção (base, em largura total, no celular), com fundo sólido `--sc-surface` e `z-index` acima do canvas; o canvas recebe ponteiro só na área que a placa não cobre. Composta como uma etiqueta:

**Se as fotos não chegarem:** a prateleira exige ao menos 8 fotos reais distintas (abaixo disso a grade repete capas lado a lado). Com menos de 8, o hero vira `hero-produto-lateral` com a melhor foto real e a mesma placa, e o T3 da prévia fica bloqueado; a prévia não vai para aprovação sem ele.

- **H1:** `Empório Amazônia · produtos naturais em Aparecida de Goiânia`
- **Linha:** `Castanhas, grãos, chás, encapsulados e a nossa linha própria. Escolha aqui e o pedido chega pronto no WhatsApp da loja.`
- **CTA:** `Montar pedido` → `#corredores`
- **Dica:** `Arraste a prateleira · toque num produto para ver` · botão `Lista`

### 2 · Índice de corredores

**H2:** `Corredores do Empório`. Seis atalhos com o nome da categoria e a contagem real de itens publicados (gerada do `produtos.json`, nunca escrita à mão; categoria sem item publicado não aparece).

### 3 · Corredores (catálogo)

Uma seção por categoria, **H2** com o nome da categoria. Cada produto é uma etiqueta com o mesmo esquema, sem exceção:

```
[foto]
Nome do produto
fato curto (origem, composição ou forma de uso, só o que o rótulo ou a loja informa)
medida: [seletor de medida, quando houver mais de uma]
preço (quando a loja informar) · ou "Preço confirmado no WhatsApp"
[ − 1 + ]  [Adicionar]
```

Produtos publicados na prévia (só os vistos no Instagram; o que falta do fato ou da medida fica em branco no site, não inventado):

| Corredor | Produto | Fato da etiqueta | Medida |
|---|---|---|---|
| Castanhas | Nozes | `Sem casca.` (confirmar) | pendente |
| Grãos e sementes | Gergelim | `Semente inteira.` | pendente |
| Grãos e sementes | Psyllium | `Fibra da casca da semente de Plantago ovata.` | pendente |
| Mel e doces | Tâmaras | `Fruta seca, com caroço.` (confirmar) | pendente |
| Mel e doces | Mel puro Mel do Sol | `Mel puro, marca Mel do Sol.` | 200 g (rótulo) |
| Mel e doces | Panettone Belive | `Sem glúten, sem leite, zero adição de açúcar.` (rótulo) | 420 g (rótulo) |
| Nutracêuticos | Óleo de Melaleuca | `Extraído a frio.` (rótulo) | pendente |
| Nutracêuticos | Café termogênico | `Café com especiarias termogênicas.` | pendente |
| Linha própria | Whey Protein Natural | ver seção 4 | pendente |

Corredores **Chás** e **Ômega 3** só entram quando houver ao menos um produto com foto e nome confirmados (pendência).

**Esquema do `src/data/produtos.json`** (fonte única da prateleira, do índice, dos corredores e do JSON-LD):

```json
{
  "categorias": [
    { "id": "castanhas", "nome": "Castanhas", "ordem": 1 }
  ],
  "produtos": [
    {
      "slug": "nozes",
      "nome": "Nozes",
      "categoria": "castanhas",
      "fato": "Sem casca.",
      "foto": "nozes.webp",
      "variantes": [ { "rotulo": "250 g", "preco": null } ],
      "publicado": true
    }
  ]
}
```

Regras: `fato` vazio some da etiqueta; `variantes` vazio esconde o seletor e manda o item sem medida; `preco: null` mostra `Preço confirmado no WhatsApp`; `publicado: false` tira o item de tudo. Categorias `linha-propria` têm a seção 4 no lugar de um corredor comum. Sem preço informado, o bloco `Total estimado` fica dormente (o código existe e só aparece quando todos os itens do pedido têm preço).

### 4 · Marca própria

Âncora `#linha-propria`.

- **H2:** `Whey Protein Natural, da casa`
- **Texto:** `A linha própria do Empório. Proteína feita só com ingredientes naturais, sem adoçante.`
- **Chips em órbita (do rótulo):** `Leite em pó integral` · `Farinha de banana verde` · `Cacau em pó` · `Extrato de soja em pó` · `Farinha de aveia` (o post fala em 6 ingredientes e mostra 5: o sexto é pendência).
- **Botão:** `Adicionar ao pedido` (mesmo componente da etiqueta).

### 5 · Como pedir

- **H2:** `Como o pedido funciona`
- **1.** `Escolha os produtos e a quantidade. Tudo fica guardado no seu pedido, mesmo se você fechar a página.`
- **2.** `Abra o pedido, confira os itens e diga seu nome e se prefere retirar na loja ou receber.`
- **3.** `Toque em Enviar pedido no WhatsApp. A mensagem já vai escrita para a loja, que confirma valores, disponibilidade e entrega.`

### 6 · Perguntas

**H2:** `Perguntas sobre o pedido`

- **Preciso pagar pelo site?** `Não. O site só monta o pedido. Valores, forma de pagamento e entrega são combinados com a loja no WhatsApp.`
- **Os preços aparecem aqui?** `Quando um produto mostra o preço, ele é o da loja. Quando aparece "Preço confirmado no WhatsApp", a loja informa o valor ao receber o pedido.`
- **Posso mudar o pedido depois de enviar?** `Pode. É uma conversa normal no WhatsApp: escreva para a loja o que quer trocar.`
- (pendências, entram quando o cliente responder: entrega e região atendida; formas de pagamento; venda a granel e pesos.)

### 7 · Placa de consulta + rodapé

Placa composta como etiqueta:

```
Empório Amazônia
Produtos naturais · Aparecida de Goiânia – GO
Endereço: (só após confirmação)
Horário: (só após confirmação)
WhatsApp (62) 99315-4356
[Montar pedido]
```

Rodapé: logo, `Instagram @amazoniaemporio`, WhatsApp, `© 2026 Empório Amazônia`.

### G · Gaveta do pedido

- **Título:** `Seu pedido`
- **Vazio:** `Seu pedido está vazio. Escolha os produtos nos corredores.` + botão `Ver corredores`.
- **Linha de item:** foto pequena, nome, medida, `− n +`, remover.
- **Total:** só aparece quando **todos** os itens têm preço: `Total estimado R$ 00,00`. Com algum item sem preço: `Valores confirmados pela loja no WhatsApp.`
- **Campos (3):** `Seu nome` (obrigatório) · `Retirar na loja` / `Receber em casa` (rádio) · `Bairro` (só aparece com "Receber em casa").
- **Botão:** `Enviar pedido no WhatsApp` (`data-cta`), abre `https://wa.me/5562993154356?text=<mensagem>`.
- **Depois do envio:** `Pedido enviado para o WhatsApp da loja. Se a conversa não abriu, toque aqui para tentar de novo.` O pedido continua salvo até o visitante tocar em `Limpar pedido`.

**Mensagem do WhatsApp (modelo):**

```
Olá, Empório Amazônia! Quero fazer este pedido pelo site:

• 2x Nozes (250 g)
• 1x Mel Mel do Sol (200 g)

Total estimado: R$ 00,00        ← só se todos tiverem preço
Nome: Maria
Retirada na loja                ← ou: Entrega no bairro Jardim Luz
```

### 4.1 Revisão: explica, convence, vende (2026-11-18)

Pedido do usuário depois da aprovação da prévia. Ordem nova: prateleira (vende) → **Por que pedir no Empório** (convence) → índice e corredores com **Como usar** (explica e vende) → Whey (convence) → como pedir → perguntas → **A loja** (endereço e contato). A seção de avaliações do Google entra só com autorização registrada em `cliente.md`.

**Placa da prateleira**, depois da linha, três provas curtas (só desktop; no celular a placa já ocupa metade da tela e as provas vêm logo abaixo, na seção seguinte): `Loja em Aparecida de Goiânia` · `Linha própria: Whey Protein Natural` · `Retire na loja ou combine a entrega`.

**Por que pedir no Empório** (`#por-que`). H2: `Por que pedir no Empório`. Quatro motivos, cada um com a prova ao lado (nada de card com ícone):

1. `Tudo num lugar só` · `Castanhas, grãos e sementes, chás e ervas, encapsulados, nutracêuticos e ômega 3 na mesma loja.` · prova: três fotos reais de corredores diferentes.
2. `O pedido chega pronto` · `Você escolhe aqui e a mensagem vai escrita para o WhatsApp da loja, com item, medida e quantidade. Nada de digitar item por item.` · prova: a mensagem de exemplo, em balão de conversa (HTML).
3. `Uma linha própria` · `O Whey Protein Natural do Empório leva só ingredientes naturais, sem adoçante, e mostra no rótulo o que tem dentro.` · prova: foto do pote.
4. `Uma loja de verdade, perto de você` · `Na Av. W-5, em Aparecida de Goiânia. Retire na loja ou combine a entrega na conversa.` · prova: link `Como chegar`.

**Como usar** (campo `uso` no `produtos.json`, linha na etiqueta, só uso culinário ou do rótulo, nunca efeito no corpo):

| Produto | Como usar |
|---|---|
| Castanha-do-pará | No lanche, em granolas, saladas e receitas. |
| Nozes | No lanche, em saladas, bolos e receitas. |
| Semente de abóbora | Pura no lanche ou em saladas, sopas, granolas e pães. |
| Psyllium | Misturado em água, sucos ou vitaminas e em massas de pão; em contato com líquido, vira gel. |
| Óleo de Melaleuca | Uso externo, conforme o rótulo. |
| Café termogênico | Prepare como café, conforme o rótulo. |
| Mel puro Mel do Sol | Puro, em chás, iogurtes, frutas e receitas. |
| Panettone Belive | No café da manhã ou no lanche. |
| Whey Protein Natural | Misturado em água, leite ou vitaminas, na medida do rótulo. |

Pendente com o cliente para convencer com fato: diferenciais (origem, granel, frescor, preço), autorização das avaliações, preparo e tamanho do pote do Whey, entrega e pagamento.

## 5. Páginas e navegação

Uma página (`/`). A `/obrigado/` do kit é **removida** (o pedido não passa por formulário). O índice da barra aponta para âncoras reais: `#castanhas`, `#graos-e-sementes`, `#chas`, `#nutraceuticos`, `#omega-3`, `#mel-e-doces`, `#linha-propria`; categoria sem produto publicado não aparece no índice. Cada produto tem âncora `#p-<slug>`, usada pela prateleira.

## 6. SEO

- **Termo principal:** `produtos naturais Aparecida de Goiânia`. Secundários: `castanhas Aparecida de Goiânia`, `loja de produtos naturais W5`, `whey protein natural Goiânia`.
- **Title:** `Produtos naturais em Aparecida de Goiânia | Empório Amazônia` (60).
- **Description:** `Castanhas, grãos, chás, encapsulados e a linha própria do Empório Amazônia. Monte seu pedido no site e envie pelo WhatsApp.` (124)
- **Schema:** `HealthFoodStore` (subtipo de `Store`/`LocalBusiness`), com `telephone`, `areaServed` e endereço só quando confirmado; `FAQPage` com as 3 perguntas; `ItemList` de `Product` (nome, imagem, `offers` só quando houver preço). Sem a nota do Google.
- **Headings:** `h1` na placa da prateleira; `h2` por corredor, marca própria, como pedir, perguntas; `h3` por produto.
- **Prévia:** `public/_headers` com `X-Robots-Tag: noindex`, removido no `deploy -- prod`.
- **OG:** 1200×630 com fotos reais de produtos sobre o canvas (montada em código, sem texto dentro da imagem gerada).

## 7. CTAs e conversão

- `Montar pedido` (`a[data-cta]` → `#corredores`): placa da prateleira e placa de consulta. Não há barra extra no celular.
- `Enviar pedido no WhatsApp` (`button[data-cta]` → `wa.me/5562993154356?text=…`): gaveta do pedido.
- `Pedido (n)`: sempre abre a gaveta.
- **Contexto do lead:** a mensagem começa com "pelo site" e lista item, medida e quantidade; o modo de receber e o bairro entram no texto.
- **Objeções e onde são respondidas:** "tenho que pagar online?" → FAQ 1; "quanto custa?" → etiqueta e FAQ 2; "e se eu errar?" → FAQ 3 e o pedido salvo.
- **Prova:** avaliações do Google (nota 5,0) **não entram** na prévia: falta o total e a autorização (`cliente.md`). Entram depois, com o padrão `prova-avaliacoes`.

## 8. Assets e custo

| Arquivo | Origem | Situação |
|---|---|---|
| Fotos de produto em fundo claro (mín. 8 para a prateleira, uma por produto publicado; ideal 12 a 16; ≥ 1000 px) | cliente / usuário | **bloqueante**. O usuário vai mandar 1 foto em fundo branco e 1 de post; as artes do Instagram trazem texto e montagem e não servem como foto de produto |
| Logo em SVG ou PNG ≥ 512 px | cliente | pendente; a foto de perfil tem 150 px e só serve de referência de cor |
| Foto do pote Whey Protein Natural | cliente | pendente (a do post é arte com texto) |
| OG 1200×630 | montada em código com as fotos reais | depois das fotos |

Ampliação máxima 1,8×: etiqueta exibida a ~280 px no desktop × DPR 2 = 560 px → foto ≥ 320 px; atlas usa 640 px. Geração: 0 créditos Higgsfield. O Google Flow, se usado pelo usuário, parte sempre da foto real do produto (só troca fundo, luz e enquadramento); cada imagem fica marcada como gerada, com a foto de origem, em `levantamento/fotos-usuario/`.

## 9. Referências

- `_studio/referencias/phantom-land/breakdown.md`: a grade curva arrastável com inércia e a placa num canto com a lista de fallback (base direta da prateleira).
- `_studio/referencias/square/`: etiqueta de produto com nome, fato e preço no mesmo bloco, sem adjetivo.
- `_studio/referencias/seed/`: produto em fundo limpo e cor da marca só no botão.

## 10. Checagem pré-build

Rodada em 2026-11-17 sobre o estudo (o build ainda não existe; os itens (V) rodam de novo na prévia).

| Item | Resultado |
|---|---|
| Assets sem logo ou texto de terceiros | **pendente**: aguardando as fotos. Regra: nenhuma arte de post do Instagram (todas têm texto) entra como foto de produto |
| Ampliação ≤ 1,8× | ok no plano (fotos ≥ 640 px; seção 8) |
| 3D só em geometria rígida | ok: a prateleira é um plano por foto (dispõe a foto real); nenhum produto é modelado em 3D |
| Nenhum "a confirmar"/null no HTML | ok no plano: pendências não viram texto; campos vazios somem |
| Gotchas do cliente | ok: "sem promessa terapêutica" (o fato da etiqueta descreve o produto, não efeito no corpo); "Gelatina Mounjaro" fora do site |
| Links internos | ok no plano: índice gerado só com categorias publicadas |
| CTA clicável na primeira tela | a conferir na prévia: a placa fica fora do canvas, que leva `pointer-events` só na própria área |
| Contexto do lead no WhatsApp | ok: itens, medida, nome e modo de receber na mensagem |
| Modo reduzido | ok no plano: sem WebGL a prateleira vira grade de fotos no fluxo |
| Teclado | ok no plano: lista de fallback focável; gaveta com foco preso e `Esc` |
| Cabeçalho 1024–1280 sem quebra | a conferir: índice de 6 itens + logo + pedido |
| Celular 360×640, 393×659, 390×844 | a conferir; `touch-action: pan-y` no canvas |
| Especificidade | depende das fotos reais (seção 2) |
| Degrau T3 declarado com momento uau | ok (2.1) |
| Microinterações sem `transition: all` e curvas dos tokens | a conferir no build |
| SEO (title, description, h1, canonical, OG, JSON-LD, noindex) | ok no plano (seção 6) |
| Fingerprint | ver `npm run fingerprint -- check` |

---

# DOSSIÊ

O build não lê. Registro para o time.

## Levantamento e divergências

Fontes: Instagram @amazoniaemporio (perfil, destaques, 12 posts; 1.503 seguidores, 351 posts) e Google Maps (ficha "Empório Amazônia - Produtos Naturais W5", nota 5,0, categoria "Loja de produtos naturais").

| Dado | Instagram | Google | Decisão |
|---|---|---|---|
| Endereço | "AV VEREADOR GERALDO PADEIRO Q85 l…" (cortado) | Av. W-5, Sítios Santa Luzia, Aparecida de Goiânia, 74922-685 | não publicar até o cliente confirmar; pode haver duas lojas |
| Telefone / WhatsApp | wa.me/5562993154356 | (62) 99509-2645 | pedido vai para 5562993154356 (usuário, 2026-11-17) |
| Horário | — | terça 08:00–18:00 (só o dia capturado) | pendente com o cliente |
| Nome | "Emporio Amazônia" | "Empório Amazônia - Produtos Naturais W5" | site usa "Empório Amazônia" |

Os posts são, em sua maioria, artes com texto (dicas de saúde, datas comemorativas, divulgação de marcas como Mel do Sol e Belive). Nenhum mostra preço.

## Pesquisa de nicho

**Concorrentes (Aparecida e Goiânia):** Espaço Natural (St. Garavelo, Instagram + WhatsApp), Salute Produtos Naturais (Buriti Shopping, granel, WhatsApp), Empório Verde (unidade em Aparecida, delivery pelo WhatsApp), Celeiro Cerrado (Centro, Instagram), Bio Mundo e Mundo Verde (redes, granel com mais de 100 itens), Eucalyptus Empório dos Naturais (99Food), República da Saúde (empório com pedido pelo WhatsApp). Fontes: guias do Mais Goiás de produtos naturais em Aparecida e em Goiânia, páginas do 99Food.

**O que todos fazem igual:** vitrine no Instagram e pedido "chama no WhatsApp", sem lista do que existe; o cliente pergunta item por item. Nenhum tem catálogo próprio navegável com pedido montado. É a lacuna que este site ocupa.

**SERP local:** para "produtos naturais Aparecida de Goiânia" aparecem listas de guias (Mais Goiás), diretórios (procuroacho) e apps de delivery; nenhum site próprio de loja nas primeiras posições. Página de catálogo com `HealthFoodStore` + `ItemList` tem espaço.

**Objeções (inferidas do formato de compra; sem comentários capturados):** pagar online, preço escondido, entrega na região, granel e peso. As duas primeiras têm resposta no site; as duas últimas dependem do cliente.

**Gatilho de decisão:** **proximidade + conveniência**: o visitante já é da região e já compra natural; decide pela loja que resolve o pedido mais rápido. Evidência: todos os concorrentes vendem pelo WhatsApp, e a loja é avaliada pela praticidade.

## Raciocínio das decisões

- Galeria e não editorial: o visitante quer achar o produto; capítulos alongam a rolagem.
- Prateleira 3D e não `shader-pontual`: a ficha do shader desaconselha negócio local sóbrio, e a prateleira tem função (mostra o estoque inteiro e leva ao item).
- Preço opcional por produto: a loja não publica preço no Instagram; forçar preço bloquearia o site; o total só aparece quando é verdadeiro.
- Carrinho guardado no `localStorage` do visitante: é conveniência de quem está comprando, sem servidor.
- Sem formulário Netlify: o pedido é a mensagem do WhatsApp; um formulário a mais seria atrito.
- "Gelatina Mounjaro" fora: usa o nome de um medicamento e sugere efeito de emagrecimento; risco regulatório para a loja.

## Leitor cego (alto e extra)

Rodada 1 (2026-11-17): **nota 7,5**. Achados e correção:

1. Esquema do `produtos.json` não definido → definido na seção 4 (corredores), com as regras de campo vazio.
2. Sem plano se as fotos não chegarem; números de fotos e corredores não batiam → mínimo de 8 fotos para a prateleira, reserva `hero-produto-lateral`; índice gerado do JSON, com "Linha própria" (`#linha-propria`); fingerprint sem contagem fixa de corredores.
3. Total estimado nunca aparece sem preço → marcado como dormente até a loja informar preço.
4. Duas leituras (`Pedido (n)`, placa dentro ou fora do canvas, barra no celular, `/obrigado/`, "Mel Mel do Sol") → `Pedido (n)` sempre abre a gaveta; placa é irmã do canvas; barra extra removida; `/obrigado/` removida; produto renomeado "Mel puro Mel do Sol".
5. Checagem pré-build com "ok no plano" sem verificação → aceito: esses itens rodam de verdade na prévia (marcados "a conferir" lá).

## Pendências que dependem do cliente

| Dado | Quem informa |
|---|---|
| Fotos dos produtos em fundo claro (mín. 12), incluindo o pote do Whey Protein Natural | cliente / usuário |
| Logo em vetor ou PNG grande | cliente |
| Lista de produtos por corredor, com medida (peso, ml, unidades) e preço quando quiser mostrar | cliente |
| Produtos de Chás e Ômega 3 | cliente |
| Endereço completo da loja do WhatsApp 99315-4356 e se a loja da W-5 é a mesma ou outra | cliente |
| Horário de todos os dias | cliente |
| Entrega: faz? quais bairros? taxa? | cliente |
| Formas de pagamento | cliente |
| Vende a granel? em quais pesos? | cliente |
| Sexto ingrediente do Whey Protein Natural | cliente |
| Autorização para citar avaliações do Google e o total de avaliações | cliente |
