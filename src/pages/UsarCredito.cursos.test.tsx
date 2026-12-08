import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  saldo: { total: 200, so_portal: 200, samkhya_e_portal: 0 } as Record<string, number>,
  cursos: [] as unknown[],
  rpc: vi.fn(), invoke: vi.fn(), invalidate: vi.fn(),
}));

vi.mock("@/contexts/UserContext", () => ({ useUser: () => ({ user: { id: "pessoa" }, isAnonymous: false, loading: false, profile: { is_premium: true } }) }));
vi.mock("@/lib/cashBlack", async (original) => ({ ...await original<typeof import("@/lib/cashBlack")>(), useMeuCashback: () => ({ data: mocks.saldo }) }));
vi.mock("@/hooks/useFreteGratisConfig", () => ({ useFreteGratisConfig: () => ({ data: { frete_gratis_ativo: false } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }: { queryKey: string[] }) => ({
    data: queryKey[0] === "usar_credito_cursos" ? mocks.cursos
      : queryKey[0] === "usar_credito_loja" ? []
      : queryKey[0] === "meu_status_assinatura" ? null : [],
  }),
  useQueryClient: () => ({ invalidateQueries: mocks.invalidate }),
}));
vi.mock("@/integrations/supabase/loja-client", () => ({ lojaSupabase: {} }));
vi.mock("@/contexts/CartContext", () => ({ useCart: () => ({ atualizarQuantidade: vi.fn(), removerItem: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  rpc: mocks.rpc, functions: { invoke: mocks.invoke },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: {
    endereco: { cep: "01001000", rua: "Rua", numero: "1", bairro: "Centro", cidade: "São Paulo", uf: "SP" }, nome_completo: "Pessoa Teste", cpf: "52998224725", telefone: "11999999999",
  } }) }) }) }),
} }));
import UsarCredito from "./UsarCredito";

const CURSO = { id: "c1", slug: "alimentacao-e-nutricao", titulo: "Alimentação e Nutrição Ayurveda", capa_url: null, preco: 299, acesso_meses: 24, acesso_ate: null };
const abrir = (rota: string) => render(<MemoryRouter initialEntries={[rota]}><Routes>
  <Route path="/usar-credito" element={<UsarCredito />} />
</Routes></MemoryRouter>);

beforeEach(() => {
  mocks.cursos = [CURSO];
  mocks.saldo = { total: 200, so_portal: 200, samkhya_e_portal: 0 };
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, writable: true, value: vi.fn() });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({}) }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); sessionStorage.clear(); });

describe("?curso= na tela Usar meu crédito", () => {
  it("não escolhe o curso quando o crédito não cobre e mostra a saída de pagar o resto", async () => {
    mocks.invoke.mockResolvedValue({ data: {}, error: null });
    const view = abrir("/usar-credito?curso=alimentacao");
    await waitFor(() => expect(view.getByText(/e o resto vai no cartão ou Pix\./)).toBeInTheDocument());
    expect(view.getByText(/Seu crédito paga R\$\s*200,00/)).toBeInTheDocument();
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
    expect(view.queryByText(/e o resto vai no cartão ou Pix\./)).not.toBeInTheDocument();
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
    await waitFor(() => expect(view.getByText(/e o resto vai no cartão ou Pix\./)).toBeInTheDocument());
    const botoes = view.getAllByRole("button", { name: "Usar crédito e pagar o resto" });
    expect(botoes.length).toBeGreaterThan(0);
    mocks.invoke.mockClear();
    fireEvent.click(botoes[0]);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("create-cartao-curso", { body: { curso_slug: "alimentacao-e-nutricao", usar_credito: true } }));
  });
});
