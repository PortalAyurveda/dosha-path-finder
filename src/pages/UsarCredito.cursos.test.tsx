import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  saldo: { total: 200, so_portal: 200, samkhya_e_portal: 0 } as Record<string, number>,
  cursos: [] as unknown[],
  cursosTabela: [] as unknown[],
  reservas: [] as unknown[],
  buscarCursos: undefined as undefined | (() => Promise<unknown[]>),
  rpc: vi.fn(), invoke: vi.fn(), invalidate: vi.fn(),
}));

vi.mock("@/contexts/UserContext", () => ({ useUser: () => ({ user: { id: "pessoa" }, isAnonymous: false, loading: false, profile: { is_premium: true } }) }));
vi.mock("@/lib/cashBlack", async (original) => ({ ...await original<typeof import("@/lib/cashBlack")>(), useMeuCashback: () => ({ data: mocks.saldo }) }));
vi.mock("@/hooks/useFreteGratisConfig", () => ({ useFreteGratisConfig: () => ({ data: { frete_gratis_ativo: false } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey, queryFn }: { queryKey: string[]; queryFn: () => Promise<unknown[]> }) => {
    if (queryKey[0] === "usar_credito_cursos") mocks.buscarCursos = queryFn;
    return ({
    data: queryKey[0] === "usar_credito_cursos" ? mocks.cursos
      : queryKey[0] === "usar_credito_loja" ? []
      : queryKey[0] === "minhas_reservas_curso" ? mocks.reservas
      : queryKey[0] === "meu_status_assinatura" ? null : [],
  }); },
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock("@/integrations/supabase/loja-client", () => ({ lojaSupabase: {} }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ atualizarQuantidade: vi.fn(), removerItem: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: mocks.rpc, functions: { invoke: mocks.invoke },
  from: (tabela: string) => {
    const consulta = {
      select: () => consulta, eq: () => consulta, neq: () => consulta,
      order: async () => ({ data: mocks.cursosTabela }),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: tabela === "curso_matriculas" ? [] : mocks.cursosTabela }).then(resolve),
      maybeSingle: async () => ({ data: {
    endereco: { cep: "01001000", rua: "Rua", numero: "1", bairro: "Centro", cidade: "São Paulo", uf: "SP" }, nome_completo: "Pessoa Teste", cpf: "52998224725", telefone: "11999999999",
      } }),
    };
    return consulta;
  },
} }));
import UsarCredito from "./UsarCredito";

const CURSO = { id: "c1", slug: "alimentacao-e-nutricao", titulo: "Alimentação e Nutrição Ayurveda", capa_url: null, preco: 299, acesso_meses: 24, acesso_ate: null };
const abrir = (rota: string) => render(<MemoryRouter initialEntries={[rota]}><Routes>
  <Route path="/usar-credito" element={<UsarCredito />} />
</Routes></MemoryRouter>);

beforeEach(() => {
  mocks.cursos = [CURSO];
  mocks.cursosTabela = [CURSO];
  mocks.buscarCursos = undefined;
  mocks.reservas = [];
  mocks.saldo = { total: 200, so_portal: 200, samkhya_e_portal: 0 };
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, writable: true, value: vi.fn() });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({}) }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); sessionStorage.clear(); });

