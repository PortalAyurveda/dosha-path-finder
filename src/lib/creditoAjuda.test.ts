import { describe, expect, it } from "vitest";
import { cabemPrimeiro, cpfValido, faltaEntregaCredito, faltaParaContinuar, marcarDoCarrinho } from "./creditoAjuda";

describe("crédito: regras da página", () => {
  it("valida CPF pelos dígitos", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("529.982.247-24")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
  });
  it("os que cabem no crédito vêm primeiro", () => {
    expect(cabemPrimeiro([{ preco: 90 }, { preco: 10 }, { preco: 50 }], 60).map((i) => i.preco)).toEqual([10, 50, 90]);
  });
  it("cita o que falta no endereço e nos dados", () => {
    expect(faltaParaContinuar({ algoEscolhido: true, temProdutos: true, cep: "123", rua: "", numero: "1", frete: false, nome: "Ana", cpf: "", whats: "99999999" }))
      .toEqual(["CEP", "rua", "opção de frete", "nome completo", "CPF válido", "WhatsApp com DDD"]);
    expect(faltaParaContinuar({ algoEscolhido: false, temProdutos: true, cep: "", rua: "", numero: "", frete: false, nome: "", cpf: "", whats: "" })).toEqual([]);
  });
  it("marca na ordem do carrinho só o que cabe", () => {
    const r = marcarDoCarrinho(
      [{ key: "a", slug: "a", quantidade: 3 }, { key: "b", slug: "b", quantidade: 1 }, { key: "c", slug: "c", quantidade: 1 }],
      { a: 30, b: 80, c: 20 }, 110,
    );
    expect(r).toEqual({ a: { qtd: 3, key: "a", escolhas: undefined }, c: { qtd: 1, key: "c", escolhas: undefined } });
  });
});

describe("faltaParaContinuar — bairro, cidade e UF", () => {
  it("cita bairro, cidade e UF vazios", () => {
    const f = faltaParaContinuar({ algoEscolhido: true, temProdutos: true, cep: "01001000", rua: "Rua A", numero: "1", bairro: "", cidade: " ", uf: "", frete: true, nome: "Ana Souza", cpf: "52998224725", whats: "11999998888" });
    expect(f).toEqual(["bairro", "cidade", "UF"]);
  });
});

describe("faltaParaContinuar — UF válida", () => {
  const base = { algoEscolhido: true, temProdutos: true, cep: "01001000", rua: "Rua A", numero: "1", bairro: "Centro", cidade: "Rio", frete: true, nome: "Ana Souza", cpf: "52998224725", whats: "11999998888" };
  it("recusa sigla inexistente como RI", () => { expect(faltaParaContinuar({ ...base, uf: "RI" })).toEqual(["UF válida"]); });
  it("aceita RJ e rj", () => { expect(faltaParaContinuar({ ...base, uf: "RJ" })).toEqual([]); expect(faltaParaContinuar({ ...base, uf: "rj" })).toEqual([]); });
});

describe("barra fixa — o que conta como entrega", () => {
  const base = { algoEscolhido: true, temProdutos: true, cep: "01001000", rua: "Rua A", numero: "1", bairro: "Centro", cidade: "Rio", frete: true, nome: "Ana Souza", cpf: "52998224725", whats: "11999998888" };
  it("UF inválida sozinha faz a barra oferecer Preencher entrega", () => {
    const f = faltaParaContinuar({ ...base, uf: "RI" });
    expect(f).toEqual(["UF válida"]);
    expect(faltaEntregaCredito(f)).toBe(true);
  });
  it("sem pendências a barra não oferece Preencher entrega", () => {
    expect(faltaEntregaCredito(faltaParaContinuar({ ...base, uf: "RJ" }))).toBe(false);
  });
});
