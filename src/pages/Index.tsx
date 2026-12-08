import { useEffect, useMemo, useRef, useState, Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Play,
  ExternalLink,
  Search,
  Sparkles,
  X,
  BarChart3,
  Target,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { BLOG_TAGS } from "@/data/blogTags";
import { cn } from "@/lib/utils";
import { slugify } from "@/lib/slugify";
import Hero from "@/components/home/Hero";
import LoggedHero from "@/components/home/LoggedHero";
import HojeNoPortal from "@/components/home/HojeNoPortal";
import BannerSlot from "@/components/banners/BannerSlot";

// Seções abaixo da dobra — chunks separados, com altura reservada no fallback.
const SommelierIndex = lazy(() => import("@/components/index/SommelierIndex"));
const VersoERegistros = lazy(() => import("@/components/index/VersoERegistros"));
const PortasDosha = lazy(() => import("@/components/index/PortasDosha"));
const FundamentosAyurveda = lazy(() => import("@/components/index/FundamentosAyurveda"));
const PrateleiraSamkhya = lazy(() => import("@/components/samkhya/PrateleiraSamkhya"));



/* ---------- Design tokens (scoped to this page) ---------- */
const C = {
  primary: "#352F54",
  vata: "#6B8AFF",
  pitta: "#FF7676",
  kapha: "#9ED88B",
  accent: "#FACC15",
  bgSoft: "#F8F9FA",
  surface: "#FFF8EE",
};
const LEAF = "24px 4px 24px 4px";
const LEAF_ALT = "4px 24px 4px 24px";

const STORAGE = "https://api.portalayurveda.com/storage/v1/object/public/portal_capas";
const AKASHA_LOGO =
  "https://api.portalayurveda.com/storage/v1/object/public/portal_images/logo-akasha.png";

/* ============================================================
   Feed Social — marquee dinâmico de métricas R##
============================================================ */
type MetricaRow = {
  metrica_id: string;
  percentual: number | null;
};

// Mapa fixo: id → (emoji, frase com placeholder {pct})
const MARQUEE_TEMPLATE: { id: string; emoji: string; tone: string; tpl: (pct: string) => string }[] = [
  { id: "R03", emoji: "🌬️", tone: C.vata, tpl: (p) => `${p} com Agni Irregular desenvolvem Vata Adoecido` },
  { id: "R04", emoji: "🔥", tone: C.pitta, tpl: (p) => `${p} com Agni Forte no limite chegam ao Pitta Adoecido` },
  { id: "R02", emoji: "🔥", tone: C.pitta, tpl: (p) => `${p} dos Pittas Fixados têm digestão irregular — não fogo` },
  { id: "R09", emoji: "⚡", tone: C.accent, tpl: (p) => `${p} da base com score crítico tem Agni Irregular junto` },
  { id: "R07", emoji: "🌬️", tone: C.vata, tpl: (p) => `${p} dos Pittas Fixados já têm Vata comprometido` },
  { id: "R11", emoji: "🔥", tone: C.pitta, tpl: (p) => `${p} dos Pittas Fixados têm 5+ sintomas Vata: padrão burnout` },
  { id: "R12", emoji: "🪵", tone: C.kapha, tpl: (p) => `${p} dos Kaphas pesados têm mente dispersa simultaneamente` },
  { id: "R21", emoji: "🌬️", tone: C.vata, tpl: (p) => `${p} do Vata em acúmulo come menos de 2 alimentos quentes` },
  { id: "R37", emoji: "⚡", tone: C.accent, tpl: (p) => `${p} têm Vata adoecido com Pitta só em acúmulo: Vata adoece primeiro` },
  { id: "R22", emoji: "🌬️", tone: C.vata, tpl: (p) => `${p} das pessoas acima de 50 anos já têm digestão irregular` },
  { id: "R46", emoji: "🔥", tone: C.pitta, tpl: (p) => `${p} têm Pitta oculto — score normal, mas sintomas gritando` },
  { id: "R24", emoji: "🪵", tone: C.kapha, tpl: (p) => `${p} com Agni Fraco acumulam Kapha: fogo baixo, corpo estagna` },
];

const MARQUEE_IDS = MARQUEE_TEMPLATE.map((m) => m.id);

const FeedSocial = () => {
  const { user } = useUser();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { data } = useQuery({
    queryKey: ["marquee_metricas_v1"],
    queryFn: async () => {
      // 1) data mais recente
      const { data: latest } = await supabase
        .from("metricas_snapshot")
        .select("data_calculo")
        .order("data_calculo", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!latest?.data_calculo) return [] as MetricaRow[];
      // 2) métricas
      const { data: rows } = await supabase
        .from("metricas_snapshot")
        .select("metrica_id, percentual")
        .eq("data_calculo", latest.data_calculo)
        .in("metrica_id", MARQUEE_IDS);
      return (rows ?? []) as MetricaRow[];
    },
    staleTime: 30 * 60 * 1000,
  });

  const map = useMemo(() => new Map((data ?? []).map((r) => [r.metrica_id, r])), [data]);
  const items = useMemo(
    () =>
      MARQUEE_TEMPLATE.map((m) => {
        const pct = map.get(m.id)?.percentual;
        if (pct == null) return null;
        const formatted = `${pct.toFixed(1).replace(".", ",")}%`;
        return { ...m, text: m.tpl(formatted) };
      }).filter(Boolean) as { id: string; emoji: string; tone: string; text: string }[],
    [map]
  );

  useEffect(() => {
    const el = trackRef.current;
    if (!el || items.length === 0) return;
    let raf = 0;
    let x = 0;
    let pausado = false;
    const aoEntrar = () => { pausado = true; };
    const aoSair = () => { pausado = false; };
    el.addEventListener("mouseenter", aoEntrar);
    el.addEventListener("mouseleave", aoSair);
    const passo = () => {
      if (!pausado) {
        x -= 0.4;
        const metade = el.scrollWidth / 2;
        if (metade > 0 && Math.abs(x) >= metade) x = 0;
        el.style.transform = `translateX(${x}px)`;
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", aoEntrar);
      el.removeEventListener("mouseleave", aoSair);
    };
  }, [items.length]);

  if (items.length === 0) return null;
  const ctaText = user ? "Ver meu mapa completo →" : "Descubra o seu: fazer o teste de dosha →";
  const ctaHref = user ? "/meu-dosha" : "/teste-de-dosha";
  const ctaItem = { id: "__cta__", emoji: "✦", tone: C.primary, text: ctaText, href: ctaHref } as const;
  const withCta = [...items, ctaItem];
  const loop = [...withCta, ...withCta];

  return (
    <Link
      to="/metricas"
      className="sticky top-[calc(4rem+var(--cb-faixa,0px))] z-40 block overflow-hidden py-3 min-h-[44px] group cursor-pointer transition-colors hover:bg-[color:var(--marquee-hover)] bg-background"
      style={{
        backgroundImage: `linear-gradient(${C.primary}14, ${C.primary}14)`,
        borderTop: `1px solid ${C.primary}1A`,
        borderBottom: `1px solid ${C.primary}1A`,
        ['--marquee-hover' as any]: `${C.primary}1F`,
      }}
    >
      <div
        ref={trackRef}
        className="flex gap-8 whitespace-nowrap"
        style={{ width: "max-content", willChange: "transform" }}
      >
        {loop.map((it: any, i) => {
          if (it.id === "__cta__") {
            return (
              <span
                key={i}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.location.href = it.href;
                }}
                className="text-sm font-sans inline-flex items-center gap-2 font-semibold underline underline-offset-4"
                style={{ color: it.tone }}
              >
                <span aria-hidden="true" className="text-base">{it.emoji}</span>
                {it.text}
                <span className="mx-2 opacity-40">·</span>
              </span>
            );
          }
          return (
            <span
              key={i}
              className="text-sm font-sans inline-flex items-center gap-2"
              style={{ color: `${C.primary}CC` }}
            >
              <span aria-hidden="true" className="text-base">
                {it.emoji}
              </span>
              <span style={{ color: it.tone, fontWeight: 700 }}>
                {it.text.split(" ")[0]}
              </span>
              <span className="group-hover:underline underline-offset-2">{it.text.split(" ").slice(1).join(" ")}</span>
              <span className="mx-2 opacity-40">·</span>
            </span>
          );
        })}
      </div>
    </Link>
  );
};

