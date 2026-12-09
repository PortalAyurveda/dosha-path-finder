import { describe, expect, it } from "vitest";
import { filtrarCatalogo, type ReceitaComFoto } from "./catalogoReceitas";
const base: ReceitaComFoto = { id: "1", titulo: "Purê", grupo: "almoco", grupo_nome: "Almoço", ingredientes: ["inhame"], busca: "pure inhame coentro", vata: -1, pitta: 0, kapha: 1, imagem: "pure.webp", slug: "pure", resumo: "" };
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
