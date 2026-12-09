import { describe, expect, it } from "vitest";
import { linhasDoPlano } from "./planos";
import { fraseDoQuadro, normalizarPerfil, PERFIL_GERAL, revisaoDaPagina } from "@/lib/assinarPerfil";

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
  it("lê o formato da função: papel, momentos, relatos parecidos e revisão", () => {
    const p = normalizarPerfil({
      modo: "personalizado", dosha: "Kapha", faixa: "Acúmulo", pontos_exibidos: 40,
      teste: { id_publico: "abc", vata: 10, pitta: 12, kapha: 40 },
      conversa: [{ papel: "u", texto: "oi" }, { papel: "t", texto: "olá", receita: { titulo: "Sopa", imagem: "x.webp", efeito: "Aquece. Nutre." } }],
      semana: [{ momento: "Ritual das 6h", tipo: "aula", titulo: "Rotina", capa: "c.jpg", capa_reserva: "r.jpg", minuto: "04:03" },
        { momento: "Jantar", tipo: "receita", titulo: "Sopa", imagem: "s.webp", ingredientes: [{ qtd: "400 g", item: "abóbora" }], preparo: ["Cozinhe."], reduz: ["Kapha"], efeito: "Leveza." }],
      relatos: [{ texto: "a", assinatura: "Premium", parecido: true }],
      revisao: { exemplo: false, meses: [{ vata: 1, pitta: 2, kapha: 3, rotulo: "Jan" }] },
      receitas: { total: 127, sem_leite: 101 },
    });
    expect(p.personalizado).toBe(true);
    expect(p.conversa[1]).toMatchObject({ de: "t", receita: { titulo: "Sopa", resumo: "Aquece." } });
    expect(p.semana.map((m) => m.tipo)).toEqual(["aula", "receita"]);
    expect(p.semana[1].ingredientes).toBe("400 g de abóbora.");
    expect(p.relatos[0]).toMatchObject({ credencial: "Premium", parecido: true });
    expect(revisaoDaPagina(p)).toMatchObject({ real: true, rotulos: ["Jan"], agravado: "Kapha" });
    expect(fraseDoQuadro(p)).toBe("O seu Kapha está em 40 pontos, faixa Acúmulo.");
    expect(p.total_sem_leite).toBe(101);
  });
  it("sem teste o gráfico é o exemplo", () => {
    expect(revisaoDaPagina(PERFIL_GERAL).real).toBe(false);
  });
});


describe("revisão e relatos sem substituir dados do banco", () => {
  it("preserva os seis meses, os três doshas, o resumo e o HTML", () => {
    const meses = Array.from({ length: 6 }, (_, i) => ({ rotulo: `Mês ${i + 1}`, vata: 47 - i * 4, pitta: 23 - i, kapha: 13 - i }));
    const resumo = "Resumo devolvido pela função";
    const html = '<section><h3>Seu acompanhamento regular</h3></section>';
    const p = normalizarPerfil({ revisao: { meses, resumo, grafico_html: html } });
    expect(p.revisoes).toEqual(meses.map(({ vata, pitta, kapha }) => ({ vata, pitta, kapha })));
    expect(p.rotulos_revisao).toEqual(meses.map((m) => m.rotulo));
    expect(p.revisao_resumo).toBe(resumo);
    expect(p.revisao_grafico_html).toBe(html);
  });
  it("mantém os seis relatos na ordem recebida", () => {
    const relatos = Array.from({ length: 6 }, (_, i) => ({ texto: `Relato ${i}`, assinatura: `Pessoa ${i}`, parecido: true }));
    expect(normalizarPerfil({ relatos }).relatos.map((r) => r.texto)).toEqual(relatos.map((r) => r.texto));
  });
  it("não inventa números quando a revisão não foi recebida", () => {
    expect(normalizarPerfil({}).revisoes).toEqual([]);
    expect(PERFIL_GERAL.revisoes).toEqual([]);
  });
});