/* ============================================================
   Biblioteca Section — 3 colunas: Live, Receita, Artigo do dia
============================================================ */
type LiveRow = {
  novo_titulo: string | null;
  mini_resumo: string | null;
  url: string | null;
  tags: string | null;
  video_id: string;
};

type RecipeRow = {
  novo_titulo: string | null;
  mini_resumo: string | null;
  nova_descricao: string | null;
  url: string | null;
  tags: string | null;
  video_id: string;
};

type ArticleRow = {
  id: string;
  title: string;
  meta_description: string | null;
  image_url: string | null;
  link_do_artigo: string | null;
  tags: string | null;
};

const firstTag = (tags: string | null | undefined, sep: string | RegExp = /[\n,]/) => {
  if (!tags) return null;
  return tags.split(sep)[0]?.trim() || null;
};

const ColumnCard = ({
  badge,
  image,
  title,
  summary,
  href,
  external,
  cta,
  accentColor,
  videoId,
}: {
  badge: string;
  image: string | null;
  title: string;
  summary: string | null;
  href: string;
  external: boolean;
  cta: string;
  accentColor: string;
  videoId?: string;
}) => {
  const Wrap: any = external ? "a" : Link;
  const wrapProps = external
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { to: href, state: videoId ? { videoId } : undefined };

  return (
    <Wrap
      {...wrapProps}
      className="group block overflow-hidden bg-card border border-border transition-all hover:-translate-y-1 hover:shadow-xl"
      style={{ borderRadius: LEAF }}
    >
      <div
        className="relative w-full aspect-video overflow-hidden flex items-center justify-center bg-muted"
        style={!image ? { background: `linear-gradient(135deg, ${C.primary}, #1f1a3a)` } : undefined}
      >
        {image ? (
          <img
            src={image}
            alt={`Capa do conteúdo: ${title}`}
            width={400}
            height={225}
            loading="lazy"
              decoding="async"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        ) : (
          <Play className="h-12 w-12 text-white/90" fill="white" />
        )}
        <span
          className="absolute bottom-3 right-3 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded"
          style={{ background: accentColor, color: "white" }}
        >
          {badge}
        </span>
      </div>
      <div className="p-4">
        <h3
          className="font-serif font-bold text-[15px] leading-snug mb-1.5 line-clamp-2"
          style={{ color: C.primary, fontStyle: "normal" }}
        >
          {title}
        </h3>
        {summary && (
          <p className="font-sans text-[13px] leading-snug text-muted-foreground line-clamp-4">
            {summary}
          </p>
        )}
      </div>
    </Wrap>
  );
};

