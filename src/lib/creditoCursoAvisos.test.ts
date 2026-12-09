import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ matriculado: false, consultas: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: (tabela: string) => {
    const q = {
      select: () => q, eq: () => q,
      maybeSingle: async () => { mocks.consultas(); return { data: { id: "c1", titulo: "Dravya", slug: "dravya" }, error: null }; },
      then: (resolve: (v: unknown) => unknown) => Promise.resolve({ data: tabela === "curso_matriculas" && mocks.matriculado ? [{ status: "ativa", expira_em: null }] : [], error: null }).then(resolve),
    };
    return q;
  },
} }));
import { textoCreditoCurso, useCursoRetorno } from "./creditoCursoAvisos";
afterEach(() => { cleanup(); vi.useRealTimers(); vi.clearAllMocks(); mocks.matriculado = false; });
describe("Valores informados do curso", () => {
  it("200 de crédito em curso de 299 informa 200 e 99", () => {
    const texto = textoCreditoCurso(200, 299).replace(/\s/g, " ");
    expect(texto).toContain("R$ 200,00");
    expect(texto).toContain("R$ 99,00");
  });
  it("respeita o mínimo de 1 real no pagamento restante", () => {
    const texto = textoCreditoCurso(298.5, 299).replace(/\s/g, " ");
    expect(texto).toContain("R$ 298,00");
    expect(texto).toContain("R$ 1,00");
  });
  it("650 cobre o preço Premium de 592,45 sem pagamento adicional", () => {
    expect(textoCreditoCurso(650, 592.45)).toBe(textoCreditoCurso(592.45, 592.45));
    expect(textoCreditoCurso(650, 592.45)).not.toContain("Mercado Pago");
  });
});
describe("Retorno do pagamento", () => {
  it("consulta a cada 5 segundos e para quando a matrícula aparece", async () => {
    vi.useFakeTimers();
    const h = renderHook(() => useCursoRetorno("ok", "dravya", "pessoa"));
    await act(async () => {});
    expect(h.result.current?.liberado).toBe(false);
    expect(mocks.consultas).toHaveBeenCalledTimes(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(4999); });
    expect(mocks.consultas).toHaveBeenCalledTimes(1);
    mocks.matriculado = true;
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(h.result.current).toEqual({ id: "c1", titulo: "Dravya", slug: "dravya", liberado: true });
    await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
    expect(mocks.consultas).toHaveBeenCalledTimes(2);
  });
  it("encerra as consultas após um minuto", async () => {
    vi.useFakeTimers();
    renderHook(() => useCursoRetorno("ok", "dravya", "pessoa"));
    await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
    expect(mocks.consultas).toHaveBeenCalledTimes(13);
    await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    expect(mocks.consultas).toHaveBeenCalledTimes(13);
  });
  it.each(["pendente", "cancelada"])("não consulta matrícula no retorno %s", async (compra) => {
    renderHook(() => useCursoRetorno(compra, "dravya", "pessoa"));
    await act(async () => {});
    expect(mocks.consultas).not.toHaveBeenCalled();
  });
});