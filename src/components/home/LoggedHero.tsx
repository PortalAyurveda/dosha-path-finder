import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Leaf, Lock } from "lucide-react";
import DOMPurify from "dompurify";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import BannerSlot from "@/components/banners/BannerSlot";

const C = { primary: "#352F54" };

const DOSHA_HSL: Record<string, string> = {
  Vata: "var(--vata)",
  Pitta: "var(--pitta)",
  Kapha: "var(--kapha)",
};

const LEAF_RADIUS_SM = {
  borderTopLeftRadius: "0.625rem",
  borderBottomRightRadius: "0.625rem",
  borderTopRightRadius: "0.125rem",
  borderBottomLeftRadius: "0.125rem",
} as const;

// Mesmo visual dos cartões do Hero público
export const CARTAO_HERO = "bg-white rounded-3xl border border-border shadow-lg";

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

type ItemDia = { slot: string; rotulo: string; nugget_id: string; slug: string | null; titulo: string; imagem: string | null };

type Objetivo = { verbo: "Acalmar" | "Nutrir"; dosha: "Vata" | "Pitta" | "Kapha" };

function calcObjetivos(v: number, p: number, k: number): Objetivo[] {
  const arr = [
    { dosha: "Vata" as const, score: v },
    { dosha: "Pitta" as const, score: p },
    { dosha: "Kapha" as const, score: k },
  ].sort((a, b) => b.score - a.score);
  const [top, mid, low] = arr;
  const out: Objetivo[] = [{ verbo: "Acalmar", dosha: top.dosha }];
  if (top.score > 0 && mid.score >= 0.8 * top.score) {
    out.push({ verbo: "Acalmar", dosha: mid.dosha });
  }
  out.push({ verbo: "Nutrir", dosha: low.dosha });
  return out;
}

const ObjetivoChip = ({ verbo, dosha }: Objetivo) => {
  const token = DOSHA_HSL[dosha];
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
      style={{
        ...LEAF_RADIUS_SM,
        background: `hsl(${token} / 0.14)`,
        color: `hsl(${token})`,
        boxShadow: `0 0 10px hsl(${token} / 0.28)`,
      }}
    >
      <Leaf className="h-2.5 w-2.5" />
      {verbo} {dosha}
    </span>
  );
};

const ScoreMiniChip = ({ dosha, score }: { dosha: "Vata" | "Pitta" | "Kapha"; score: number }) => {
  const token = DOSHA_HSL[dosha];
  const sign = score > 0 ? "+" : "−";
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded-md"
      style={{
        background: `hsl(${token} / 0.14)`,
        color: `hsl(${token})`,
        boxShadow: `0 0 6px hsl(${token} / 0.25)`,
      }}
    >
      {dosha.charAt(0)} {sign}{Math.abs(score)}
    </span>
  );
};

const ObjetivosRow = ({ objetivos }: { objetivos: Objetivo[] }) => (
  <div>
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
      Seu objetivo
    </p>
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {objetivos.map((o, i) => (
        <ObjetivoChip key={`${o.verbo}-${o.dosha}-${i}`} {...o} />
      ))}
    </div>
  </div>
);

const VATA_LEVELS = [
  { label: "Fixado", min: 50, max: 999 },
  { label: "Adoecido", min: 36, max: 49 },
  { label: "Acúmulo", min: 25, max: 35 },
  { label: "Normal", min: 17, max: 24 },
  { label: "Pouco", min: 0, max: 16 },
];
const PITTA_LEVELS = [
  { label: "Fixado", min: 50, max: 999 },
  { label: "Adoecido", min: 41, max: 49 },
  { label: "Acúmulo", min: 31, max: 40 },
  { label: "Normal", min: 20, max: 30 },
  { label: "Pouco", min: 0, max: 19 },
];
const KAPHA_LEVELS = [
  { label: "Fixado", min: 60, max: 999 },
  { label: "Adoecido", min: 51, max: 59 },
  { label: "Acúmulo", min: 36, max: 50 },
  { label: "Normal", min: 15, max: 35 },
  { label: "Pouco", min: 0, max: 14 },
];
const LEVELS_BY: Record<string, typeof VATA_LEVELS> = {
  Vata: VATA_LEVELS,
  Pitta: PITTA_LEVELS,
  Kapha: KAPHA_LEVELS,
};