const BibliotecaSection = () => {
  const liveQ = useQuery({
    queryKey: ["index_live_do_dia"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("portal_lives")
        .select("novo_titulo,mini_resumo,url,tags,video_id")
        .not("novo_titulo", "is", null)
        .not("url", "is", null)
        .order("criado_em", { ascending: false })
        .limit(1);
      if (error) throw error;
      return ((data ?? []) as LiveRow[])[0] ?? null;
    },
  });

  const receitaQ = useQuery({
    queryKey: ["index_receita_do_dia"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("receita_do_dia");
      if (error) throw error;
      return ((data ?? []) as RecipeRow[])[0] ?? null;
    },
    staleTime: 60 * 60 * 1000,
  });

  const artigoQ = useQuery({
    queryKey: ["index_artigo_ultimo"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("portal_conteudo")
        .select("id,title,meta_description,image_url,link_do_artigo,tags")
        .not("link_do_artigo", "is", null)
        .not("image_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      return ((data ?? []) as ArticleRow[])[0] ?? null;
    },
  });

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <div className="flex flex-col items-center text-center gap-2 mb-10">
        <h2
          className="font-serif font-bold text-3xl md:text-4xl"
          style={{ color: C.primary }}
        >
          Feed do dia
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Live do dia */}
        {liveQ.isLoading ? (
          <CardSkeleton />
        ) : liveQ.data ? (
          <ColumnCard
            badge="Live do dia"
            image={`https://img.youtube.com/vi/${liveQ.data.video_id}/mqdefault.jpg`}
            title={liveQ.data.novo_titulo ?? ""}
            summary={liveQ.data.mini_resumo}
            href={`/video/${slugify(liveQ.data.novo_titulo || "live")}`}
            videoId={liveQ.data.video_id}
            external={false}
            cta="Assistir agora"
            accentColor={C.pitta}
          />
        ) : null}

        {/* Receita do dia */}
        {receitaQ.isLoading ? (
          <CardSkeleton />
        ) : receitaQ.data ? (
          <ColumnCard
            badge="Receita do dia"
            image={`https://img.youtube.com/vi/${receitaQ.data.video_id}/mqdefault.jpg`}
            title={receitaQ.data.novo_titulo ?? ""}
            summary={receitaQ.data.nova_descricao || receitaQ.data.mini_resumo}
            href={`/video/${slugify(receitaQ.data.novo_titulo || "receita")}`}
            videoId={receitaQ.data.video_id}
            external={false}
            cta="Ver receita"
            accentColor={C.kapha}
          />
        ) : null}

        {/* Artigo do dia */}
        {artigoQ.isLoading ? (
          <CardSkeleton />
        ) : artigoQ.data ? (
          <ColumnCard
            badge="Artigo do dia"
            image={artigoQ.data.image_url}
            title={artigoQ.data.title}
            summary={artigoQ.data.meta_description}
            href={`/blog/${artigoQ.data.link_do_artigo || artigoQ.data.id}`}
            external={false}
            cta="Ler artigo"
            accentColor={C.primary}
          />
        ) : null}
      </div>
    </section>
  );
};