describe("?curso= na tela Usar meu crédito", () => {
  it("só cancela a reserva após Sim e relê o saldo disponível", async () => {
    mocks.reservas = [{ id: "r1", curso_slug: "dravya", curso_titulo: "Dravya", valor_credito: 200, valor_dinheiro: 99, vence_em: "2026-12-11T18:30:00Z", link_pagamento: null }];
    mocks.rpc.mockImplementation(async (nome: string) => ({ data: nome === "meu_cashback" ? { total: 200 } : {}, error: null }));
    const view = abrir("/usar-credito?compra=cancelada&curso=dravya");
    fireEvent.click(view.getByRole("button", { name: "Manter meu crédito" }));
    fireEvent.click(view.getByRole("button", { name: "Não" }));
    expect(mocks.rpc).not.toHaveBeenCalledWith("cancelar_minha_reserva_curso", expect.anything());
    fireEvent.click(view.getByRole("button", { name: "Manter meu crédito" }));
    fireEvent.click(view.getByRole("button", { name: "Sim" }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("meu_cashback"));
    expect(mocks.rpc.mock.calls.filter(([nome]) => nome === "cancelar_minha_reserva_curso")).toEqual([["cancelar_minha_reserva_curso", { p_id: "r1" }]]);
  });
  const carregarPrecos = async () => {
    abrir("/usar-credito");
    if (!mocks.buscarCursos) throw new Error("Consulta de cursos não encontrada");
    mocks.cursos = await mocks.buscarCursos();
    cleanup();
  };

  it("Premium com 650 paga Dravya por 592,45, sobra 57,55 e resgata sem Mercado Pago", async () => {
    mocks.cursosTabela = [{ ...CURSO, id: "dravya", slug: "dravya", titulo: "Dravya", preco: 697 }];
    mocks.saldo = { total: 650, so_portal: 650, samkhya_e_portal: 0 };
    mocks.rpc.mockImplementation(async (nome: string) => ({ data: nome === "meus_precos_cursos" ? { dravya: 592.45 } : {}, error: null }));
    await carregarPrecos();
    expect(mocks.rpc.mock.calls.filter(([nome]) => nome === "meus_precos_cursos")).toHaveLength(1);
    expect(mocks.cursos).toEqual([expect.objectContaining({ preco: 592.45 })]);
    const view = abrir("/usar-credito?curso=dravya");
    await waitFor(() => expect(view.getByRole("button", { name: "Tirar" })).toBeInTheDocument());
    expect(view.getAllByText(/R\$\s*592,45/).length).toBeGreaterThanOrEqual(2);
    expect(view.getByText(/R\$\s*57,55/)).toBeInTheDocument();
    expect(view.queryByRole("button", { name: "Usar crédito e pagar o resto" })).not.toBeInTheDocument();
    fireEvent.click(view.getAllByRole("button", { name: "Usar meu crédito" })[0]);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("cashback_usar_cursos", { p_curso_ids: ["dravya"] }));
    expect(mocks.invoke).not.toHaveBeenCalledWith("create-cartao-curso", expect.anything());
  });

  it("mantém o preço de tabela para quem recebe o mesmo preço sem Premium", async () => {
    mocks.rpc.mockResolvedValue({ data: { c1: 299 }, error: null });
    await carregarPrecos();
    expect(mocks.cursos).toEqual([expect.objectContaining({ preco: 299 })]);
  });

  it.each(["erro", "exceção", "sem preço"])("usa o preço de tabela em caso de %s", async (falha) => {
    if (falha === "exceção") mocks.rpc.mockRejectedValue(new Error("Indisponível"));
    else mocks.rpc.mockResolvedValue({ data: falha === "erro" ? { c1: 100 } : {}, error: falha === "erro" ? { message: "Indisponível" } : null });
    await carregarPrecos();
    expect(mocks.cursos).toEqual([expect.objectContaining({ preco: 299 })]);
  });

  it("não escolhe o curso quando o crédito não cobre e mostra a saída de pagar o resto", async () => {
    mocks.invoke.mockResolvedValue({ data: {}, error: null });
    const view = abrir("/usar-credito?curso=alimentacao");
    await waitFor(() => expect(view.getByText(/Seu crédito paga R\$\s*200,00 deste curso. Faltam R\$\s*99,00/)).toBeInTheDocument());
    expect(view.queryByRole("button", { name: "Tirar" })).not.toBeInTheDocument();
    expect(view.getByRole("button", { name: "Usar crédito e pagar o resto" })).toBeInTheDocument();
    expect(view.getByRole("button", { name: "Usar meu crédito" })).toBeDisabled();
    expect(mocks.invoke).not.toHaveBeenCalledWith("create-cartao-curso", expect.anything());
  });

  it("escolhe o curso quando o crédito cobre o preço", async () => {
    mocks.saldo = { total: 300, so_portal: 300, samkhya_e_portal: 0 };
    mocks.invoke.mockResolvedValue({ data: {}, error: null });
    const view = abrir("/usar-credito?curso=alimentacao");
    await waitFor(() => expect(view.getByRole("button", { name: "Tirar" })).toBeInTheDocument());
    expect(view.queryByRole("button", { name: "Usar crédito e pagar o resto" })).not.toBeInTheDocument();
  });

  it("com o curso escolhido e o crédito sem cobrir, o botão da tela paga o resto", async () => {
    let soltar: () => void = () => {};
    mocks.invoke.mockImplementation(async (nome: string) => {
      if (nome !== "create-cartao-curso") return { data: {}, error: null };
      return new Promise((resolve) => { soltar = () => resolve({ data: { credito_cobre: true }, error: null }); });
    });
    const view = abrir("/usar-credito?curso=alimentacao");
    fireEvent.click(await view.findByRole("button", { name: "Usar crédito e pagar o resto" }));
    await waitFor(() => expect(view.getByRole("button", { name: "Abrindo o pagamento..." })).toBeInTheDocument());
    soltar();
    await waitFor(() => expect(view.getByRole("button", { name: "Tirar" })).toBeInTheDocument());
    await waitFor(() => expect(view.getByText(/Seu crédito paga R\$\s*200,00 deste curso. Faltam R\$\s*99,00/)).toBeInTheDocument());
    const botoes = view.getAllByRole("button", { name: "Usar crédito e pagar o resto" });
    expect(botoes.length).toBeGreaterThan(0);
    mocks.invoke.mockClear();
    fireEvent.click(botoes[0]);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("create-cartao-curso", { body: expect.objectContaining({ curso_slug: "alimentacao-e-nutricao", usar_credito: true, atribuicao: expect.any(Object) }) }));
  });
});
