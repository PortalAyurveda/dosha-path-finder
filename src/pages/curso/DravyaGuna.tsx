import { useEffect } from "react";
import { getAtribuicao } from "@/lib/atribuicao";
import { trackPixel } from "@/lib/metaPixel";
import { NOME_CURSO } from "@/data/courses/nomes";
import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "@/hooks/use-toast";
import { dravyaGunaData } from "@/data/courses/dravyaGuna";
import CourseHero from "@/components/course/CourseHero";
import BannerSlot from "@/components/banners/BannerSlot";
import ProblemSection from "@/components/course/ProblemSection";
import OpportunitySection from "@/components/course/OpportunitySection";
import SolutionSection from "@/components/course/SolutionSection";
import ModulesSection from "@/components/course/ModulesSection";
import CashBlackCurso, { useCursoCashBlack, type MetodoCurso } from "@/components/cashblack/CashBlackCurso";
import PricingSection from "@/components/course/PricingSection";
import TestimonialsSection from "@/components/course/TestimonialsSection";
import AudienceSection from "@/components/course/AudienceSection";
import ProfessorSection from "@/components/course/ProfessorSection";
import FinalCTASection from "@/components/course/FinalCTASection";

const DravyaGuna = () => {
  useEffect(() => { trackPixel("ViewContent", { content_name: "Dravya Guna", content_type: "curso" }); }, []);
  const data = dravyaGunaData;
  const navigate = useNavigate();
  const cb = useCursoCashBlack(data.meta.slug);
  const { user, isAnonymous } = useUser();

  const handleCtaClick = useCallback(
    (origin: string, metodo?: MetodoCurso) => async () => {
      // eslint-disable-next-line no-console
      console.log("[course-cta]", { course: data.meta.slug, origin, ts: Date.now() });
      if (!user || isAnonymous) {
        navigate(`/entrar?redirect=/curso/dravya-guna`);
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

  return (
    <div className="bg-white">
      <Helmet>
        <title>{data.meta.title}</title>
        <meta name="description" content={data.meta.description} />
        <meta property="og:title" content={data.meta.title} />
        <meta property="og:description" content={data.meta.description} />
        <meta property="og:image" content={data.branding.logo} />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        <CourseHero
          titulo={NOME_CURSO.dravyaGuna}
          data={data.hero}
          branding={data.branding}
          onCtaClick={handleCtaClick("hero")}
          heroImage="https://api.portalayurveda.com/storage/v1/object/public/portal_images/cursos/1f0c4460-c6b6-44e9-b64c-82791d684118/1783004147715-caparemedios-site.webp"
        />
        <BannerSlot slot="curso_topo" className="max-w-3xl mx-auto px-4 my-8 [&:empty]:hidden" />
        <ProblemSection data={data.problem} />
        {data.opportunity && <OpportunitySection data={data.opportunity} branding={data.branding} />}
        <SolutionSection data={data.solution} branding={data.branding} />
        <ModulesSection data={data.modules} branding={data.branding} />
        <div id="pricing">
          <PricingSection
            slug={data.meta.slug}
            data={data.pricing}
            branding={data.branding}
            bonus={data.bonus}
            onCtaClick={handleCtaClick("pricing")}
            cashBlack={cb ? <CashBlackCurso preco={cb.preco} pix={cb.pix} onEscolher={(m) => handleCtaClick("cash-black", m)()} /> : undefined}
          />
        </div>
        <TestimonialsSection testimonials={data.testimonials} branding={data.branding} />
        <AudienceSection data={data.audience} branding={data.branding} />
        <ProfessorSection data={data.professor} branding={data.branding} />
        <FinalCTASection
          data={data.finalCta}
          branding={data.branding}
          onCtaClick={handleCtaClick("final")}
        />
      </main>
    </div>
  );
};

export default DravyaGuna;
