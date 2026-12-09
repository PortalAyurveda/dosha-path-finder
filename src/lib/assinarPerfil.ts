import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Dados da página /assinar. Tudo vem da função assinar_perfil_do_usuario.
 * Enquanto ela não responde, a página usa o modelo geral abaixo e marca as abas como "Exemplo".
 */

const IMG = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/";
const yt = (id: string) => `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;

export type DoshaNome = "Vata" | "Pitta" | "Kapha";
export type Pontos = { vata: number; pitta: number; kapha: number };
export type ReceitaMini = { titulo: string; resumo?: string; imagem: string; slug?: string | null };
export type Mensagem = { de: "u" | "t"; texto: string; receita?: ReceitaMini | null };
export type Achado = { tipo: string; titulo: string; detalhe: string; capa: string; reserva?: string | null; url?: string | null };
/** Um dos 8 momentos do dia: receita aberta ou aula (ritual das 6h e hora de dormir). */
export type Momento = {
  momento: string; tipo: "receita" | "aula"; titulo: string; resumo: string; imagem: string; reserva?: string | null;
  efeito?: string; ingredientes?: string; preparo?: string; sentir?: string;
  aula?: string; minuto?: string; url?: string | null; slug?: string | null;
};
export type ReceitaGrade = {
  titulo: string; resumo: string; imagem: string; categoria: string;
  refeicao: "cafe" | "almoco" | "jantar" | "bebida" | "lanche";
  reduz: Array<"vata" | "pitta" | "kapha">; sem_leite: boolean; slug?: string | null;
};
export type Video = { titulo: string; aula: string; minuto: string; capa: string; reserva?: string | null; dosha: string; url?: string | null };
export type Relato = { texto: string; credencial: string; parecido?: boolean };
export type TesteAssinar = { id_publico: string; vata: number; pitta: number; kapha: number };

export type PerfilAssinar = {
  /** modo "personalizado" da função: pessoa logada com teste e algum dosha acima do normal */
  personalizado: boolean;
  rotulo_dosha: string;
  dosha_agravado: DoshaNome;
  faixa: string | null;
  pontos_exibidos: number | null;
  teste: TesteAssinar | null;
  conversa: Mensagem[];
  consulta: string;
  achados: Achado[];
  dia_semana: number;
  semana: Momento[];
  receitas: ReceitaGrade[];
  total_receitas: number;
  total_sem_leite: number;
  videos: Video[];
  relatos: Relato[];
  revisoes: Pontos[];
  rotulos_revisao: string[];
  revisao_exemplo: boolean;
};

const SOPA: ReceitaMini = {
  titulo: "Sopa de abóbora com gengibre e ghee",
  resumo: "Aconchego e calor interno. Acalma o Vata.",
  imagem: IMG + "receita-sopa-de-abobora-com-gengibre-e-ghee.webp",
};

export const PERFIL_GERAL: PerfilAssinar = {
  personalizado: false,
  rotulo_dosha: "Vata-Pitta",
  dosha_agravado: "Vata",
  faixa: null,
  pontos_exibidos: null,
  teste: null,
  conversa: [
    { de: "u", texto: "Acordo todo dia às 3h da manhã e não volto a dormir. O que eu faço?" },
    { de: "t", texto: "Das 2h às 6h é a hora do **Vata**, e o seu Vata está em **48 pontos, faixa Adoecido**. É comum o sono quebrar justo aí. Me conta: a que horas você janta e o que come?" },
    { de: "u", texto: "Janto às 21h, quase sempre uma salada." },
    { de: "t", texto: "Salada crua e tarde agita o Vata. Nos próximos dias, jante até 19h30, algo quente e cozido, e feche a noite com um chá morno de erva-doce. Separei uma sopa para você:", receita: SOPA },
    { de: "u", texto: "Vou fazer hoje!" },
    { de: "t", texto: "Combinado. Amanhã me conta como foi a noite e eu ajusto a sua semana." },
  ],
  consulta: "acordo às 3h e não volto a dormir",
  achados: [
    { tipo: "Aula", titulo: "Ritual de sono com aquecimento do rosto e mãos no coração", detalhe: "Aula · minuto 27:42 · escolhido para o seu quadro", capa: yt("lAhYuAfyZCQ") },
    { tipo: "Aula", titulo: "Sono regenerador entre 22h30 e 6h", detalhe: "Aula · minuto 18:01", capa: yt("ZP1kLeqUQpc") },
    { tipo: "Receita", titulo: SOPA.titulo, detalhe: "Jantar que acalma o Vata", capa: SOPA.imagem },
  ],
  dia_semana: 2,
  semana: [
    { momento: "Café", tipo: "receita", titulo: "Suco Matinal Ayurveda", resumo: "Desperta o agni pela manhã sem pesar.", imagem: IMG + "receita-suco-matinal-ayurveda.webp" },
    { momento: "Almoço", tipo: "receita", titulo: "Kitchari Antivata com Abobrinha e Cenoura", resumo: "Menos gases e menos peso depois de comer.", imagem: IMG + "receita-kitchari-antivata-com-abobrinha-e-cenoura.webp" },
    { momento: "Lanche", tipo: "receita", titulo: "Compota de Pera e Maçã com Erva-Doce", resumo: "Doçura calmante, sem acidez.", imagem: IMG + "receita-compota-de-pera-e-maca-com-erva-doce.webp" },
    {
      momento: "Jantar", tipo: "receita", titulo: SOPA.titulo, resumo: "Calor interno para a noite.", imagem: SOPA.imagem,
      efeito: "Vata ▼ reduz · Kapha ▲ agrava um pouco",
      ingredientes: "400 g de abóbora, gengibre fresco, 1 colher de ghee, cúrcuma, sal do Himalaia, 400 ml de água.",
      preparo: "cozinhe a abóbora, junte o gengibre e a cúrcuma, finalize com ghee e sirva quente.",
      sentir: "aconchego, calor interno e a sensação de estar bem nutrida.",
    },
    { momento: "Tônico", tipo: "receita", titulo: "Antídoto de coco com tâmara e cardamomo", resumo: "Nutre e acalma sem aquecer.", imagem: IMG + "receita-antidoto-de-coco-fresco-com-tamara-e-cardamomo.webp" },
  ],
  receitas: [
    { titulo: "Suco Matinal Ayurveda", resumo: "Agni mais ativo desde cedo.", categoria: "Desjejum", refeicao: "cafe", reduz: ["vata", "kapha"], sem_leite: true, imagem: IMG + "receita-suco-matinal-ayurveda.webp" },
    { titulo: "Kitchari Antivata com Abobrinha e Cenoura", resumo: "Menos gases, menos peso.", categoria: "Prato completo", refeicao: "almoco", reduz: ["vata"], sem_leite: false, imagem: IMG + "receita-kitchari-antivata-com-abobrinha-e-cenoura.webp" },
    { titulo: "Purê de Batata-Doce com Ghee e Coentro", resumo: "Conforto e doçura calmante.", categoria: "Prato completo", refeicao: "almoco", reduz: ["vata", "pitta"], sem_leite: false, imagem: IMG + "receita-pure-de-batata-doce-com-ghee-e-coentro.webp" },
    { titulo: "Compota de Pera e Maçã com Erva-Doce", resumo: "Frescor e leveza.", categoria: "Lanche leve", refeicao: "lanche", reduz: ["vata", "pitta"], sem_leite: true, imagem: IMG + "receita-compota-de-pera-e-maca-com-erva-doce.webp" },
    { titulo: SOPA.titulo, resumo: "Calor interno para a noite.", categoria: "Jantar", refeicao: "jantar", reduz: ["vata"], sem_leite: false, imagem: SOPA.imagem },
    { titulo: "Antídoto de coco com tâmara e cardamomo", resumo: "Nutre e acalma sem aquecer.", categoria: "Bebida", refeicao: "bebida", reduz: ["vata", "pitta"], sem_leite: true, imagem: IMG + "receita-antidoto-de-coco-fresco-com-tamara-e-cardamomo.webp" },
    { titulo: "Kitchari com salsa", resumo: "Prato-remédio que acalma o Vata.", categoria: "Prato completo", refeicao: "jantar", reduz: ["vata", "kapha"], sem_leite: true, imagem: IMG + "receita-kitchari-com-salsa-e-oleo-vegetal.webp" },
    { titulo: "Abobrinha recheada com panir", resumo: "Jantar leve que refresca o Pitta.", categoria: "Jantar", refeicao: "jantar", reduz: ["pitta"], sem_leite: false, imagem: IMG + "receita-abobrinha-recheada-com-panir-assada-no-forno.webp" },
  ],
  total_receitas: 127,
  total_sem_leite: 102,
  videos: [
    { titulo: "Ritual de sono com aquecimento do rosto e mãos no coração", aula: "Estudo do Agni: os 4 tipos de Agni", minuto: "27:42", capa: yt("lAhYuAfyZCQ"), dosha: "Vata", url: "https://www.youtube.com/watch?v=lAhYuAfyZCQ&t=1662s" },
    { titulo: "Sono regenerador entre 22h30 e 6h", aula: "Rotina Diária Ayurveda: guia completo", minuto: "18:01", capa: yt("ZP1kLeqUQpc"), dosha: "Vata", url: "https://www.youtube.com/watch?v=ZP1kLeqUQpc&t=1081s" },
    { titulo: "Massagem com óleo de gergelim para ressecamento", aula: "Fórmulas Ayurvédicas Práticas para Longevidade", minuto: "35:36", capa: yt("REWwnY8aysk"), dosha: "Vata", url: "https://www.youtube.com/watch?v=REWwnY8aysk&t=2136s" },
  ],
  relatos: [
    { texto: "Dormi melhor. E peguei meus exames laboratoriais estão ótimos. Gratidão. Vou continuar a dieta e o Madhu anti vata. Acho que ele que baixou meu colesterol e me fez ir ao banheiro todo dia.", credencial: "Premium · 3 meses no Portal · 72 conversas com a Akasha" },
    { texto: "Estou dormindo profundamente. Não fazia isso há mais de 6 anos. Sem as câimbras e quase sem os calores da menopausa. Fiz a dieta que o professor me indicou e melhorei muito. Agora aprendi a ler minha língua aqui no Portal.", credencial: "Premium · 1 mês · 39 conversas com a Akasha" },
    { texto: "A rinite melhorou. Nunca imaginei que o Ghee ia fazer isso por mim. Achei que ia me pesar e piorar a alergia por ser do leite. Confiei na rotina e veio o resultado.", credencial: "Assinante da Rotina mensal · 2 meses" },
    { texto: "Não acordo mais de madrugada para urinar. Até o ronco diminuiu segundo o marido. Passei a digerir melhor quando coloquei essas receitas novas. Obrigada.", credencial: "Premium · 6 meses no Portal · 1686 conversas com a Akasha" },
    { texto: "Aquela fome do diabetes eu não sinto mais. Fome zerada, comendo nos horários normais. Que bom que conheci Tâmaras e Ayurveda.", credencial: "Premium · 801 conversas com a Akasha" },
    { texto: "Fiz consultas com o Edson, era Vata e Pitta agravadíssimo, com alergias de 8 anos. Em 6 meses de tratamento disciplinado saí do quadro alérgico e emagreci uns 10 kg. Agora estou seguindo com a Akasha.", credencial: "Premium e paciente da clínica · 33 conversas com a Akasha" },
  ],
  revisao_exemplo: true,
  rotulos_revisao: ["Mês 1", "Mês 2", "Mês 3", "Mês 4", "Mês 5"],
  revisoes: [
    { vata: 48, pitta: 22, kapha: 15 },
    { vata: 42, pitta: 22, kapha: 14 },
    { vata: 36, pitta: 20, kapha: 15 },
    { vata: 30, pitta: 19, kapha: 13 },
    { vata: 24, pitta: 18, kapha: 14 },
  ],
};

const lista = <T,>(v: unknown, ok: (x: any) => unknown): T[] | null =>
  Array.isArray(v) && v.length > 0 && v.every(ok) ? (v as T[]) : null;
const texto = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null);
const pontos = (v: any): Pontos | null => {
  if (!v || typeof v !== "object") return null;
  const vata = num(v.vata ?? v.vatascore), pitta = num(v.pitta ?? v.pittascore), kapha = num(v.kapha ?? v.kaphascore);
  return vata === null || pitta === null || kapha === null ? null : { vata, pitta, kapha };
};

const doshaNome = (v: unknown): DoshaNome | null => {
  const t = texto(v);
  const n = t ? t[0].toUpperCase() + t.slice(1).toLowerCase() : "";
  return n === "Vata" || n === "Pitta" || n === "Kapha" ? n : null;
};
/** Primeira frase de um texto longo, para os resumos curtos. */
const curto = (v: unknown) => {
  const t = texto(v) ?? "";
  const i = t.search(/[.!?](\s|$)/);
  return i > 0 ? t.slice(0, i + 1) : t;
};
const juntarIngredientes = (v: unknown) =>
  Array.isArray(v) ? v.map((x: any) => (typeof x === "string" ? x : [x?.qtd, x?.item].filter(Boolean).join(" de "))).filter(Boolean).join("; ") + "." : texto(v) ?? undefined;
const juntarPreparo = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").join(" ") : texto(v) ?? undefined);
const linhaEfeito = (reduz: unknown, agrava: unknown) => {
  const r = Array.isArray(reduz) ? reduz.map(doshaNome).filter(Boolean) : [];
  const a = Array.isArray(agrava) ? agrava.map(doshaNome).filter(Boolean) : [];
  return [...r.map((d) => `${d} ▼ reduz`), ...a.map((d) => `${d} ▲ agrava`)].join(" · ") || undefined;
};

function momentoDe(x: any): Momento | null {
  if (!texto(x?.titulo) || !texto(x?.momento)) return null;
  if (x.tipo === "aula") {
    if (!texto(x.capa)) return null;
    return { momento: x.momento, tipo: "aula", titulo: x.titulo, resumo: `Aula · minuto ${x.minuto ?? ""}`.trim(), imagem: x.capa, reserva: texto(x.capa_reserva), aula: texto(x.aula) ?? undefined, minuto: texto(x.minuto) ?? undefined, url: texto(x.url) };
  }
  if (!texto(x.imagem)) return null;
  return {
    momento: x.momento, tipo: "receita", titulo: x.titulo, resumo: curto(x.efeito), imagem: x.imagem, slug: texto(x.slug),
    efeito: linhaEfeito(x.reduz, x.agrava), ingredientes: juntarIngredientes(x.ingredientes), preparo: juntarPreparo(x.preparo), sentir: texto(x.efeito) ?? undefined,
  };
}
function achadoDe(x: any): Achado | null {
  if (!texto(x?.titulo)) return null;
  if (x.tipo === "receita") return texto(x.imagem) ? { tipo: "Receita", titulo: x.titulo, detalhe: curto(x.efeito) || "Receita do Portal", capa: x.imagem } : null;
  return texto(x.capa) ? { tipo: "Aula", titulo: x.titulo, detalhe: `Aula · minuto ${x.minuto ?? ""}`.trim(), capa: x.capa, reserva: texto(x.capa_reserva), url: texto(x.url) } : null;
}
const semNulos = <T,>(v: unknown, f: (x: any) => T | null): T[] | null => {
  if (!Array.isArray(v)) return null;
  const l = v.map(f).filter((x): x is T => x !== null);
  return l.length ? l : null;
};

/** Converte a resposta de assinar_perfil_do_usuario; campo ausente ou inválido usa o modelo geral. */
export function normalizarPerfil(raw: unknown): PerfilAssinar {
  const g = PERFIL_GERAL;
  if (!raw || typeof raw !== "object") return g;
  const r = raw as Record<string, any>;
  const dosha = doshaNome(r.dosha) ?? g.dosha_agravado;
  const t = r.teste && typeof r.teste === "object" ? r.teste : null;
  const teste: TesteAssinar | null = t && texto(t.id_publico) && num(t.vata) !== null && num(t.pitta) !== null && num(t.kapha) !== null
    ? { id_publico: t.id_publico, vata: num(t.vata)!, pitta: num(t.pitta)!, kapha: num(t.kapha)! } : null;
  const conversa = semNulos<Mensagem>(r.conversa, (x) => {
    const de = x?.papel ?? x?.de;
    if ((de !== "u" && de !== "t") || !texto(x?.texto)) return null;
    const rc = x.receita && texto(x.receita.titulo) && texto(x.receita.imagem)
      ? { titulo: x.receita.titulo, resumo: curto(x.receita.efeito) || undefined, imagem: x.receita.imagem, slug: texto(x.receita.slug) } : null;
    return { de, texto: x.texto, receita: rc };
  });
  const rev = r.revisao && typeof r.revisao === "object" ? r.revisao : null;
  const meses = rev && Array.isArray(rev.meses) ? rev.meses.filter((m: any) => pontos(m)) : [];
  const hoje = new Date().getDay();
  return {
    personalizado: r.modo === "personalizado",
    rotulo_dosha: dosha,
    dosha_agravado: dosha,
    faixa: texto(r.faixa),
    pontos_exibidos: num(r.pontos_exibidos),
    teste,
    conversa: conversa ?? g.conversa,
    consulta: texto(r.pesquisa?.consulta) ?? g.consulta,
    achados: semNulos(r.pesquisa?.resultados, achadoDe) ?? g.achados,
    dia_semana: hoje === 0 ? 6 : hoje - 1,
    semana: semNulos(r.semana, momentoDe) ?? g.semana,
    receitas: g.receitas,
    total_receitas: num(r.receitas?.total) ?? g.total_receitas,
    total_sem_leite: num(r.receitas?.sem_leite) ?? g.total_sem_leite,
    videos: semNulos<Video>(r.videos, (x) => (texto(x?.titulo) && texto(x?.capa)
      ? { titulo: x.titulo, aula: texto(x.aula) ?? "", minuto: texto(x.minuto) ?? "", capa: x.capa, reserva: texto(x.capa_reserva), dosha, url: texto(x.url) } : null)) ?? g.videos,
    relatos: semNulos<Relato>(r.relatos, (x) => (texto(x?.texto) ? { texto: x.texto, credencial: texto(x.assinatura) ?? texto(x.credencial) ?? "", parecido: x.parecido === true } : null)) ?? g.relatos,
    revisoes: meses.length ? meses.map((m: any) => pontos(m)!) : g.revisoes,
    rotulos_revisao: meses.length ? meses.map((m: any, i: number) => texto(m.rotulo) ?? `Mês ${i + 1}`) : g.rotulos_revisao,
    revisao_exemplo: meses.length ? rev.exemplo !== false : true,
  };
}

/** Frase do topo: "O seu Kapha está em 40 pontos, faixa Acúmulo." (só com teste). */
export function fraseDoQuadro(p: PerfilAssinar) {
  if (!p.teste || p.pontos_exibidos === null || !p.faixa) return null;
  return `O seu ${p.dosha_agravado} está em ${p.pontos_exibidos} pontos, faixa ${p.faixa}.`;
}

export function useAssinarPerfil(userId: string | null) {
  return useQuery({
    queryKey: ["assinar_perfil_do_usuario", userId],
    staleTime: 5 * 60 * 1000,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("assinar_perfil_do_usuario" as never);
      if (error) return null;
      return data as unknown;
    },
    select: (d) => (d ? normalizarPerfil(d) : PERFIL_GERAL),
  });
}

/** Série do gráfico da aba Revisão, como a função devolveu. */
export function revisaoDaPagina(perfil: PerfilAssinar) {
  return { serie: perfil.revisoes, rotulos: perfil.rotulos_revisao, real: !perfil.revisao_exemplo, agravado: perfil.dosha_agravado };
}
