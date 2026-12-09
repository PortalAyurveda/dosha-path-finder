// Helper seguro para disparar eventos do Meta Pixel e o equivalente padrão no GA4.
// Não quebra em ambientes onde o Pixel ou o GA4 não estão carregados.
declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export const NOME_GA4: Record<string, string> = {
  ViewContent: "view_item",
  InitiateCheckout: "begin_checkout",
  Lead: "generate_lead",
  CompleteRegistration: "sign_up",
  Purchase: "purchase",
};

export const trackPixel = (event: string, params?: Record<string, unknown>) => {
  if (typeof window === "undefined") return;
  if (typeof window.fbq === "function") {
    try { window.fbq("track", event, params); } catch { /* ignore */ }
  }
  const ga = NOME_GA4[event];
  const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (ga && typeof gtag === "function") {
    try { gtag("event", ga, params ?? {}); } catch { /* ignore */ }
  }
};

/** Dispara só uma vez por chave neste aparelho (recarregar não repete). */
export const trackPixelUmaVez = (chave: string, event: string, params?: Record<string, unknown>) => {
  try {
    if (localStorage.getItem(chave)) return;
    localStorage.setItem(chave, "1");
  } catch { /* sem storage: dispara mesmo assim */ }
  trackPixel(event, params);
};
