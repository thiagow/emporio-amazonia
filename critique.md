---
rodada: 1
notas:
  design: 7
  conversao: 8
  performance: 9
  fidelidade: 7
severidades:
  P0: 0
  P1: 2
  P2: 6
  P3: 3
---

# Crítica — amazonia-emporio/catalogo

Escrita por um subagente em contexto limpo (ver `CLAUDE.md`, seção "Crítica"). Cada rodada acrescenta uma seção; as notas e as severidades (achados abertos em P0–P3) do front matter são sempre as da rodada mais recente. Todas precisam chegar a 8.

## Rodada 1

Crítico em contexto limpo, 2026-11-18. Navegado em http://127.0.0.1:4401/ (dev) com o Chrome instalado, desktop 1440×900 e celular 390×844 (`isMobile`, toque), rolando aos poucos; folhas do verify `2026-11-18-0346`. Gaveta testada: 2 itens adicionados, nome "Maria", retirada; `window.open` recebeu `https://wa.me/5562993154356?text=Olá, Empório Amazônia! Quero fazer este pedido pelo site: • 1x Castanha-do-pará • 1x Psyllium / Nome: Maria / Retirada na loja`. Sem nome, o envio é bloqueado com "Diga seu nome para a loja saber de quem é o pedido."; "Receber em casa" abre o campo Bairro. A pílula escura no pé da tela nas capturas é a barra de ferramentas do Astro dev, não o site.

Logo em alta, preço, horário e avaliações dependem do cliente e não contam como defeito. Sem eles o site se sustenta como **catálogo que vende**: o caminho até o pedido é completo e claro. Ainda não se sustenta como site que **convence pela loja**: hoje a única prova é a foto do produto e o endereço.

| Eixo | Nota | Severidade | Problemas (com print/posição do scroll) | Correção pedida |
|---|---|---|---|---|
| Design | 7 | P1, P2 | Sistema coeso (verde do logo, Bricolage pesada, etiquetas de superfície), mas a identidade da loja quase não aparece: sem logo, sem foto da loja, sem nenhum elemento gráfico próprio; trocando o nome, o site serve a qualquer empório natural (ver Especificidade). Acabamento: no índice de corredores, o "2 itens" de Nutracêuticos sai do cartão e os cartões têm alturas diferentes (desktop, ~y 2700); etiquetas da mesma linha com alturas e botões desalinhados (Grãos e sementes, Mel e doces); cartão "Onde fica" de "Por que pedir" com borda esquerda de 6 px em caixa arredondada (proibido no piso); vazios de ~250 px entre seções no desktop (fim de "Por que pedir" → Corredores; etiquetas → Whey; fim do pin de "Como o pedido funciona" → Perguntas). | Trazer a marca para a página (achado 2); alinhar etiquetas por linha (botão e seletor no pé com `margin-top: auto`, ou subgrid); índice com quebra da contagem e alturas iguais; tirar a borda lateral do cartão; reduzir os vazios. |
| Conversão | 8 | P2 | Fluxo forte: "Montar pedido" na primeira tela nos dois tamanhos, contador "Pedido (n)" reage, "Adicionado ✓", gaveta com validação de nome, retirada/entrega e mensagem do WhatsApp completa (com medida e variação). Tocar na prateleira leva à etiqueta certa (`#p-cafe-termogenico` no celular, `#p-castanha-do-para` no desktop). Para "convencer" falta prova de loja real além do endereço (sem foto da loja nem tempo de casa; avaliações pendentes do cliente). Endereço repetido três vezes (Por que pedir, A loja, rodapé). | Achado 1; o cartão de endereço de "Por que pedir" pode virar uma linha com link para `#a-loja`. |
| Performance | 9 | — | LCP mobile 2,6 s, CLS 0, JS 3D de 190 KB gzip baixado só com o canvas, 60/59 fps (GPU Intel real, não SwiftShader), canvas em 2× DPR (2880×1800). Nenhum erro de console nos dois contextos. | — |
| Fidelidade ao brief | 7 | P1 | A jornada do brief está cumprida na ordem (prateleira → 4 motivos → índice → corredores com "como usar" → Whey → como pedir → perguntas → A loja) e a frase do brief aparece na placa ("Escolha aqui e o pedido chega pronto no WhatsApp da loja"). Mas o pedido do usuário depois da aprovação ("mais informações sobre a loja, o brand da marca, localização") foi atendido só em texto: a seção A loja é o nome repetido, dois parágrafos que repetem o hero, chips de categorias e um cartão de endereço. Localização: atendida (endereço + Como chegar). Loja: fraca. Marca: ausente. | Achados 1 e 2. |
| Degrau entregue | 9 | P2 | T3 entregue nos dois tamanhos: prateleira WebGL curva com fotos reais, arrastar com inércia, cursor de mão, toque ou clique leva à etiqueta, botão "Lista" vira grade HTML, 60 fps, nítida em 2×, textura e luz limpas, sem serrilhado visível. Órbita do Whey carregada nos dois tamanhos. Ressalvas: com 9 produtos a parede repete itens vizinhos (no celular, Psyllium 4 vezes e Castanha-do-pará lado a lado na primeira tela); rótulos impressos no atlas ficam acinzentados e um pouco moles. | Achado 6. |

