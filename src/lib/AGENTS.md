
- Ad attribution lives in src/lib/atribuicao.ts (first touch, 90 days) and every purchase call sends `atribuicao: getAtribuicao()`; conversion events go through trackPixel, which mirrors Meta standard events to GA4 names, so new events reach both tools from one place.
