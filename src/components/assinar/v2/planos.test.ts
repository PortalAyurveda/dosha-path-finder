import { describe, expect, it } from "vitest";
import { linhasDoPlano } from "./planos";
import { normalizarPerfil, PERFIL_GERAL, revisaoDaPagina } from "@/lib/assinarPerfil";

describe("planos da página Assinar", () => {
  it("todos os planos têm a mesma lista, incluídos primeiro", () => {
    for (const p of ["basico", "rotina", "mensal", "anual"] as const) {
      const l = linhasDoPlano(p);
      const primeiroOff = l.findIndex((x) => !x.on);
      expect(primeiroOff === -1 || l.slice(primeiroOff).every((x) => !x.on)).toBe(true);
    }
    expect(linhasDoPlano("rotina").length).toBe(linhasDoPlano("mensal").length);
  });
  it("só o anual tem curso e 38% de desconto", () => {
    expect(linhasDoPlano("anual").at(-1)?.texto).toBe("38% de desconto sobre o mensal");
    expect(linhasDoPlano("mensal").find((x) => x.chave === "curso")?.on).toBe(false);
    expect(linhasDoPlano("basico").filter((x) => x.on).length).toBe(4);
  });
});

describe("dados da função assinar_perfil_do_usuario", () => {
  it("sem resposta usa o modelo geral", () => {
    expect(normalizarPerfil(null)).toBe(PERFIL_GERAL);
  });
  it("pontos reais do teste entram no gráfico quando não há histórico", () => {
    const r = revisaoDaPagina(PERFIL_GERAL, { vata: 12, pitta: 33, kapha: 9 });
    expect(r.real).toBe(true);
    expect(r.serie).toEqual([{ vata: 12, pitta: 33, kapha: 9 }]);
    expect(r.agravado).toBe("Pitta");
  });
  it("sem teste o gráfico é o exemplo", () => {
    expect(revisaoDaPagina(PERFIL_GERAL, null).real).toBe(false);
  });
});
