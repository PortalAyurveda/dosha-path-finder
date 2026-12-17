// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BannerSlot from "./BannerSlot";

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  insert: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mocks.from },
}));

vi.mock("@/contexts/UserContext", () => ({
  useUser: () => ({ user: null, profile: null, doshaResult: null }),
}));

describe("impressão visível do BannerSlot", () => {
  let callback: IntersectionObserverCallback;
  const observe = vi.fn();
  const disconnect = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T02:00:00Z")); // 23h do dia 17 em Brasília
    window.localStorage.clear();
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    mocks.insert.mockReset().mockResolvedValue({ data: null, error: null });
    mocks.from.mockReset();
    observe.mockClear();
    disconnect.mockClear();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(cb: IntersectionObserverCallback) { callback = cb; }
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
      takeRecords = () => [];
      root = null;
      rootMargin = "0px";
      thresholds = [0, 0.5];
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function prepararBanner(id: string) {
    mocks.from.mockImplementation((tabela: string) => {
      if (tabela === "banners") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                order: () => Promise.resolve({
                  data: [{ id, slot: "home_topo", html: "<div>Banner teste</div>", tags: ["todos"], ordem: 1, ativo: true }],
                  error: null,
                }),
              }),
            }),
          }),
        };
      }
      if (tabela === "banner_eventos") return { insert: mocks.insert };
      throw new Error(`Tabela inesperada: ${tabela}`);
    });
  }

  function abrirBanner() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <BannerSlot slot="home_topo" />
        </MemoryRouter>
      </QueryClientProvider>,
    );
  }

  function mostrar(ratio: number) {
    act(() => {
      callback([{
        isIntersecting: ratio > 0,
        intersectionRatio: ratio,
      } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
  }

  it("registra só depois de 50% visível por 1 segundo, sem mudar o formato do evento", async () => {
    prepararBanner("banner-visibilidade");
    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });

    expect(mocks.insert).not.toHaveBeenCalled();
    mostrar(0.49);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).not.toHaveBeenCalled();

    mostrar(0.5);
    act(() => { vi.advanceTimersByTime(999); });
    expect(mocks.insert).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });

    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.insert).toHaveBeenCalledWith({
      banner_id: "banner-visibilidade",
      slot: "home_topo",
      evento: "impressao",
      user_id: null,
      dosha_tag: null,
      pagina: "/",
    });
  });

  it("cancela o segundo se o banner sair de 50% antes da hora", async () => {
    prepararBanner("banner-cancelamento");
    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });

    mostrar(0.8);
    act(() => { vi.advanceTimersByTime(500); });
    mostrar(0.2);
    act(() => { vi.advanceTimersByTime(2000); });
    expect(mocks.insert).not.toHaveBeenCalled();

    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });

  it("não repete no mesmo banner e dia, usando a data de Brasília", async () => {
    prepararBanner("banner-diario");
    const primeira = abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem("banner_impressao:banner-diario:2026-12-17")).toBe("1");
    primeira.unmount();

    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });

  it("exige um novo segundo contínuo ao voltar de uma aba oculta", async () => {
    prepararBanner("banner-aba-oculta");
    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(500); });
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
    act(() => { document.dispatchEvent(new Event("visibilitychange")); });
    act(() => { vi.advanceTimersByTime(2000); });
    expect(mocks.insert).not.toHaveBeenCalled();
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    act(() => { document.dispatchEvent(new Event("visibilitychange")); });
    act(() => { vi.advanceTimersByTime(999); });
    expect(mocks.insert).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });

  it("usa o dia da impressão quando o segundo atravessa a meia-noite de Brasília", async () => {
    prepararBanner("banner-meia-noite");
    const primeira = abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    vi.setSystemTime(new Date("2026-12-18T02:59:59.500Z"));
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem("banner_impressao:banner-meia-noite:2026-12-18")).toBe("1");
    expect(window.localStorage.getItem("banner_impressao:banner-meia-noite:2026-12-17")).toBeNull();
    primeira.unmount();
    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });

  it("mantém a trava da sessão quando o navegador bloqueia o armazenamento", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("bloqueado"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
    prepararBanner("banner-sem-storage");
    const primeira = abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    primeira.unmount();

    abrirBanner();
    await vi.waitFor(() => {
      expect(screen.getByText("Banner teste")).toBeInTheDocument();
    });
    mostrar(1);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(mocks.insert).toHaveBeenCalledTimes(1);
  });
});
