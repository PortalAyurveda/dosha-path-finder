import { describe, expect, it, vi } from "vitest";
import { buscarCatalogoComFotos, filtrarCatalogo, RECEITAS_POR_LOTE, proximoLimiteReceitas, type ReceitaComFoto } from "./catalogoReceitas";
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
const base: ReceitaComFoto = { id: "1", titulo: "Purê", grupo: "almoco", grupo_nome: "Almoço", busca: "pure inhame coentro", vata: -1, pitta: 0, kapha: 1, imagem: "pure.webp", slug: "pure", resumo: "" };
const lista = [base, { ...base, id: "2", titulo: "Suco", grupo: "bebidas", busca: "suco maca", vata: 1, pitta: -1 }];
describe("catálogo real de receitas em Assinar", () => {
  it("busca pelo ingrediente com as mesmas regras da rotina", () => {
    expect(filtrarCatalogo(lista, "INHÁME", "tudo", "todos").map((r) => r.id)).toEqual(["1"]);
  });
  it("combina refeição e dosha usando o efeito -1", () => {
    expect(filtrarCatalogo(lista, "", "bebidas", "pitta").map((r) => r.id)).toEqual(["2"]);
    expect(filtrarCatalogo(lista, "", "almoco", "kapha")).toEqual([]);
  });
  it("todos retorna o catálogo inteiro com fotos", () => {
    expect(filtrarCatalogo(lista, "", "tudo", "todos")).toEqual(lista);
  });
});

it("usa só assinar_receitas_catalogo e preserva a imagem recebida", async () => {
  rpc.mockResolvedValueOnce({ data: lista, error: null });
  expect(await buscarCatalogoComFotos()).toEqual(lista);
  expect(rpc).toHaveBeenCalledWith("assinar_receitas_catalogo");
  expect(rpc).toHaveBeenCalledTimes(1);
});

it("começa com 12 receitas e revela mais 12 por clique", () => {
  expect(RECEITAS_POR_LOTE).toBe(12);
  expect(proximoLimiteReceitas(12)).toBe(24);
  expect(proximoLimiteReceitas(24)).toBe(36);
});
