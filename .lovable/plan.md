# Crédito pós-campanha: ver, entender e usar sem travar

Retrabalho só no front, no estilo e cores atuais. Textos entre aspas do pedido usados exatamente.

## O que conferi no código e no banco

| Item | O que já existe | O que não funciona como descrito |
|---|---|---|
| 1. Como funciona | `portal_ajuda` tem 9 linhas `categoria='credito'`, todas ativas, ordens 1 a 9; leitura liberada para visitante e logado (`ativo = true`). Já existe link de WhatsApp pronto em `src/components/samkhya/BotaoWhatsApp.tsx:14` | Nada lê `portal_ajuda` no site (só aparece em `types.ts:12940`) |
| 2. Parte Samkhya para todos | Abas Portal/Samkhya em `UsarCredito.tsx:328-337` | As abas só aparecem com `temSamkhya` (`:77-78`, `:328`) e os produtos só carregam com ele (`:82`). Quem só tem "Só no Portal" não vê a aba |
| 3. Aviso e ordem | Produtos acima de `restaLoja` ficam apagados (`:388`) | Sem o texto; ordem é a da loja (`ordem_exibicao`, `:86-87`), não "cabem primeiro" |
| 4. Quem vai receber | O resgate já lê nome, telefone e CPF do perfil e manda em `p_comprador` (`:222-225`) | Não há campos na tela; se o perfil estiver vazio, o pedido vai sem dados e sem aviso. Sem validação de CPF |
| 5. "Para continuar, falta" | Regra em `podeUsar` (`:314`); botões desligados em `:481` e barra do celular em `:490` | A pessoa não sabe por que o botão está apagado |
| 6. Frete falhou | `catch` em `:158-159` zera os fretes | Silencioso: some o "Calculando frete…" (`:457`) e nada aparece |
| 7. Carrinho | `FaixaCredito` no `CartDrawer.tsx:976` com link `/usar-credito?aba=samkhya` | Texto diferente; não leva os itens do carrinho. Carrinho guarda `slug`, `tipo`, `qtd`, `escolhas` (`CartContext.tsx:17`), o mesmo formato que a tela usa em `chaveFrete` (`UsarCredito.tsx:134`) |
| 8. Pedido | `SamkhyaPedido.tsx:98-113` já gera Pix (`gerarNovoPix`); bloco só aparece com código ou expirado (`:250-252`) | Pedido aguardando sem código não mostra nada. Resumo (`:430-450`) não tem a linha do crédito |
| 9. Meu perfil | `CreditosCashBlack.tsx:26` título "Seus créditos Cash Black"; "Cancelar assinatura" é texto sublinhado em `MeuPerfil.tsx:1244-1247` dentro do `AlertDialog` | Título e link; botão pouco visível |

## Riscos

- **Pedido "pago com crédito"**: `PedidoDetalhe` (`SamkhyaPedido.tsx:22-56`) não tem um campo de crédito usado, e os pedidos ficam no banco da loja, que não consigo consultar daqui. A primeira etapa é ver em um pedido real qual `metodo_pagamento` o resgate grava. Se não houver como saber, a linha "Pago com seu crédito" precisa de um campo novo no banco, e isso sai do escopo de "só front".
- **"Falta pagar o frete."** depende de saber que o status é "aguardando pagamento": vou usar `status_etapa` baixo + `metodo_pagamento` Pix + `total > 0` + sem código. Também preciso confirmar o valor em um pedido real.
- **Item 2**: mostrar a aba para quem só tem "Só no Portal" não pode deixar a pessoa escolher produto, porque o resgate falharia. Nesse caso a aba mostra só o texto, sem lista.
- **Item 7 "até onde o crédito alcançar"**: o carrinho é preenchido na ordem dele, item por item, e para no primeiro que não cabe. Kits com escolhas vão só se o mesmo `slug` existir na lista da tela.
- **Salvar no perfil (item 4)**: grava `nome_completo`, `cpf`, `telefone` em `user_profiles` antes do resgate. Se der erro, o resgate não segue e a pessoa vê o erro.
- O número do WhatsApp de ajuda: uso o mesmo do `BotaoWhatsApp.tsx`, salvo outra indicação sua.

## Como eu faria em uma única construção

1. Novo `src/lib/creditoAjuda.ts` com a consulta a `portal_ajuda` e as regras puras: ordem "cabe primeiro", lista do "falta", validação de CPF e conversão do carrinho em escolhas até o limite. Testes ao lado de `creditoSamkhya.test.ts`.
2. Novo `src/components/cashblack/ComoFuncionaCredito.tsx`: a linha de ordem 1 aberta perto do saldo e as outras em perguntas que abrem ao tocar (`whitespace-pre-line` para as quebras), mais o botão de WhatsApp.
3. `UsarCredito.tsx`: aba Samkhya para `total > 0`; texto para quem só tem Portal; aviso acima dos produtos; ordenação; quadro "Quem vai receber" preenchido do perfil e salvo antes do resgate; "Para continuar, falta: ..." acima de `:481` e na barra `:490`; erro de frete com "Tentar de novo" (estado `erroFrete` e nova chamada); leitura de `?do=carrinho` para preencher pelo carrinho.
4. `CartDrawer.tsx:976`: troca o texto para "Você tem R$ X de crédito. Este carrinho não desconta o crédito." e o botão "Pagar com meu crédito" passa os itens (sessionStorage) para `/usar-credito?aba=samkhya&do=carrinho`.
5. `SamkhyaPedido.tsx`: bloco "Falta pagar o frete." com "Gerar código Pix" (reusa `gerarNovoPix`) e linha "Pago com seu crédito" no resumo, conforme o que o pedido real mostrar.
6. `CreditosCashBlack.tsx`: título "Seu crédito" e link "Como funciona". `MeuPerfil.tsx:1244`: botão contornado discreto, com a mesma confirmação.
7. Conferir no celular (390 px) e no computador. Sem uma conta com crédito, confiro só o que abre sem entrar.

## Decisões suas

- Número do WhatsApp de ajuda: o da Samkhya ou outro?
- Se o pedido não indicar o crédito usado, aceita deixar a linha "Pago com seu crédito" para depois, ou abrimos uma exceção no banco?
