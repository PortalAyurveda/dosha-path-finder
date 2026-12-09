import { describe, it, expect, beforeEach, vi } from "vitest";
import { capturarAtribuicao, getAtribuicao } from "./atribuicao";
import { NOME_GA4, trackPixelUmaVez } from "./metaPixel";

const T0 = Date.parse("2026-12-01T12:00:00Z");
const DIA = 86400000;

describe("origem do anúncio", () => {
  beforeEach(() => { localStorage.clear(); document.cookie = "_fbp=; max-age=0"; document.cookie = "_fbc=; max-age=0"; });

  it("guarda utm, fbclid e gclid do endereço", () => {
    capturarAtribuicao("https://portalayurveda.com/curso/alimentacao?utm_source=ig&utm_medium=paid&utm_campaign=c1&utm_content=v2&utm_term=t&fbclid=F1&gclid=G1", T0);
    const a = getAtribuicao(T0);
    expect(a).toMatchObject({ utm_source: "ig", utm_medium: "paid", utm_campaign: "c1", utm_content: "v2", utm_term: "t", fbclid: "F1", gclid: "G1" });
    expect(a.fbc).toBe(`fb.1.${T0}.F1`);
  });

  it("mantém a primeira origem", () => {
    capturarAtribuicao("https://x.com/?utm_source=instagram", T0);
    capturarAtribuicao("https://x.com/?utm_source=google", T0 + DIA);
    expect(getAtribuicao(T0 + DIA).utm_source).toBe("instagram");
  });

  it("expira em 90 dias e aceita nova origem depois", () => {
    capturarAtribuicao("https://x.com/?utm_source=instagram", T0);
    expect(getAtribuicao(T0 + 89 * DIA).utm_source).toBe("instagram");
    expect(getAtribuicao(T0 + 91 * DIA).utm_source).toBeUndefined();
    capturarAtribuicao("https://x.com/?utm_source=google", T0 + 91 * DIA);
    expect(getAtribuicao(T0 + 91 * DIA).utm_source).toBe("google");
  });

  it("lê os cookies _fbp e _fbc do Pixel", () => {
    document.cookie = "_fbp=fb.1.1.123";
    document.cookie = "_fbc=fb.1.1.abc";
    expect(getAtribuicao(T0)).toMatchObject({ fbp: "fb.1.1.123", fbc: "fb.1.1.abc" });
  });
});

describe("eventos", () => {
  it("usa os nomes padrão do GA4", () => {
    expect(NOME_GA4).toEqual({ ViewContent: "view_item", InitiateCheckout: "begin_checkout", Lead: "generate_lead", CompleteRegistration: "sign_up", Purchase: "purchase" });
  });
  it("Purchase dispara uma vez por pedido e vai ao GA4 com valor", () => {
    localStorage.clear();
    const fbq = vi.fn(); const gtag = vi.fn();
    Object.assign(window, { fbq, gtag });
    trackPixelUmaVez("px_purchase_P1", "Purchase", { value: 120.5, currency: "BRL" });
    trackPixelUmaVez("px_purchase_P1", "Purchase", { value: 120.5, currency: "BRL" });
    expect(fbq).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith("event", "purchase", { value: 120.5, currency: "BRL" });
  });
});
