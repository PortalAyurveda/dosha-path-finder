# Medição para anúncios pagos (Meta e Google)

Só medição. Nenhum texto, visual ou layout muda. Pixel, GA4 e Clarity continuam instalados como hoje (AnalyticsLoader.tsx).

## Item 1 — Guardar a origem do anúncio
- Novo `src/lib/atribuicao.ts`: na entrada lê do endereço utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid e gclid, mais os cookies _fbp e _fbc. Grava no navegador por 90 dias com a data da primeira visita. Primeira origem vence: se já existe registro válido, não sobrescreve. Os cookies _fbp/_fbc são lidos de novo na hora da compra (o Pixel pode criá-los depois da primeira página).
- Se chegar fbclid e não houver _fbc, monta o valor no formato da Meta (`fb.1.<tempo>.<fbclid>`).
- `getAtribuicao()` devolve o objeto `atribuicao` para as compras.
- Chamada uma vez na abertura do app (`src/App.tsx` ou `src/main.tsx`).
- Teste `src/lib/atribuicao.test.ts`: guarda os campos, mantém a primeira origem, expira em 90 dias.

## Item 2 — Mandar `atribuicao` em toda compra
Acrescentar `atribuicao: getAtribuicao()` ao corpo das chamadas que já existem:
- Cursos (`create-cartao-curso`): `src/pages/curso/Alimentacao.tsx`, `Diagnostico.tsx`, `DravyaGuna.tsx`, `Rotinas.tsx`, `src/pages/DetoxInscricao.tsx`, `src/pages/UsarCredito.tsx` (linha ~433).
- Página genérica do curso: `src/pages/CursoLanding.tsx` (`comprar-curso`).
- Assinatura: `src/pages/Assinar.tsx` (`create-subscription-checkout`), `src/components/assinar/PixAssinaturaDialog.tsx` (`criar-assinatura-pix`) e `src/components/rotina/PreviaRotina.tsx` (também abre a assinatura).
- Loja Samkhya: `src/components/loja/CartDrawer.tsx` (`create-pix-pagamento`, `create-cartao-pagamento`, `create-checkout`).

## Item 3 — Purchase da loja com valor real
- `src/pages/SamkhyaObrigado.tsx`: buscar o total do pedido pelo id do endereço (`pedido` ou `session_id`), usando a consulta de pedido que o site já tem (a confirmar no primeiro passo qual devolve o total para a cliente). Só então dispara Purchase com `value`, `currency: "BRL"` e `transaction_id`.
- Uma vez por pedido: marca o id no navegador; recarregar não repete. Sem valor confirmado, não dispara.

## Item 4 — ViewContent em cada curso
- Disparar ao abrir, com `content_name` do curso: `Alimentacao.tsx`, `Diagnostico.tsx`, `DravyaGuna.tsx`, `Rotinas.tsx`, `Formacao` (página de venda), `src/pages/Detox.tsx` e `CursoLanding.tsx` (nome vindo do curso carregado).

## Item 5 — Teste de dosha
- `src/pages/TesteDeDosha.tsx` (`handleStart`, botão Começar): dispara Lead.
- `src/pages/MeuDosha.tsx` (linha ~629): CompleteRegistration só quando o resultado aberto é da própria pessoa (comparando com o teste da conta / o teste recém-feito no aparelho) e uma vez por teste (id do teste marcado no navegador). Hoje dispara para qualquer resultado aberto.

## Item 6 — Mesmos eventos no GA4
- `src/lib/metaPixel.ts`: `trackPixel` passa a enviar também ao GA4 com o nome padrão: ViewContent → view_item, InitiateCheckout → begin_checkout, Lead → generate_lead, CompleteRegistration → sign_up, Purchase → purchase (com value, currency e transaction_id). Assim todos os pontos atuais (Assinar, CartDrawer, MeuDosha, obrigado) e os novos ganham o GA4 sem duplicar código.
- Teste do mapeamento de nomes.

## O que fica de fora
- Gravar e usar `atribuicao` no servidor (funções de pagamento e banco): fica com o servidor do Portal, como você disse. As funções precisam aceitar o campo extra sem recusar a chamada; conferir isso antes de publicar.
- Conversions API da Meta e Enhanced Conversions do Google (envio pelo servidor).
- Purchase de cursos e assinaturas: a confirmação acontece no Mercado Pago/servidor, não numa página de obrigado do site (exceto Detox, que fica como está). Melhor disparar pelo servidor.
- Banner de consentimento de cookies.
- Eventos personalizados atuais (clique_comprar, video_play) continuam iguais.

## Detalhes técnicos
- Armazenamento: localStorage com `primeira_em` e `expira_em`; leitura tolerante a erro (navegador do Instagram).
- Deduplicação por chave `px_purchase_<pedido>` e `px_cr_<teste>`.
- GA4 via `window.gtag` quando existir, igual ao `registrarEvento`.
