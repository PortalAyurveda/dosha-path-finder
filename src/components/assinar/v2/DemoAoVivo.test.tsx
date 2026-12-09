import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PERFIL_GERAL } from "@/lib/assinarPerfil";
import DemoAoVivo from "./DemoAoVivo";

class ObservadorImediato {
  private callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) { this.callback = callback; }
  observe(element: Element) {
    this.callback([{ isIntersecting: true, target: element } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
  disconnect() {}
  unobserve() {}
}

describe("demonstração ao vivo da página Assinar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("IntersectionObserver", ObservadorImediato);
    Element.prototype.scrollTo = vi.fn();
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("começa a conversa vazia e mostra as mensagens com o tempo, mesmo com movimento reduzido", async () => {
    const perfil = {
      ...PERFIL_GERAL,
      conversa: [
        { de: "u" as const, texto: "Primeira pergunta" },
        { de: "t" as const, texto: "Primeira resposta" },
      ],
    };
    render(<DemoAoVivo perfil={perfil} exemplo revisao={[]} rotulosRevisao={[]} revisaoReal={false} agravadoRevisao="Vata" />);

    expect(screen.queryByText("Primeira pergunta")).toBeNull();
    expect(screen.queryByText("Primeira resposta")).toBeNull();

    await act(async () => { await vi.advanceTimersByTimeAsync(750); });
    expect(screen.getByText("Primeira pergunta")).toBeInTheDocument();
    expect(screen.queryByText("Primeira resposta")).toBeNull();
  });
});