const CardSkeleton = () => (
  <div className="bg-card border border-border overflow-hidden" style={{ borderRadius: LEAF }}>
    <div className="w-full aspect-video bg-muted animate-pulse" />
    <div className="p-5 space-y-2">
      <div className="h-3 w-20 bg-muted animate-pulse rounded" />
      <div className="h-4 bg-muted animate-pulse rounded" />
      <div className="h-3 bg-muted animate-pulse rounded w-4/5" />
    </div>
  </div>
);

/* ============================================================
   Sommelier de Artigos (busca por título / busca avançada)
============================================================ */
type ArticleSearchRow = {
  id: string;
  title: string;
  meta_description: string | null;
  summary: string | null;
  image_url: string | null;
  link_do_artigo: string | null;
  tags: string | null;
};

const SommelierArtigos = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isAdvanced, setIsAdvanced] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ["index_sommelier_artigos", debouncedSearch, isAdvanced],
    queryFn: async () => {
      let query = supabase
        .from("portal_conteudo")
        .select("id,title,meta_description,summary,image_url,link_do_artigo,tags,created_at")
        .not("link_do_artigo", "is", null)
        .order("created_at", { ascending: false })
        .limit(24);

      if (debouncedSearch) {
        if (isAdvanced) {
          query = query.or(
            `title.ilike.%${debouncedSearch}%,summary.ilike.%${debouncedSearch}%,tags.ilike.%${debouncedSearch}%,meta_description.ilike.%${debouncedSearch}%`
          );
        } else {
          query = query.ilike("title", `%${debouncedSearch}%`);
        }
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as ArticleSearchRow[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const filtered = useMemo(() => {
    if (selectedTags.length === 0) return articles;
    return articles.filter((a) => {
      if (!a.tags) return false;
      return selectedTags.every((tag) => a.tags!.includes(tag));
    });
  }, [articles, selectedTags]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <section style={{ background: C.bgSoft }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="text-center mb-8">
          <h2
            className="font-serif font-bold text-3xl md:text-4xl mb-3"
            style={{ color: C.primary }}
          >
            Sommelier de Artigos
          </h2>
          <p className="text-muted-foreground text-base max-w-2xl mx-auto">
            Encontre artigos sobre Ayurveda: busque por sintomas, doshas, alimentos e muito mais.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-xl mx-auto space-y-3 mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={isAdvanced ? "Busca em conteúdo e tags..." : "Buscar por título..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 bg-card"
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <Switch id="sommelier-advanced" checked={isAdvanced} onCheckedChange={setIsAdvanced} />
            <Label htmlFor="sommelier-advanced" className="text-xs text-muted-foreground cursor-pointer flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Busca Avançada
            </Label>
          </div>

          {isAdvanced && (
            <div className="flex flex-wrap justify-center gap-1">
              {BLOG_TAGS.slice(0, 18).map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "px-2 py-0.5 rounded-full text-[10px] font-medium transition-all border",
                    selectedTags.includes(tag)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/40"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {selectedTags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1 items-center">
              {selectedTags.map((tag) => (
                <Badge key={tag} variant="default" className="cursor-pointer text-[10px]" onClick={() => toggleTag(tag)}>
                  {tag} <X className="h-2.5 w-2.5 ml-1" />
                </Badge>
              ))}
              <button onClick={() => setSelectedTags([])} className="text-[10px] text-muted-foreground hover:text-primary ml-1">
                Limpar
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">Nenhum artigo encontrado.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.slice(0, 6).map((art) => (
              <ColumnCard
                key={art.id}
                badge={firstTag(art.tags, ",") || "Artigo"}
                image={art.image_url}
                title={art.title}
                summary={art.meta_description || art.summary}
                href={`/blog/${art.link_do_artigo || art.id}`}
                external={false}
                cta="Ler artigo"
                accentColor={C.primary}
              />
            ))}
          </div>
        )}

        {filtered.length > 6 && (
          <div className="text-center mt-8">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 font-sans font-semibold text-sm px-6 py-3 transition-all hover:-translate-y-0.5"
              style={{
                background: "transparent",
                border: `2px solid ${C.primary}`,
                color: C.primary,
                borderRadius: LEAF,
              }}
            >
              Ver todos os artigos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

/* Banner Samkhya — usa componente compartilhado em src/components/home/SamkhyaBanner.tsx */

/* ============================================================
   Page
============================================================ */
const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Portal Ayurveda",
  url: "https://portalayurveda.com",
  logo: "https://portalayurveda.com/logo.png",
  description:
    "Portal Ayurveda Brasil: Descubra seu Dosha, entenda seu metabolismo e restaure sua saúde com nutrição e rotinas práticas de Medicina Ayurveda",
  sameAs: [
    "https://www.youtube.com/@portalayurveda",
    "https://www.instagram.com/edson_ayurveda",
  ],
};

type CursoParaMim = { id: string; slug: string; titulo: string; capa: string | null; link: string; tem: boolean };

const SeusCursos = () => {
  const { data: cursos = [] } = useQuery({
    queryKey: ["cursos-para-mim"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("cursos_para_mim");
      if (error) return [];
      return ((data ?? []) as CursoParaMim[]).filter((c) => c.tem === true);
    },
  });
  if (!cursos.length) return null;
  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-6">
      <div className="mb-3 flex items-baseline justify-center">
        <h2 className="font-serif font-bold text-[19px] md:text-[22px] text-center" style={{ color: "#352F54" }}>
          Seus cursos
        </h2>
      </div>
      <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto sm:overflow-visible snap-x snap-mandatory pb-2 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 items-stretch">
        {cursos.map((c) => {
          const conteudo = (
            <>
              <div className="h-16 w-[104px] shrink-0 overflow-hidden rounded-xl bg-muted">
                {c.capa && <img src={c.capa} alt="" width={104} height={64} loading="lazy" decoding="async" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="font-serif font-semibold text-sm leading-snug line-clamp-2" style={{ color: "#352F54" }}>{c.titulo}</p>
                <p className="mt-1 text-xs font-bold" style={{ color: "#352F54" }}>Continuar →</p>
              </div>
            </>
          );
          const cls = "snap-start flex-none w-[82%] sm:w-auto flex items-center gap-3 rounded-2xl border border-border bg-white p-3";
          return c.link?.startsWith("/") ? (
            <Link key={c.id} to={c.link} className={cls}>{conteudo}</Link>
          ) : (
            <a key={c.id} href={c.link} className={cls}>{conteudo}</a>
          );
        })}
      </div>
    </section>
  );
};

const Index = () => {
  const { doshaResult, user, isAnonymous, loading, doshaLoading, refreshProfile } = useUser();
  // Conta logada: espera a busca do dosha terminar (máx. 3 s) antes de escolher hero/redirecionamento.
  const [doshaEsgotou, setDoshaEsgotou] = useState(false);
  const esperandoDosha = !!(user && !isAnonymous && doshaLoading && !doshaResult?.idPublico);
  useEffect(() => {
    if (!esperandoDosha) return;
    const t = window.setTimeout(() => setDoshaEsgotou(true), 3000);
    return () => window.clearTimeout(t);
  }, [esperandoDosha]);
  const isLoggedWithDosha = !!(user && !isAnonymous && doshaResult?.idPublico);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("premium") === "ok") {
      toast({ title: "Assinatura confirmada! ✨" });
      refreshProfile();
      params.delete("premium");
      const qs = params.toString();
      window.history.replaceState({}, "", window.location.pathname + (qs ? `?${qs}` : ""));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // While auth is still resolving AND we have a session token in storage,
  // hold off rendering the public Hero so it doesn't flash before LoggedHero.
  const hasStoredSession =
    typeof window !== "undefined" &&
    (!!localStorage.getItem("activeDoshaId") ||
      document.cookie.includes("sb-") ||
      Object.keys(localStorage).some((k) => k.startsWith("sb-")));
  const shouldWait = (loading && hasStoredSession && !isLoggedWithDosha) || (esperandoDosha && !doshaEsgotou);

  return (
    <>
      <Helmet>
        <title>Portal Ayurveda — Aprenda Ayurveda no Brasil</title>
        <meta
          name="description"
          content="Portal Ayurveda Brasil: Descubra seu Dosha, entenda seu metabolismo e restaure sua saúde com nutrição e rotinas práticas de Medicina Ayurveda"
        />
        <meta property="og:title" content="Portal Ayurveda — Aprenda Ayurveda no Brasil" />
        <meta
          property="og:description"
          content="Descubra seu Dosha, entenda seu metabolismo e restaure sua saúde com nutrição e rotinas práticas de Medicina Ayurveda."
        />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(orgSchema)}</script>
      </Helmet>

      <main>
        {shouldWait ? (
          <section
            aria-hidden
            style={{ background: "linear-gradient(100deg, hsl(228 70% 96%) 0%, hsl(0 70% 97%) 50%, hsl(48 80% 95%) 100%)" }}
          >
            <div className="w-full max-w-6xl mx-auto px-4 py-8 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
              <div className="lg:col-span-7 h-[460px] bg-white rounded-3xl border border-border shadow-lg animate-pulse" />
              <div className="lg:col-span-5 h-[460px] bg-white rounded-3xl border border-border shadow-lg animate-pulse" />
            </div>
          </section>
        ) : isLoggedWithDosha ? (
          <LoggedHero />
        ) : (
          <Hero />
        )}
        {!shouldWait && isLoggedWithDosha && <SeusCursos />}
        <HojeNoPortal />
        <Suspense fallback={<div className="min-h-[260px]" aria-hidden />}>
          <PortasDosha />
        </Suspense>
        <FeedSocial />
        <BannerSlot slot="index_destaque" className="mx-auto max-w-6xl px-4 sm:px-6" />
        <Suspense fallback={<div className="min-h-[520px]" aria-hidden />}>
          <FundamentosAyurveda />
        </Suspense>
        <Suspense fallback={<div className="min-h-[420px]" aria-hidden />}>
          <PrateleiraSamkhya doshaPrincipal={doshaResult?.doshaprincipal ?? null} />
        </Suspense>
        <Suspense fallback={<div className="min-h-[260px]" aria-hidden />}>
          <SommelierIndex />
        </Suspense>
        <Suspense fallback={<div className="min-h-[360px]" aria-hidden />}>
          <VersoERegistros />
        </Suspense>
      </main>
    </>
  );
};

export default Index;
