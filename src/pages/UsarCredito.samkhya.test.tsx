import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ScrollToTop from "@/components/ScrollToTop";
import { CARRINHO_CREDITO_KEY } from "@/lib/creditoAjuda";

const mocks = vi.hoisted(() => ({
  saldo: { total: 200, samkhya_e_portal: 200 },
  resposta: { pedido_id: "pedido-123", frete_coberto: 30, total_a_pagar: 0, precisa_pagar: false },
  rpc: vi.fn(), invoke: vi.fn(), invalidate: vi.fn(),
  lojaCarregada: true,
  itens: [{ slug: "produto", nome: "Produto", preco: 100, peso: 300, tipo: "produto", imagem_url: null }],
}));
vi.mock("@/contexts/UserContext", () => ({ useUser: () => ({ user: { id: "pessoa" }, isAnonymous: false, loading: false, profile: { is_premium: true } }) }));
vi.mock("@/lib/cashBlack", async (original) => ({ ...await original<typeof import("@/lib/cashBlack")>(), useMeuCashback: () => ({ data: mocks.saldo }) }));
vi.mock("@/hooks/useFreteGratisConfig", () => ({ useFreteGratisConfig: () => ({ data: { frete_gratis_ativo: false } }) }));
vi.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }: { queryKey: string[] }) => ({ data: queryKey[0] === "usar_credito_loja" ? (mocks.lojaCarregada ? mocks.itens : undefined) : [] }),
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

function Address() {
  return <output data-testid="address">{useLocation().pathname}</output>;
}
beforeEach(() => {
  mocks.lojaCarregada = true;
  Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, writable: true, value: vi.fn() });
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: async () => ({}) }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); sessionStorage.clear(); });

describe("resgate Samkhya na página", () => {
  for (const precisaPagar of [false, true]) {
    it(`seleciona produto, calcula frete e abre pedido ${precisaPagar ? "com" : "sem"} Pix`, async () => {
      mocks.saldo = { total: precisaPagar ? 120 : 200, samkhya_e_portal: precisaPagar ? 120 : 200 };
      mocks.resposta = { pedido_id: "pedido-123", frete_coberto: precisaPagar ? 20 : 30, total_a_pagar: precisaPagar ? 10 : 0, precisa_pagar: precisaPagar };
      mocks.rpc.mockResolvedValue({ data: mocks.resposta, error: null });
      mocks.invoke.mockImplementation(async (nome: string) => ({ data: nome === "calcular-frete" ? { opcoes: [{ id: 1, nome: "Entrega", preco: 30, prazo_dias: 5 }] } : {}, error: null }));
      const view = render(<MemoryRouter initialEntries={["/usar-credito"]}><Address /><Routes>
        <Route path="/usar-credito" element={<UsarCredito />} />
        <Route path="/samkhya/pedido/:id" element={null} />
      </Routes></MemoryRouter>);
      fireEvent.click(view.getByRole("tab", { name: "Samkhya" }));
      fireEvent.click(view.getByRole("button", { name: "Escolher" }));
      const rotulo = precisaPagar ? /Continuar e pagar R\$\s*10,00/ : "Usar meu crédito";
      await waitFor(() => expect(view.getAllByRole("button", { name: rotulo })[0]).not.toBeDisabled(), { timeout: 2500 });
      fireEvent.click(view.getAllByRole("button", { name: rotulo })[0]);
      if (precisaPagar) fireEvent.click(view.getByRole("button", { name: /Pagar R\$\s*10,00 por Pix/ }));
      await waitFor(() => expect(view.getByTestId("address").textContent).toBe("/samkhya/pedido/pedido-123"));
      expect(mocks.rpc).toHaveBeenCalledWith("cashback_resgatar_samkhya", expect.objectContaining({ p_itens: [{ slug: "produto", quantidade: 1 }], p_frete: expect.objectContaining({ preco: 30 }) }));
      const chamadasPix = mocks.invoke.mock.calls.filter(([nome]) => nome === "create-pix-pagamento");
      expect(chamadasPix).toEqual(precisaPagar ? [["create-pix-pagamento", { body: { renovar_pedido_id: "pedido-123" } }]] : []);
      expect(mocks.invalidate).toHaveBeenCalledWith({ queryKey: ["meu_cashback"] });
    });
  }

  it("no retorno interno espera os produtos marcados antes de rolar e não volta ao topo", async () => {
    mocks.saldo = { total: 200, samkhya_e_portal: 200 };
    mocks.lojaCarregada = false;
    mocks.invoke.mockResolvedValue({ data: { opcoes: [] }, error: null });
    const rolar = vi.fn();
    const topo = vi.fn();
    vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(rolar);
    vi.stubGlobal("scrollTo", topo);
    sessionStorage.setItem(CARRINHO_CREDITO_KEY, JSON.stringify([{ key: "", slug: "produto", quantidade: 1 }]));
    function Pedido() {
      const navigate = useNavigate();
      return <button onClick={() => navigate("/usar-credito?aba=samkhya&do=carrinho&t=123")}>Sim, mudar o pedido</button>;
    }
    const tela = <MemoryRouter initialEntries={["/samkhya/pedido/123"]}><ScrollToTop /><Routes>
      <Route path="/samkhya/pedido/:id" element={<Pedido />} />
      <Route path="/usar-credito" element={<UsarCredito />} />
    </Routes></MemoryRouter>;
    const view = render(tela);
    fireEvent.click(view.getByRole("button", { name: "Sim, mudar o pedido" }));
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(rolar).not.toHaveBeenCalled();
    mocks.lojaCarregada = true;
    // Atualiza os dados simulados sem trocar o endereço.
    view.rerender(<MemoryRouter initialEntries={["/samkhya/pedido/123"]}><ScrollToTop /><Routes>
      <Route path="/samkhya/pedido/:id" element={<Pedido />} />
      <Route path="/usar-credito" element={<UsarCredito />} />
    </Routes></MemoryRouter>);
    await waitFor(() => expect(view.getByRole("button", { name: "Tirar" })).toBeInTheDocument());
    await waitFor(() => expect(rolar).toHaveBeenCalledWith({ behavior: "smooth", block: "start" }));
    expect(topo).toHaveBeenCalledTimes(1);
  });
});