### Achados abertos

| # | Severidade | Elemento | Problema | Correção |
|---|---|---|---|---|
| 1 | P1 | Seção "A loja" (`#a-loja`, fim da página) | Responde ao pedido do usuário só com texto: não mostra a loja física (sem fachada, interior nem mapa), não conta quem é a loja (desde quando, quem atende, de onde vêm os produtos) e a marca se resume ao nome digitado e à folha provisória. Repete o texto do hero. | Foto real da fachada ou do balcão (Google Meu Negócio ou Instagram, com autorização registrada no `cliente.md`) ou, sem foto, mapa estático com pino; 2 ou 3 frases de história concretas pedidas ao cliente; tirar a repetição do hero. |
| 2 | P1 | Site inteiro (especificidade) | Trocando nome e logo, paleta verde, tipografia, estrutura e tom servem a qualquer empório natural; só o pote do Whey (rótulo com a árvore) e o endereço são desta loja. | Usar a árvore do rótulo do Whey e do logo como motivo gráfico (selo na placa, marca d'água na faixa A loja); levar o verde-escuro e o dourado do rótulo para a faixa A loja; quando chegar o logo, ele entra na barra e na placa. |
| 3 | P2 | Cartão "Onde fica" em "Por que pedir" (`.pq__onde`) | `border-left: 6px` em caixa com raio: assinatura de card de IA (piso, Proibido). | Remover a borda; separar pela superfície ou por um ícone de pino. |
| 4 | P2 | Índice de corredores (desktop) | "2 itens" de Nutracêuticos passa da borda do cartão; cartões com alturas diferentes (Castanhas numa linha, os outros em duas). | Contagem abaixo do nome ou com quebra; altura igual na linha. |
| 5 | P2 | Etiquetas de produto (desktop e celular) | Na mesma linha, cartões de alturas diferentes e "Adicionar" em alturas diferentes (Semente × Psyllium; Mel × Panettone; Castanha × Nozes no celular). | Seletor e botão no pé do cartão (`margin-top: auto`) e alturas iguais por linha. |
| 6 | P2 | Prateleira (hero) | Produtos repetidos vizinhos; rótulo do atlas acinzentado e mole. | Distribuir o atlas com distância mínima entre repetições; rótulo mais escuro (`--sc-ink-soft`) e maior no atlas. |
| 7 | P2 | Foto do Whey ("Uma linha própria" e seção Whey) | Cantos do quadrado da imagem aparecem como pontinhos claros em volta do halo (desktop ~y 1900, celular ~y 2900). | Recortar a foto com fundo transparente ou máscara radial que cubra os cantos. |
| 8 | P2 | Ritmo vertical (desktop) | Vazios de ~250 px: fim de "Por que pedir" → Corredores; fim das etiquetas → Whey; título "Como o pedido funciona" sozinho na tela no fim do pin. | Reduzir o espaço dessas transições e encurtar o fim do pin. |
| 9 | P3 | Títulos de seção | Peso do display alterna entre pesado (Por que, Corredores, A loja) e regular (Whey, Como pedir, Perguntas) sem lógica aparente. | Um peso para H2, ou a regra escrita. |
| 10 | P3 | Placa do hero (celular) | As três provas curtas somem no celular. | Pelo menos "Loja em Aparecida de Goiânia" e "Retire na loja ou combine a entrega" numa linha. |
| 11 | P3 | Endereço | Aparece três vezes (Por que pedir, A loja, rodapé). | Completo só em A loja. |

**Está bem feito?** Sim no que é funcional: prateleira 3D fluida e nítida, carrinho e gaveta exemplares, performance e acessibilidade em dia. O acabamento tem defeitos de alinhamento e ritmo (P2) que o cliente pode notar.

**É o que foi combinado?** Em parte. Jornada, assinatura e degrau T3 entregues; o pedido posterior do usuário (loja, marca, localização) foi atendido só na localização. "Explica e vende", sim; "convence" ainda depende de mostrar a loja e a marca.

### Movimento (microinterações)

Botões com pressão `scale(.97)`/`.92` em origem central, `:hover` só com `(hover: hover) and (pointer: fine)`, troca "Adicionado ✓" com entrada de 200 ms e saída de 140 ms (assimétricas), contador que pula, gaveta entrando por `translateX` e saindo em 200 ms, fecha com Esc, tudo desligado em `prefers-reduced-motion`. Só `transform` e `opacity` (a barra anima `border-color`/`background-color` em 240 ms com `ease`, aceitável). Justificado e na personalidade calma da marca; nada a apagar. O acordeão do FAQ não foi aberto nesta rodada.

### Especificidade e cara de IA

**Especificidade:** P1 (achado 2). O que é desta loja: as fotos dos produtos dela, o pote do Whey com a árvore, o endereço e o WhatsApp. O resto (verde "natural", grotesca pesada, etiquetas, faixa escura com endereço) é vocabulário do nicho. Faltam a loja (foto) e a marca (árvore ou logo como sistema gráfico).

**Cara de IA:** não cai em nenhum dos cinco grupos. O fundo é claro, mas tingido de verde e derivado do logo, sem serifa nem terracota (grupo 1, não); não é preto com acento ácido; não é "jornal" de fios; as etiquetas são de produto com foto, não kit de cards de SaaS; a numeração 01–03 é de passo real e "2 itens" é dado. Único sinal isolado: a borda lateral grossa do cartão "Onde fica".

**Cruzamento com o detector** (`verify.md` 2026-11-18-0346 e `npm run antipadroes`):
- Detector achou e a crítica também: `borda-lateral-colorida` em `.pq__onde` (confirma o achado 3).
- Falsos positivos: `fonte-reflexo` (Instrument Sans), com decisão registrada no `jornada.md` (só texto corrido; a voz é a Bricolage); aviso de formulário, porque o pedido é a mensagem do WhatsApp (brief, Rejeitado).
- A crítica viu e o detector não pega: falta de prova da loja e de marca (1, 2), estouro de texto no índice (4), desalinhamento das etiquetas (5), repetição na prateleira (6), cantos da foto do Whey (7), vazios (8).
- O verify confirma as notas de performance (LCP 2,6 s, 60/59 fps, 190 KB) e a ausência de erros de script e de rolagem horizontal.

### Notas por seção

| Seção | Nota | Severidade | Problema | Correção |
|---|---|---|---|---|
| Barra | 8,5 | — | Limpa; índice em pílulas roláveis no celular; contador funciona. Sem logo (pendente do cliente). | — |
| Prateleira (hero) | 8,5 | P2 | T3 entregue, 60 fps, nítida em 2×, arraste e toque funcionam. Repetição de vizinhos; rótulo do atlas mole. | Achado 6. |
| Por que pedir no Empório | 8 | P2 | Bons motivos com prova (mensagem do WhatsApp simulada, pote, endereço); borda lateral no cartão; vazio no fim. | Achados 3 e 8. |
| Índice de corredores | 7 | P2 | "2 itens" estoura o cartão de Nutracêuticos; alturas desiguais (desktop). Celular ok. | Achado 4. |
| Corredores (etiquetas) | 8 | P2 | Conteúdo útil (fato, como usar, medida, variação) e foto real; desalinhamento por linha. | Achado 5. |
| Whey Protein Natural | 8 | P2 | Órbita legível nos dois tamanhos; cantos da imagem visíveis. | Achado 7. |
| Como o pedido funciona | 8 | P2 | Passos reais e claros; título fica sozinho com vazio no fim do pin. | Achado 8. |
| Perguntas | 8 | — | Três perguntas certas. | — |
| A loja | 6,5 | P1 | Atende localização, não atende loja nem marca; repete o hero. | Achados 1 e 2. |
| Rodapé | 8 | P3 | Correto; endereço repetido. | Achado 11. |
| Gaveta do pedido | 9 | — | Validação, entrega ou retirada, mensagem completa e correta, Esc fecha. | — |
