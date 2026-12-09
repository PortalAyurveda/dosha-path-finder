import { lazy, Suspense } from "react";
import { ClinicalThermometer, DOSHA_LEVELS, getLevel } from "@/components/charts/ClinicalThermometer";
const DoshaPieChart = lazy(() => import("@/components/charts/DoshaPieChart"));
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Leaf, Lock } from "lucide-react";
import DOMPurify from "dompurify";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import BannerSlot from "@/components/banners/BannerSlot";
import { Button } from "@/components/ui/button";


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
export const CARTAO_HERO = "bg-card rounded-2xl border border-border shadow-md";

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

type ItemDia = { slot: string; rotulo: string; nugget_id: string; slug: string | null; titulo: string; imagem: string | null };

type Objetivo = { verbo: "Acalmar" | "Nutrir"; dosha: "Vata" | "Pitta" | "Kapha" };

export function calcObjetivos(v: number, p: number, k: number): Objetivo[] {
  const scores = [
    { dosha: "Vata" as const, score: v },
    { dosha: "Pitta" as const, score: p },
    { dosha: "Kapha" as const, score: k },
  ];
  const arr = [...scores].sort((a, b) => b.score - a.score);
  const [top, mid, low] = arr;
  const out: Objetivo[] = [{ verbo: "Acalmar", dosha: top.dosha }];
  if (top.score > 0 && mid.score >= 0.8 * top.score) {
    out.push({ verbo: "Acalmar", dosha: mid.dosha });
  }
  const poucos = scores.filter(({ dosha, score }) => getLevel(score, DOSHA_LEVELS[dosha]) === "Pouco");
  const nutrir = poucos.length > 0 ? poucos : [low];
  for (const { dosha } of nutrir) {
    if (!out.some((objetivo) => objetivo.dosha === dosha)) {
      out.push({ verbo: "Nutrir", dosha });
    }
  }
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
  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
      Seu objetivo
    </p>
    <div className="flex flex-wrap gap-1.5">
      {objetivos.map((o, i) => (
        <ObjetivoChip key={`${o.verbo}-${o.dosha}-${i}`} {...o} />
      ))}
    </div>
  </div>
);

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
    { name: "Vata", score: vata },
    { name: "Pitta", score: pitta },
    { name: "Kapha", score: kapha },
  ];

  return (
    <section className="relative overflow-hidden bg-[image:var(--logged-hero-background)]">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-stretch">
          {/* Cartão do dosha */}
          <div className="lg:col-span-3 min-w-0 flex flex-col gap-4">
            <div className={`${CARTAO_HERO} p-5 md:p-6 lg:min-h-[420px]`}>
              <h1 className="font-serif font-bold text-xl md:text-2xl lg:text-[26px] leading-tight text-primary">
                Olá{firstName ? `, ${firstName}` : ""}.
              </h1>
              <p className="mt-1 text-xs md:text-sm text-foreground/80">
                Seu dosha agravado é{" "}
                <strong style={{ color: `hsl(${DOSHA_HSL[primaryDosha] ?? DOSHA_HSL.Vata})` }}>{primaryDosha}</strong>.
              </p>

              <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                <div className="min-w-0 flex flex-col">
                  <h2 className="font-serif font-bold text-foreground text-sm text-center">Pontuação</h2>
                  <div className="flex-1 flex items-center justify-center">
                    <div className="h-[190px] w-full">
                      <Suspense fallback={<div className="h-full w-full rounded-lg bg-muted/20 animate-pulse" />}>
                        <DoshaPieChart vata={vata} pitta={pitta} kapha={kapha} variant="full" />
                      </Suspense>
                    </div>
                  </div>
                </div>
                <div className="min-w-0 flex flex-col">
                  <h2 className="font-serif font-bold text-foreground text-sm text-center">Quadro Clínico</h2>
                  <div className="h-[190px] flex items-center">
                    <div className="w-full"><ClinicalThermometer doshaScores={pontos} variant="compact" /></div>
                  </div>
                </div>
              </div>

              {objetivos.length > 0 && (
                <div>
                  <ObjetivosRow objetivos={objetivos} />
                </div>
              )}

              {doshaResult?.agniPrincipal && (
                <p className="mt-1 text-xs text-muted-foreground">Fogo digestivo (Agni): {doshaResult.agniPrincipal}</p>
              )}

              {frase && <p className="mt-1 text-xs text-foreground/80 leading-snug">{frase}</p>}

              <div className="mt-1 flex flex-col sm:flex-row gap-2">
                <Button asChild size="sm" className="w-full sm:w-auto rounded-full px-4 text-xs font-semibold">
                  <Link to={`/meu-dosha?id=${id}`}>Ver meu dosha completo →</Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="w-full sm:w-auto rounded-full border-primary text-primary px-4 text-xs font-semibold">
                  <Link to="/revisao">Fazer a revisão do mês</Link>
                </Button>
              </div>
            </div>

            <BannerSlot slot="hero_atualidades" className="w-full" />
          </div>

          {/* Seu dia */}
          <div className="lg:col-span-2 min-w-0 flex flex-col h-full bg-card border border-border shadow-md p-4 md:p-5 rounded-tl-3xl rounded-br-3xl rounded-tr-sm rounded-bl-sm">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-serif font-bold text-xl md:text-2xl text-primary shrink-0">Seu dia</h2>
              <span className="text-xs text-muted-foreground text-right">{dataHoje}</span>
            </div>

            {!temAcessoRotina ? (
              <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-dashed border-border bg-muted/30 p-4">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-card text-muted-foreground">
                  <Lock className="h-3.5 w-3.5" />
                </span>
                <p className="flex-1 min-w-[180px] text-sm">
                  <strong>Você ainda não tem a Rotina do dia.</strong>
                  <span className="block text-muted-foreground">
                    A Rotina monta café da manhã, almoço, lanche, jantar e tônico da noite pelo seu dosha, todo dia.
                  </span>
                </p>
                <Link to="/assinar" className="rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary">
                  Conhecer a Rotina
                </Link>
              </div>
            ) : (
              <>
                {itens.length > 0 && (
                  <ul className="mt-2 divide-y divide-border">
                    {itens.map((it) => (
                      <li key={it.slot}>
                        <Link
                          to={`/minha-rotina?item=${encodeURIComponent(it.slug || it.nugget_id)}`}
                          className="flex items-center gap-3 py-2"
                        >
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                            {it.imagem && <img src={it.imagem} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-full w-full object-cover" />}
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
                <Link to="/minha-rotina" className="mt-1 inline-block text-xs font-semibold text-primary">
                  Ver minha rotina de hoje →
                </Link>
              </>
            )}

            {modulosDoDia.length > 0 && (
              <div className="mt-3 pt-3 border-t border-border flex flex-1 flex-col justify-evenly gap-2.5 lg:[zoom:0.85]">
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
