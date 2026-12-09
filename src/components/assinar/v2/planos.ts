/** Lista única de recursos dos 4 planos: incluídos primeiro, não incluídos por último. */
export type PlanoCard = "basico" | "rotina" | "mensal" | "anual";

const AKASHA: Record<PlanoCard, string> = { basico: "7 dias livres", rotina: "10 por mês", mensal: "Sem limite", anual: "Sem limite" };
const TODOS: PlanoCard[] = ["basico", "rotina", "mensal", "anual"];
const PAGOS: PlanoCard[] = ["rotina", "mensal", "anual"];
const PREMIUM: PlanoCard[] = ["mensal", "anual"];

export const RECURSOS_PLANO: { chave: string; texto: (p: PlanoCard) => string; on: PlanoCard[] }[] = [
  { chave: "teste", texto: () => "Teste de dosha completo + análise", on: TODOS },
  { chave: "biblioteca", texto: () => "Biblioteca com aulas abertas", on: TODOS },
  { chave: "akasha", texto: (p) => `Akasha IA: ${AKASHA[p]}`, on: TODOS },
  { chave: "conhece", texto: () => "Conhece seu dosha e seu quadro", on: TODOS },
  { chave: "conversas", texto: () => "Conversas sem limite, de dia ou de madrugada", on: PREMIUM },
  { chave: "pesquisa", texto: () => "Modo Pesquisa nas aulas", on: PREMIUM },
  { chave: "rotina", texto: () => "Rotina completa da semana, com preparo e porquê", on: PAGOS },
  { chave: "revisao", texto: () => "Revisão mensal do seu quadro", on: PAGOS },
  { chave: "conteudo", texto: () => "Artigos e vídeos escolhidos pro seu quadro", on: PAGOS },
  { chave: "curso", texto: () => "Curso Rotinas Diárias do Ayurveda", on: ["anual"] },
];

export function linhasDoPlano(plano: PlanoCard) {
  const todas = RECURSOS_PLANO.map((r) => ({ chave: r.chave, texto: r.texto(plano), on: r.on.includes(plano) }));
  const lista = [...todas.filter((l) => l.on), ...todas.filter((l) => !l.on)];
  if (plano === "anual") lista.push({ chave: "desconto", texto: "38% de desconto sobre o mensal", on: true });
  return lista;
}
