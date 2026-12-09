import { getAtribuicao } from "@/lib/atribuicao";
import { trackPixel } from "@/lib/metaPixel";
import { useCallback, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "@/hooks/use-toast";
import { registrarEvento } from "@/lib/eventosCurso";
import { alimentacaoData } from "@/data/courses/alimentacao";
import type { MetodoCurso } from "@/components/cashblack/CashBlackCurso";
import Hero from "@/components/course/alimentacao/Hero";
import Problema from "@/components/course/alimentacao/Problema";
import OportunidadeSolucao from "@/components/course/alimentacao/OportunidadeSolucao";
import Doshas from "@/components/course/alimentacao/Doshas";
import BarraCompra from "@/components/course/alimentacao/BarraCompra";
import Modulos from "@/components/course/alimentacao/Modulos";
import IncluidoPreco from "@/components/course/alimentacao/IncluidoPreco";
import Depoimentos from "@/components/course/alimentacao/Depoimentos";
import Publico from "@/components/course/alimentacao/Publico";
import Professor from "@/components/course/alimentacao/Professor";
import Final from "@/components/course/alimentacao/Final";

const Alimentacao = () => {
  useEffect(() => { trackPixel("ViewContent", { content_name: "Alimentação", content_type: "curso" }); }, []);
  const data = alimentacaoData;

  const navigate = useNavigate();
  const { user, isAnonymous } = useUser();
  const handleCtaClick = useCallback(
    (origin: string, metodo?: MetodoCurso) => async () => {
      // eslint-disable-next-line no-console
      console.log("[course-cta]", { course: data.meta.slug, origin, ts: Date.now() });
      registrarEvento("clique_comprar", { curso: data.meta.slug, secao: origin });
      if (!user || isAnonymous) {
        navigate(`/entrar?redirect=/curso/alimentacao`);
        return;
      }
      try {
        const { data: resp, error } = await supabase.functions.invoke("create-cartao-curso", {
          body: { curso_slug: data.meta.slug, ...(metodo ? { metodo } : {}), atribuicao: getAtribuicao() },
        });
        if (error) throw error;
        if (resp?.ja_matriculado) {
          navigate("/escola");
          return;
        }
        if (resp?.checkout_url) {
          window.location.href = resp.checkout_url;
          return;
        }
        if (resp?.error) throw new Error(resp.error);
        throw new Error("Resposta inesperada do servidor");
      } catch (e) {
        const msg =
          (e as { message?: string; error?: string })?.message ??
          (e as { error?: string })?.error ??
          "Não conseguimos processar agora. Tente de novo em instantes.";
        toast({ title: "Ops", description: String(msg), variant: "destructive" });
      }
    },
    [data.meta.slug, user, isAnonymous, navigate],
  );

  // Fade leve ao rolar, só para blocos abaixo da primeira dobra e sem movimento reduzido.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) { (e.target as HTMLElement).dataset.rv = "on"; io.unobserve(e.target); }
      }),
      { threshold: 0.08 },
    );
    document.querySelectorAll<HTMLElement>("#curso-alimentacao [data-rv]").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.dataset.rv = "off"; io.observe(el); }
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="bg-[#FAF6F0]" id="curso-alimentacao">
      <Helmet>
        <title>{data.meta.title}</title>
        <meta name="description" content={data.meta.description} />
        <meta property="og:title" content={data.meta.title} />
        <meta property="og:description" content={data.meta.description} />
        <meta property="og:image" content={data.branding.logo} />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        <Hero data={data.hero} logo={data.branding.logo} onCta={handleCtaClick("topo")} />
        <Problema data={data.problem} />
        <OportunidadeSolucao oportunidade={data.opportunity} solucao={data.solution} />
        <Doshas />
        <Modulos data={data.modules} receitas={data.fotos.receitas} onCta={handleCtaClick("meio")} />
        <IncluidoPreco bonus={data.bonus} pricing={data.pricing} onCta={handleCtaClick("preco")} />
        <Depoimentos itens={data.testimonials} />
        <Publico data={data.audience} />
        <Professor data={data.professor} />
        <Final data={data.finalCta} logo={data.branding.logo} onCta={handleCtaClick("final")} />
      </main>
      <BarraCompra antigo={data.pricing.priceOld ?? ""} novo={data.pricing.priceNew} apoio={`${data.pricing.installments} · Garantia de 7 dias`} onCta={handleCtaClick("barra")} />
    </div>
  );
};

export default Alimentacao;
