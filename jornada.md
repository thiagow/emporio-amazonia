---
aprovado: 2026-11-18
previa_aprovada: 2026-11-18
estilo: galeria-catalogo
fingerprint:
  gramatica: galeria-catalogo
  navegacao: indice de objetos
  hero: prateleira 3d arrastavel
  atos: 1 prateleira + 4 motivos + corredores com uso + 1 orbita
  fechamento: placa de consulta
  assinatura: prateleira curva arrastavel que entrega cada pote direto no carrinho do whatsapp
---

# Jornada — amazonia-emporio/catalogo

> Derivado do `estudo.md` (fonte). Ajuste o estudo e regere; não edite este arquivo sozinho.

Antes da aprovação única: `npm run fingerprint -- check amazonia-emporio/catalogo` precisa passar.

## Gramática

- **galeria-catalogo (recomendada):** a pergunta é "o que vocês têm?"; etiqueta factual, índice de objetos, hero = os próprios produtos.
- **editorial-capitulos (alternativa):** uma categoria por capítulo; descartada por alongar o caminho até o produto.

## Seções

| # | Seção | Objeto | Tecnologia | Padrão | Técnica de movimento | Copy (rascunho) | Assets |
|---|---|---|---|---|---|---|---|
| 0 | Barra | logo, índice, pedido | HTML + SVG | `header-vidro` adaptado | vidro no scroll | índice gerado das categorias publicadas + `Pedido (n)` | logo (pendente) |
| 1 | Prateleira (hero) | produtos vendidos | foto real em atlas WebGL (fonte 3: 3D em código) | `grade-3d-arrastavel` adaptado | arrastar com inércia | H1 `Empório Amazônia · produtos naturais em Aparecida de Goiânia` + `Montar pedido` | fotos de produto |
| 1b | Por que pedir no Empório | motivos com prova | foto real + HTML | — | reveal | 4 motivos (estudo 4.1) | fotos de produto |
| 2 | Índice de corredores | categorias | HTML | — | — | `Corredores do Empório` | — |
| 3 | Corredores | produtos vendidos | foto real | `Etiqueta` (próprio) | reveal, tilt (mouse) | nome · fato · como usar · medida · preço ou "Preço confirmado no WhatsApp" | fotos de produto |
| 4 | Marca própria | pote Whey Protein Natural | foto real + chips | `ingredientes-orbitais` | órbita lenta | `Whey Protein Natural, da casa` | foto do pote |
| 5 | Como pedir | passos reais | HTML | `lista-passos-fixa` | passo em destaque | 3 passos | — |
| 6 | Perguntas | texto | `details` | `faq-acordeao` | acordeão | 3 perguntas | — |
| 7 | A loja + rodapé | marca, endereço, contato | HTML | `rodape` | reveal | quem é a loja + Onde fica + `Montar pedido` | — |
| G | Gaveta do pedido | carrinho | HTML + JS | `Pedido` (próprio) | entra pela direita | `Seu pedido` · `Enviar pedido no WhatsApp` | — |

**Motivo da fonte 3 (3D em código) na prateleira:** a técnica não modela produto em 3D; dispõe as fotos reais da loja em planos curvos para o visitante ver o estoque inteiro de uma vez e tocar no item. É o momento uau do degrau T3 (`estudo.md`, 2.1).

## Assets e custo

Real: semente de abóbora (foto do usuário). Gerado no Google Flow pelo usuário, sempre a partir da foto real do produto no Instagram (só fundo, luz e enquadramento; origem em `levantamento/fotos-usuario/`): castanha-do-pará, nozes, psyllium, óleo de melaleuca, café termogênico, mel Mel do Sol, panettone Belive, Whey Protein Natural. Higgsfield: 0 créditos. Fora até refazer: gergelim e tâmaras (`publicado: false`). Logo: pendente (marca em texto na barra). Licenciado: fontes Bricolage Grotesque e Instrument Sans (OFL, Fontsource).

## Decisões registradas

- **Instrument Sans no texto (aviso "fonte de reflexo de IA" do verify):** mantida. É só a fonte de texto corrido; a voz do site é a Bricolage Grotesque, grotesca de desenho de mão que conversa com etiqueta de mercearia e com os títulos dos posts da loja. A serifa e o creme com terracota, que são o grupo de "cara de IA", ficaram de fora (`estudo.md`, seção 3).
- **Sem formulário de lead (aviso do verify):** o pedido é a mensagem do WhatsApp montada pela gaveta (`brief.md`, Rejeitado).
- **Prateleira adiada ~0,9 s após o `load`** (ou já no primeiro toque ou rolagem): em carga fria o Three.js entrava na conta do LCP do celular (7,4 s); com a folga, o LCP é o texto da placa.
- **Seção "A loja" (pedido do usuário depois da aprovação, 2026-11-18: "senti falta de mais informações sobre a loja, o brand da marca, localização"):** faixa escura de marca no lugar da placa de consulta, com quem é a loja, o que vende e o cartão "Onde fica" (endereço da ficha do Google, "Como chegar" pelo link do Maps enviado pelo usuário, WhatsApp e Instagram). Horário fica fora até o cliente confirmar. A folha redonda é marcador provisório do logo.
- **Corredores lado a lado no desktop** e `content-visibility: auto`: com 2 itens por corredor, um por linha deixava meia tela vazia; as fotos só baixam perto da tela.

## Custo de build

Prateleira: Three.js + cena ≈ 188 KB gzip, carregados só com o canvas na tela; alternativa mais barata é a lista de fotos (já é o fallback).

## Prévia

Prateleira funcionando com as fotos reais, dois corredores, a gaveta do pedido abrindo o WhatsApp com a mensagem montada, e a seção do Whey. Link local: `npm run dev -w clientes/amazonia-emporio/sites/catalogo`.

### Notas por seção

| Seção | Nota (0–10) | Defeitos |
|---|---|---|
| | | |

Toda seção abaixo de 8 volta para ajuste antes da aprovação única. Para 3D e WebGL, conferir também textura, iluminação, serrilhado, nitidez em tela retina e fluidez (fps).