const getLevelInfo = (dosha: string, score: number) => {
  const levels = LEVELS_BY[dosha] || VATA_LEVELS;
  for (let i = 0; i < levels.length; i++) {
    if (score >= levels[i].min && score <= levels[i].max) {
      return { label: levels[i].label, levelNum: levels.length - i };
    }
  }
  return { label: "Normal", levelNum: 2 };
};


const LoggedHero = () => {
  const { doshaResult, profile } = useUser();
  const id = doshaResult?.idPublico ?? "";

  const vata = doshaResult?.vatascore ?? 0;
  const pitta = doshaResult?.pittascore ?? 0;
  const kapha = doshaResult?.kaphascore ?? 0;
  const total = vata + pitta + kapha;
  const primaryDosha = doshaResult?.doshaprincipal?.split("-")[0] || "Vata";
  const objetivos = total > 0 ? calcObjetivos(vata, pitta, kapha) : [];

  const temAcessoRotina =
    profile?.is_premium === true ||
    (profile?.subscription_status === "active" &&
      ["rotina", "mensal", "anual"].includes(profile?.plano ?? "") &&
      (!profile?.premium_until || new Date(profile.premium_until) > new Date()));

  const { data: frase } = useQuery({
    queryKey: ["logged-hero-frase", id],
    enabled: !!id,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("meu_dosha_grafico_dados", { p_idpublico: id });
      if (error) return null;
      const f = (data as any)?.frase;
      return typeof f === "string" && f.trim() ? f : null;
    },
  });

  const { data: itens = [] } = useQuery({
    queryKey: ["meu-dia", id],
    enabled: temAcessoRotina && !!id,
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("meu_dia" as any, { p_idpublico: id });
      if (error) return [];
      return (data ?? []) as ItemDia[];
    },
  });

  const { data: seuHojeModulos } = useQuery({
    queryKey: ["seu-hoje-modulos"],
    queryFn: async () => {
      const { data } = await (supabase.from("seu_hoje_modulos" as any) as any)
        .select("chave, ordem, html, tags")
        .eq("ativo", true)
        .order("ordem", { ascending: true });
      return ((data ?? []) as { chave: string; ordem: number; html: string | null; tags: string[] | null }[]);
    },
    staleTime: 30 * 60 * 1000,
  });

  const modulosDoDia = (() => {
    const doshaAtual = primaryDosha.toLowerCase();
    return (seuHojeModulos ?? [])
      .filter((m) => {
        const tags = m.tags ?? [];
        if (tags.length === 0) return true;
        return tags.some((t) => t.toLowerCase() === "todos" || t.toLowerCase() === doshaAtual);
      })
      .filter((m) => !!m.html)
      .map((m) => ({
        chave: m.chave,
        cleanHtml: DOMPurify.sanitize(m.html as string, {
          ADD_ATTR: ["target", "class"],
          ADD_TAGS: ["svg", "path", "circle", "rect", "g", "line", "polyline", "polygon", "defs", "use"],
        }),
      }));
  })();

  const rawFirst = doshaResult?.nome?.split(" ")[0] || profile?.nome?.split(" ")[0] || "";
  const firstName = rawFirst ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1).toLowerCase() : "";

  const hoje = new Date();
  const dataTxt = `${DIAS[hoje.getDay()]}, ${hoje.getDate()} de ${MESES[hoje.getMonth()]}`;
  const dataHoje = dataTxt.charAt(0).toUpperCase() + dataTxt.slice(1);

  const pontos = [
    { nome: "Vata", score: vata },
    { nome: "Pitta", score: pitta },
    { nome: "Kapha", score: kapha },
  ];

  return (
    <section
      className="relative overflow-hidden"
      style={{
        background: "linear-gradient(100deg, hsl(228 70% 96%) 0%, hsl(0 70% 97%) 50%, hsl(48 80% 95%) 100%)",
      }}
    >
      <div className="w-full max-w-6xl mx-auto px-4 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* Cartão do dosha */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className={`${CARTAO_HERO} p-6 md:p-8`}>
              <h1 className="font-serif font-bold text-2xl md:text-3xl leading-tight" style={{ color: C.primary }}>
                Olá{firstName ? `, ${firstName}` : ""}.
              </h1>
              <p className="mt-2 text-sm md:text-base text-foreground/80">
                Seu dosha agravado é{" "}
                <strong style={{ color: `hsl(${DOSHA_HSL[primaryDosha] ?? DOSHA_HSL.Vata})` }}>{primaryDosha}</strong>.
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                {pontos.map((p) => (
                  <div key={p.nome}>
                    <p className="font-serif font-bold text-4xl md:text-5xl leading-none" style={{ color: `hsl(${DOSHA_HSL[p.nome]})` }}>
                      {p.score}
                    </p>
                    <p className="mt-1.5 text-[11px] md:text-xs text-muted-foreground">
                      {p.nome} · {getLevelInfo(p.nome, p.score).label}
                    </p>
                  </div>
                ))}
              </div>

              {objetivos.length > 0 && (
                <div className="mt-5">
                  <ObjetivosRow objetivos={objetivos} />
                </div>
              )}

              {doshaResult?.agniPrincipal && (
                <p className="mt-4 text-sm text-muted-foreground">Fogo digestivo (Agni): {doshaResult.agniPrincipal}</p>
              )}

              {frase && <p className="mt-3 text-sm text-foreground/80 leading-relaxed">{frase}</p>}

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  to={`/meu-dosha?id=${id}`}
                  className="w-full sm:w-auto text-center rounded-full px-5 py-3 text-sm font-semibold text-white"
                  style={{ background: C.primary }}
                >
                  Ver meu dosha completo →
                </Link>
                <Link
                  to="/revisao"
                  className="w-full sm:w-auto text-center rounded-full border-2 bg-white px-5 py-[10px] text-sm font-semibold"
                  style={{ borderColor: C.primary, color: C.primary }}
                >
                  Fazer a revisão do mês
                </Link>
              </div>
            </div>

            <div className="hidden lg:block">
              <BannerSlot slot="hero_mockup" className="w-full" />
            </div>
          </div>

          {/* Seu dia */}
          <div className={`lg:col-span-5 ${CARTAO_HERO} p-6 md:p-7`}>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif font-bold text-xl md:text-2xl" style={{ color: C.primary }}>Seu dia</h2>
              <span className="text-xs md:text-sm text-muted-foreground">{dataHoje}</span>
            </div>

            {!temAcessoRotina ? (
              <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border bg-muted/30 p-4">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#5B5675]">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <p className="flex-1 min-w-[180px] text-sm">
                  <strong>Você ainda não tem a Rotina do dia.</strong>
                  <span className="block text-muted-foreground">
                    A Rotina monta café da manhã, almoço, lanche, jantar e tônico da noite pelo seu dosha, todo dia.
                  </span>
                </p>
                <Link to="/assinar" className="rounded-full border border-[#D9CCF2] bg-[#EFE9FA] px-4 py-2 text-sm font-semibold text-[#5B3E91]">
                  Conhecer a Rotina
                </Link>
              </div>
            ) : (
              <>
                {itens.length > 0 && (
                  <ul className="mt-3 divide-y divide-border">
                    {itens.map((it) => (
                      <li key={it.slot}>
                        <Link
                          to={`/minha-rotina?item=${encodeURIComponent(it.slug || it.nugget_id)}`}
                          className="flex items-center gap-3 py-3"
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                            {it.imagem && <img src={it.imagem} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-cover" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{it.rotulo}</p>
                            <p className="font-serif text-sm font-semibold leading-snug text-foreground line-clamp-2">{it.titulo}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to="/minha-rotina" className="mt-3 inline-block text-sm font-semibold" style={{ color: C.primary }}>
                  Ver minha rotina de hoje →
                </Link>
              </>
            )}

            {modulosDoDia.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2.5">
                {modulosDoDia.map((mod) => (
                  <div key={mod.chave} dangerouslySetInnerHTML={{ __html: mod.cleanHtml }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoggedHero;
