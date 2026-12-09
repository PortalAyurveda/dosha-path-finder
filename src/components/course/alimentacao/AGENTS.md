# Alimentação landing

- The visual system (colours, 16px radius, type scale, Secao/Titulo/Cartao/BotaoCompra) lives only in ui.tsx; sections never set their own fonts or radii, so the page stays consistent.
- Mockup-only content (illustrations, aulas rápidas, doshas, Tutor chat script) lives in `alimentacaoVisual` in src/data/courses/alimentacao.ts; components keep no copy.
- The Tutor chat is a static scripted demo (no service calls, no AI cost); every buy button calls the page's handleCtaClick with its section (topo, meio, preco, final, barra).
- The sticky buy bar sets body `com-barra-credito` while visible so the floating WhatsApp button rises above it.
