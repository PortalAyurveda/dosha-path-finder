import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Dados da página /assinar. Tudo vem da função assinar_perfil_do_usuario.
 * Enquanto ela não responde (ou não existe), a página usa o modelo geral abaixo,
 * igual ao mockup, e marca as abas como "Exemplo".
 */

const IMG = "https://api.portalayurveda.com/storage/v1/object/public/portal_images/";
const yt = (id: string) => `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;

export type DoshaNome = "Vata" | "Pitta" | "Kapha";
export type Pontos = { vata: number; pitta: number; kapha: number };
export type ReceitaMini = { titulo: string; resumo?: string; imagem: string; slug?: string | null };
export type Mensagem = { de: "u" | "t"; texto: string; receita?: ReceitaMini | null };
export type Achado = { tipo: string; titulo: string; detalhe: string; capa: string };
export type Refeicao = { momento: string; titulo: string; resumo: string; imagem: string };
export type ReceitaAberta = {
  momento: string; dia: string; titulo: string; imagem: string; efeito: string;
  ingredientes: string; preparo: string; sentir: string;
};
export type ReceitaGrade = {
  titulo: string; resumo: string; imagem: string; categoria: string;
  refeicao: "cafe" | "almoco" | "jantar" | "bebida" | "lanche";
  reduz: Array<"vata" | "pitta" | "kapha">; sem_leite: boolean; slug?: string | null;
};
export type Video = { titulo: string; aula: string; minuto: string; capa: string; dosha: string; youtube_id?: string | null };
export type Relato = { texto: string; credencial: string };

export type PerfilAssinar = {
  /** true quando o conteúdo das abas foi escolhido para esta pessoa */
  personalizado: boolean;
  rotulo_dosha: string;
  dosha_agravado: DoshaNome;
  conversa: Mensagem[];
  consulta: string;
  achados: Achado[];
  dia_semana: number;
  semana: Refeicao[];
  momentos: string[];
  receita_aberta: ReceitaAberta;
  receitas: ReceitaGrade[];
  total_receitas: number;
  total_sem_leite: number;
  videos: Video[];
  relatos: Relato[];
  /** pontos reais do teste, quando a pessoa está logada e fez o teste */
  pontos: Pontos | null;
  /** histórico das revisões (o último é o mais recente) */
  revisoes: Pontos[];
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
    { momento: "Café", titulo: "Suco Matinal Ayurveda", resumo: "Desperta o agni pela manhã sem pesar.", imagem: IMG + "receita-suco-matinal-ayurveda.webp" },
    { momento: "Almoço", titulo: "Kitchari Antivata com Abobrinha e Cenoura", resumo: "Menos gases e menos peso depois de comer.", imagem: IMG + "receita-kitchari-antivata-com-abobrinha-e-cenoura.webp" },
    { momento: "Lanche", titulo: "Compota de Pera e Maçã com Erva-Doce", resumo: "Doçura calmante, sem acidez.", imagem: IMG + "receita-compota-de-pera-e-maca-com-erva-doce.webp" },
    { momento: "Jantar", titulo: SOPA.titulo, resumo: "Calor interno para a noite.", imagem: SOPA.imagem },
    { momento: "Tônico", titulo: "Antídoto de coco com tâmara e cardamomo", resumo: "Nutre e acalma sem aquecer.", imagem: IMG + "receita-antidoto-de-coco-fresco-com-tamara-e-cardamomo.webp" },
  ],
  momentos: ["6h Ritual", "Café", "Lanche", "Almoço", "Lanche da tarde", "Jantar", "21h Tônico", "Dormir"],
  receita_aberta: {
    momento: "Jantar", dia: "Quarta", titulo: SOPA.titulo, imagem: SOPA.imagem,
    efeito: "Vata ▼ reduz · Pitta neutro · Kapha ▲ agrava um pouco",
    ingredientes: "400 g de abóbora, gengibre fresco, 1 colher de ghee, cúrcuma, sal do Himalaia, 400 ml de água.",
    preparo: "cozinhe a abóbora, junte o gengibre e a cúrcuma, finalize com ghee e sirva quente.",
    sentir: "aconchego, calor interno e a sensação de estar bem nutrida.",
  },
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
    { titulo: "Ritual de sono com aquecimento do rosto e mãos no coração", aula: "Estudo do Agni: os 4 tipos de Agni", minuto: "27:42", capa: yt("lAhYuAfyZCQ"), dosha: "Vata", youtube_id: "lAhYuAfyZCQ" },
    { titulo: "Sono regenerador entre 22h30 e 6h", aula: "Rotina Diária Ayurveda: guia completo", minuto: "18:01", capa: yt("ZP1kLeqUQpc"), dosha: "Vata", youtube_id: "ZP1kLeqUQpc" },
    { titulo: "Massagem com óleo de gergelim para ressecamento", aula: "Fórmulas Ayurvédicas Práticas para Longevidade", minuto: "35:36", capa: yt("REWwnY8aysk"), dosha: "Vata", youtube_id: "REWwnY8aysk" },
  ],
  relatos: [
    { texto: "Dormi melhor. E peguei meus exames laboratoriais estão ótimos. Gratidão. Vou continuar a dieta e o Madhu anti vata. Acho que ele que baixou meu colesterol e me fez ir ao banheiro todo dia.", credencial: "Premium · 3 meses no Portal · 72 conversas com a Akasha" },
    { texto: "Estou dormindo profundamente. Não fazia isso há mais de 6 anos. Sem as câimbras e quase sem os calores da menopausa. Fiz a dieta que o professor me indicou e melhorei muito. Agora aprendi a ler minha língua aqui no Portal.", credencial: "Premium · 1 mês · 39 conversas com a Akasha" },
    { texto: "A rinite melhorou. Nunca imaginei que o Ghee ia fazer isso por mim. Achei que ia me pesar e piorar a alergia por ser do leite. Confiei na rotina e veio o resultado.", credencial: "Assinante da Rotina mensal · 2 meses" },
    { texto: "Não acordo mais de madrugada para urinar. Até o ronco diminuiu segundo o marido. Passei a digerir melhor quando coloquei essas receitas novas. Obrigada.", credencial: "Premium · 6 meses no Portal · 1686 conversas com a Akasha" },
    { texto: "Aquela fome do diabetes eu não sinto mais. Fome zerada, comendo nos horários normais. Que bom que conheci Tâmaras e Ayurveda.", credencial: "Premium · 801 conversas com a Akasha" },
    { texto: "Fiz consultas com o Edson, era Vata e Pitta agravadíssimo, com alergias de 8 anos. Em 6 meses de tratamento disciplinado saí do quadro alérgico e emagreci uns 10 kg. Agora estou seguindo com a Akasha.", credencial: "Premium e paciente da clínica · 33 conversas com a Akasha" },
  ],
  pontos: null,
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

/** Junta o que a função devolveu com o modelo geral: campo ausente ou inválido usa o modelo geral. */
export function normalizarPerfil(raw: unknown): PerfilAssinar {
  const g = PERFIL_GERAL;
  if (!raw || typeof raw !== "object") return g;
  const r = raw as Record<string, any>;
  const m = (r.modelo && typeof r.modelo === "object" ? r.modelo : r) as Record<string, any>;
  const ag = texto(m.dosha_agravado ?? r.dosha_agravado);
  const revisoes = Array.isArray(r.revisoes) ? r.revisoes.map(pontos).filter(Boolean) as Pontos[] : [];
  return {
    personalizado: r.personalizado === true,
    rotulo_dosha: texto(m.rotulo_dosha) ?? g.rotulo_dosha,
    dosha_agravado: ag === "Vata" || ag === "Pitta" || ag === "Kapha" ? ag : g.dosha_agravado,
    conversa: lista<Mensagem>(m.conversa, (x) => (x?.de === "u" || x?.de === "t") && texto(x?.texto)) ?? g.conversa,
    consulta: texto(m.consulta) ?? g.consulta,
    achados: lista<Achado>(m.achados, (x) => texto(x?.titulo) && texto(x?.capa)) ?? g.achados,
    dia_semana: num(m.dia_semana) ?? g.dia_semana,
    semana: lista<Refeicao>(m.semana, (x) => texto(x?.titulo) && texto(x?.imagem)) ?? g.semana,
    momentos: lista<string>(m.momentos, (x) => !!texto(x)) ?? g.momentos,
    receita_aberta: m.receita_aberta && texto(m.receita_aberta.titulo) ? { ...g.receita_aberta, ...m.receita_aberta } : g.receita_aberta,
    receitas: lista<ReceitaGrade>(m.receitas, (x) => texto(x?.titulo) && texto(x?.imagem)) ?? g.receitas,
    total_receitas: num(r.total_receitas ?? m.total_receitas) ?? g.total_receitas,
    total_sem_leite: num(r.total_sem_leite ?? m.total_sem_leite) ?? g.total_sem_leite,
    videos: lista<Video>(m.videos, (x) => texto(x?.titulo) && texto(x?.capa)) ?? g.videos,
    relatos: lista<Relato>(m.relatos, (x) => !!texto(x?.texto)) ?? g.relatos,
    pontos: pontos(r.pontos),
    revisoes: revisoes.length ? revisoes : g.revisoes,
  };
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

/**
 * Série do gráfico da aba Revisão: o histórico que a função devolveu; senão os pontos reais
 * do teste (um ponto só); senão o exemplo geral.
 */
export function revisaoDaPagina(perfil: PerfilAssinar, testeReal: Pontos | null) {
  const historicoReal = perfil.revisoes !== PERFIL_GERAL.revisoes;
  const atual = perfil.pontos ?? testeReal;
  const serie = historicoReal ? perfil.revisoes : atual ? [atual] : PERFIL_GERAL.revisoes;
  const real = historicoReal || !!atual;
  const ultimo = serie[serie.length - 1];
  const agravado: DoshaNome = !real ? perfil.dosha_agravado
    : ultimo.vata >= ultimo.pitta && ultimo.vata >= ultimo.kapha ? "Vata" : ultimo.pitta >= ultimo.kapha ? "Pitta" : "Kapha";
  return { serie, real, agravado };
}
