import { getAtribuicao } from "@/lib/atribuicao";
import { useEffect, useRef, useState } from "react";
import { useCashBlack } from "@/lib/cashBlack";
import { samkhyaTokens } from "@/components/samkhya/tokens";
import { Helmet } from "react-helmet-async";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { trackPixel } from "@/lib/metaPixel";
import { ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "@/hooks/use-toast";
import FaixaCredito from "@/components/cashblack/FaixaCredito";
import PixAssinaturaDialog from "@/components/assinar/PixAssinaturaDialog";
import FaixaAviso from "@/components/FaixaAviso";
import DemoAoVivo from "@/components/assinar/v2/DemoAoVivo";
import {
  Botao, BarraFixa, Jornada, Professor, Recebe, Relatos, RodapeFinal, Rotulo, Secao, SeloOk, SemanaPorDentro, Sub, Titulo, Videos,
} from "@/components/assinar/v2/Blocos";
import { PERFIL_GERAL, useAssinarPerfil, revisaoDaPagina, fraseDoQuadro, type Pontos } from "@/lib/assinarPerfil";
import { Html } from "@/components/atividades/base";
import ReceitasCatalogo from "@/components/assinar/v2/ReceitasCatalogo";
import { linhasDoPlano, type PlanoCard } from "@/components/assinar/v2/planos";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PRIMARY = "#352F54";
const SALMAO = "#E8806A";
const SALMAO_HOVER = "#D26B55";
const SURFACE = "#FFF8EE";
const PAPER = "#FDFBF5";

const VERDE = "#4B7A5A";

const DOURADO = "#B8892E";
const DOURADO_BG = "#FBF3DE";
const DOURADO_DARK = "#8C641C";

const PROFESSOR_PHOTO =
  "https://api.portalayurveda.com/storage/v1/object/public/portal_images/b8f47f-5f003e6165b44645b7163ec3dd646d32mv2-1.jpg";

type Plano = "rotina" | "mensal" | "anual";
const RANK: Record<Plano, number> = { rotina: 1, mensal: 2, anual: 3 };

const CARTOES_PLANO: {
  plano: PlanoCard; nome: string; sub: string; preco: string; periodo: string; apoio: string;
  cor: string; borda: string; botao: string; antigo?: string;
}[] = [
  { plano: "basico", nome: "Básico", sub: "Descobrindo meu Dosha", preco: "R$ 0", periodo: "/sempre grátis", apoio: "Para começar a se conhecer.", cor: "#6B657D", borda: "#E8DFD0", botao: "" },
  { plano: "rotina", nome: "Minha Rotina", sub: "Sua semana pronta", preco: "R$ 30", periodo: "/mês", apoio: "Menos de R$ 1 por dia.", cor: VERDE, borda: "#BFD9C6", botao: "Começar minha rotina" },
  { plano: "mensal", nome: "Premium", sub: "Tudo do Portal", preco: "R$ 79,90", periodo: "/mês", apoio: "Tudo da Rotina, mais a companhia da Akasha.", cor: SALMAO_HOVER, borda: "#F3C5BA", botao: "Assinar Premium" },
  { plano: "anual", nome: "Premium Anual", sub: "Um ano inteiro", preco: "R$ 49,75", periodo: "/mês", antigo: "R$ 79,90/mês", apoio: "R$ 597 cobrados uma vez por ano. Você economiza R$ 361,80.", cor: DOURADO_DARK, borda: DOURADO, botao: "Assinar Anual" },
];

const FAQ = [
  { q: "Preciso já entender de Ayurveda?", a: "Você só precisa fazer o teste de dosha gratuito — leva 5 minutos. O Portal traduz todo o resto em passos simples: o que comer, quando, por quê. O Ayurveda parece complicado porque você vê o resultado pronto; aqui você aprende passo a passo, no seu ritmo." },
  
  { q: "Como recebo o curso incluso no plano anual?", a: "A matrícula é automática: assinou o anual, o curso Rotinas Diárias aparece liberado na sua conta, para assistir quando quiser, quantas vezes quiser." },
  { q: "O que acontece logo depois que eu assino?", a: "Você entra e sua rotina já está lá, montada para o resultado do seu teste. No primeiro domingo, chega sua primeira 'Semana Ayurveda' por email. E a Akasha já te conhece pelo nome." },
  { q: "Funciona bem no celular?", a: "Sim — o Portal inteiro foi feito para o celular, das receitas às conversas com a Akasha." },
  { q: "Posso mudar de plano depois?", a: "Pode, a qualquer momento, direto nesta página — quem assina a Rotina sobe para o Premium pagando só a diferença proporcional." },
  { q: "Posso cancelar quando quiser?", a: "Sim, direto no Portal, na sua conta — sem ligação e sem burocracia. O acesso vai até o fim do período já pago." },
  { q: "O que é a revisão mensal?", a: "Todo mês seu quadro é refeito e a rotina se ajusta ao momento do seu corpo. Uma rotina que não se ajusta envelhece — a sua acompanha você." },
  { q: "A Akasha funciona de madrugada?", a: "Sim, a qualquer hora. Ela está disponível dia e noite, e conhece o seu dosha e o histórico das suas conversas." },
  { q: "Já assino a Rotina, como faço para subir de plano?", a: "Clique em Fazer upgrade no card do plano desejado. Você paga só a diferença proporcional pelo tempo que resta do ciclo atual — nenhuma cobrança em dobro." },
];

const Assinar = () => {
  const { user, isAnonymous, profile, profileLoading, refreshProfile, doshaResult } = useUser();
  const [searchParams] = useSearchParams();
  const { ativa: cashBlack } = useCashBlack();
  const itemParam = searchParams.get("item");
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState<Plano | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [upgradeDialog, setUpgradeDialog] = useState<null | {
    plano_atual: Plano;
    plano_novo: Plano;
    mensagem: string;
  }>(null);
  const [confirmandoUpgrade, setConfirmandoUpgrade] = useState(false);
  const [pixPlano, setPixPlano] = useState<Plano | null>(null);

  const isAssinante = profile?.subscription_status === "active";
  const planoAtual = (isAssinante ? (profile?.plano as Plano | null) : null) ?? null;
  const rankAtual = planoAtual ? RANK[planoAtual] : 0;
  const logadoCredito = !!user && !isAnonymous;
  const { data: statusCredito } = useQuery({
    queryKey: ["meu_status_assinatura", user?.id],
    enabled: logadoCredito,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("meu_status_assinatura");
      if (error) return null;
      return data as unknown as { via?: string | null } | null;
    },
  });

  useEffect(() => {
    trackPixel("ViewContent", { content_name: "Pagina Assinar" });
  }, []);


  const idPublico = (doshaResult as any)?.idPublico ?? null;
  const testeReal: Pontos | null =
    logadoCredito && doshaResult && doshaResult.vatascore != null && doshaResult.pittascore != null && doshaResult.kaphascore != null
      ? { vata: doshaResult.vatascore, pitta: doshaResult.pittascore, kapha: doshaResult.kaphascore }
      : null;
  const temTeste = !!testeReal;
  const { data: perfilDados } = useAssinarPerfil(logadoCredito ? user?.id ?? null : null);
  const perfil = perfilDados ?? PERFIL_GERAL;
  // "Exemplo" some só no modo personalizado da função assinar_perfil_do_usuario.
  const exemplo = !perfil.personalizado;
  const fraseQuadro = fraseDoQuadro(perfil);
  const revisao = revisaoDaPagina(perfil);
  const serieRevisao = revisao.serie;
  const revisaoReal = revisao.real;
  const { data: cardReceita } = useQuery({
    queryKey: ["assinar-card-receita", itemParam],
    queryFn: async () => {
      if (!itemParam) return null;
      const { data } = await supabase
        .from("rotina_nuggets")
        .select("id, titulo, imagem_url, nugget_json")
        .eq("id", itemParam)
        .maybeSingle();
      return (data as { id: string; titulo: string | null; imagem_url: string | null; nugget_json: any } | null) ?? null;
    },
    staleTime: 5 * 60 * 1000,
  });


  const [receitaModalOpen, setReceitaModalOpen] = useState(false);
  useEffect(() => {
    if (cardReceita) setReceitaModalOpen(true);
  }, [cardReceita]);



  const nomesPlano: Record<Plano, string> = {
    rotina: "Minha Rotina",
    mensal: "Premium",
    anual: "Premium Anual",
  };

  const invokeCheckout = async (plano: Plano, confirmar_upgrade = false) => {
    return await supabase.functions.invoke("create-subscription-checkout", {
      body: {
        plano,
        user_id: user?.id,
        email: profile?.email ?? user?.email,
        ...(confirmar_upgrade ? { confirmar_upgrade: true } : {}),
        atribuicao: getAtribuicao(),
      },
    });
  };

  const abrirPix = (plano: Plano) => {
    if (!user || isAnonymous) {
      const claim = doshaResult?.idPublico || localStorage.getItem("activeDoshaId");
      navigate(`/entrar?${claim ? `claim=${claim}&` : ""}redirect=${encodeURIComponent(`/assinar?plano=${plano}`)}`);
      return;
    }
    setPixPlano(plano);
  };


  const handleClickPlano = async (plano: Plano) => {
    if (!user || isAnonymous) {
      registrarEventoAssinar("login", plano);
      const claim = doshaResult?.idPublico || localStorage.getItem("activeDoshaId");
      navigate(`/entrar?${claim ? `claim=${claim}&` : ""}redirect=${encodeURIComponent(`/assinar?plano=${plano}`)}`);
      return;
    }
    registrarEventoAssinar("clique_plano", plano);
    trackPixel("InitiateCheckout", { content_type: "subscription", plano });
    setLoadingPlan(plano);
    try {
      const { data, error } = await invokeCheckout(plano);
      if (error) throw error;
      if (data?.upgrade_disponivel) {
        setUpgradeDialog({
          plano_atual: data.plano_atual,
          plano_novo: data.plano_novo,
          mensagem: data.mensagem,
        });
        return;
      }
      if (data?.url) {
        registrarEventoAssinar("checkout", plano);
        window.location.href = data.url;
        return;
      }
      if (data?.error) throw new Error(data.error);
      throw new Error("Resposta inesperada do servidor");
    } catch (e) {
      const msg = (e as { message?: string; error?: string })?.message
        ?? (e as { error?: string })?.error
        ?? "Não conseguimos processar agora. Tente de novo em instantes.";
      toast({ title: "Ops", description: String(msg), variant: "destructive" });
    } finally {
      setLoadingPlan(null);
    }
  };

  const confirmarUpgrade = async () => {
    if (!upgradeDialog) return;
    setConfirmandoUpgrade(true);
    try {
      const { data, error } = await invokeCheckout(upgradeDialog.plano_novo, true);
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.upgrade_ok) {
        const novo = nomesPlano[upgradeDialog.plano_novo];
        toast({
          title: `Bem-vinda ao ${novo} 🌿`,
          description: "Seu plano já está ativo. Aproveite tudo o que ele traz.",
        });
        setUpgradeDialog(null);
        await refreshProfile();
        setTimeout(() => window.location.reload(), 800);
        return;
      }
      throw new Error("Não recebemos a confirmação do upgrade.");
    } catch (e) {
      const msg = (e as { message?: string })?.message
        ?? "Não conseguimos concluir o upgrade agora.";
      toast({ title: "Ops", description: String(msg), variant: "destructive" });
    } finally {
      setConfirmandoUpgrade(false);
    }
  };

  const scrollToPlanos = () => {
    document.getElementById("escolha-plano")?.scrollIntoView({ behavior: "smooth" });
  };
  const irParaPlanos = scrollToPlanos;

  function registrarEventoAssinar(evento: string, plano?: string | null) {
    void (supabase.from("assinar_eventos" as any) as any)
      .insert({
        evento,
        plano: plano ?? null,
        user_id: user?.id ?? null,
        origem: searchParams.get("utm_campaign") ?? searchParams.get("origem") ?? null,
        pagina: window.location.pathname + window.location.search,
      })
      .then(undefined, () => {});
  }

  const planoParam = searchParams.get("plano");
  const autoCheckoutRef = useRef(false);

  useEffect(() => {
    registrarEventoAssinar("visita");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (planoParam || searchParams.get("ir") === "planos") {
      const t = setTimeout(scrollToPlanos, 400);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planoParam]);

  useEffect(() => {
    if (!planoParam || !["rotina", "mensal", "anual"].includes(planoParam)) return;
    if (!user || isAnonymous || profileLoading || isAssinante || autoCheckoutRef.current) return;
    autoCheckoutRef.current = true;
    void handleClickPlano(planoParam as Plano);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planoParam, user, isAnonymous, profileLoading, isAssinante]);

  const EstadoFaixa = ({ texto }: { texto: string }) => (
    <div
      className="w-full min-h-[48px] px-3 flex items-center justify-center rounded-full text-sm text-center font-semibold"
      style={{ background: "#EFEDF2", color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
    >
      {texto}
    </div>
  );

  const AcaoBasico = () => {
    if (isAssinante) {
      return (
        <div className="w-full">
          <EstadoFaixa texto="Incluído no seu plano" />
        </div>
      );
    }
    if (user && !isAnonymous) {
      return (
        <div className="w-full">
          <EstadoFaixa texto="Você está aqui hoje" />
        </div>
      );
    }
    return (
      <div className="w-full">
        <button
          type="button"
          onClick={() => navigate("/teste-de-dosha")}
          className="w-full min-h-[48px] rounded-full font-semibold text-sm border transition-colors"
          style={{ borderColor: "rgba(53,47,84,0.35)", color: PRIMARY, background: "#fff" }}
        >
          Fazer meu teste grátis
        </button>
      </div>
    );
  };

  const CardAction = ({
    plano,
    color,
    hoverColor,
    label,
    topo,
  }: {
    plano: Plano;
    color: string;
    hoverColor?: string;
    label: string;
    topo?: React.ReactNode;
  }) => {
    if (!isAssinante) {
      return (
        <div className="w-full self-end">
          {topo}
          <button
            onClick={() => handleClickPlano(plano)}
            disabled={loadingPlan !== null}
            className="w-full min-h-[48px] rounded-full font-semibold text-sm text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: color }}
            onMouseEnter={(e) => !loadingPlan && hoverColor && (e.currentTarget.style.backgroundColor = hoverColor)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = color)}
          >
            {loadingPlan === plano ? "Redirecionando…" : label}
          </button>
          {plano === "anual" && (
            <button
              onClick={() => abrirPix(plano)}
              className="mt-2 w-full text-[12px] underline underline-offset-4"
              style={{ color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
            >
              ou pague com Pix
            </button>
          )}
        </div>
      );
    }

    const rankPlano = RANK[plano];
    if (rankPlano < rankAtual) {
      return (
        <div className="w-full self-end">
          <EstadoFaixa texto="Incluído no seu plano" />
        </div>
      );
    }
    if (rankPlano === rankAtual) {
      if (plano !== "anual") {
        return (
          <div className="w-full self-end">
            <EstadoFaixa texto="Seu plano atual" />
          </div>
        );
      }
      return (
        <div className="w-full self-end">
          <button
            onClick={() => handleClickPlano(plano)}
            disabled={loadingPlan !== null}
            className="w-full min-h-[48px] rounded-full font-semibold text-sm text-white transition-colors disabled:opacity-60"
            style={{ backgroundColor: color }}
          >
            {loadingPlan === plano ? "Abrindo…" : "Gerenciar assinatura"}
          </button>
        </div>
      );
    }
    return (
      <div className="w-full self-end">
        {topo}
        <button
          onClick={() => handleClickPlano(plano)}
          disabled={loadingPlan !== null}
          className="w-full min-h-[48px] rounded-full font-semibold text-sm text-white transition-colors disabled:opacity-60"
          style={{ backgroundColor: color }}
        >
          {loadingPlan === plano ? "Aguarde…" : "Fazer upgrade"}
        </button>
        <p
          className="mt-2 text-[12px] leading-snug text-center"
          style={{ color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
        >
          Você paga só a diferença do que já pagou.
        </p>
      </div>
    );

  };


  const SeuPlanoBadge = () => (
    <span
      className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white whitespace-nowrap shadow-md"
      style={{ backgroundColor: PRIMARY }}
    >
      Seu plano
    </span>
  );






  return (
    <>
      <Helmet>
        <title>Planos — Portal Ayurveda</title>
        <meta
          name="description"
          content="Descubra seu dosha e receba o Portal inteiro moldado a você. Três planos — Minha Rotina, Premium mensal e Premium anual."
        />
      </Helmet>

      {searchParams.get("utm_campaign") === "paywall_rotina" && !isAssinante && (
        <FaixaAviso texto="Para ver sua Rotina, assine um plano." />
      )}

      <main className="assinar-v2">
        {cardReceita && receitaModalOpen ? (() => {
          const nj: any = (cardReceita as any)?.nugget_json ?? {};
          const ingredientes: Array<{ qtd?: string; item?: string; quantidade?: string; nome?: string }> = Array.isArray(nj.ingredientes) ? nj.ingredientes : [];
          const modoPreparo: string[] = Array.isArray(nj.modo_preparo) ? nj.modo_preparo : [];
          const dg = nj.dravya_guna ?? {};
          const rasa: string[] = Array.isArray(dg.rasa) ? dg.rasa : (dg.rasa ? [String(dg.rasa)] : []);
          const gunas: string[] = Array.isArray(dg.gunas) ? dg.gunas : (dg.gunas ? [String(dg.gunas)] : []);
          const karma: string[] = Array.isArray(dg.karma) ? dg.karma : (dg.karma ? [String(dg.karma)] : []);
          const virya: string | null = dg.virya ?? null;
          const doshaChip = (label: string, valor: any, bg: string) => {
            const n = Number(valor);
            if (!Number.isFinite(n) || n === 0) return null;
            const sinal = n > 0 ? `+${n}` : `${n}`;
            return (
              <span key={label} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: `${bg}22`, color: PRIMARY }}>
                <span className="w-2 h-2 rounded-full" style={{ background: bg }} />
                {label} {sinal.replace("-", "−")}
              </span>
            );
          };
          const temPorQue = rasa.length || gunas.length || karma.length || virya || Number(nj.vata) || Number(nj.pitta) || Number(nj.kapha);
          return (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setReceitaModalOpen(false)}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 animate-fade-in"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[520px] max-h-[85vh] rounded-2xl bg-background shadow-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  aria-label="Fechar"
                  onClick={() => setReceitaModalOpen(false)}
                  className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center transition-colors"
                >
                  <span aria-hidden className="text-lg leading-none">×</span>
                </button>
                <div className="overflow-y-auto flex-1">
                  {cardReceita.imagem_url ? (
                    <img
                      src={cardReceita.imagem_url}
                      alt={cardReceita.titulo ?? "Receita"}
                      className="w-full h-[220px] object-cover"
                     loading="lazy" decoding="async" />
                  ) : (
                    <div className="w-full h-[220px]" style={{ background: PAPER }} />
                  )}
                  <div className="p-5 md:p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    <h2 className="font-serif font-bold text-2xl md:text-3xl leading-snug mb-3" style={{ color: PRIMARY }}>
                      {cardReceita.titulo ?? "Sua receita"}
                    </h2>
                    {nj.resumo ? (
                      <p className="text-sm leading-relaxed mb-5" style={{ color: PRIMARY, opacity: 0.85 }}>
                        {nj.resumo}
                      </p>
                    ) : null}

                    {ingredientes.length ? (
                      <section className="mb-5">
                        <h3 className="font-serif text-lg font-bold mb-2" style={{ color: PRIMARY }}>Ingredientes</h3>
                        <ul className="space-y-1.5 text-sm" style={{ color: PRIMARY, opacity: 0.9 }}>
                          {ingredientes.map((ing, i) => {
                            const q = ing.qtd ?? ing.quantidade ?? "";
                            const nm = ing.item ?? ing.nome ?? "";
                            return (
                              <li key={i} className="flex gap-2">
                                <span aria-hidden className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: SALMAO }} />
                                <span><span className="font-semibold">{q}</span>{q && nm ? " — " : ""}{nm}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ) : null}

                    {modoPreparo.length ? (
                      <section className="mb-5">
                        <h3 className="font-serif text-lg font-bold mb-2" style={{ color: PRIMARY }}>Modo de preparo</h3>
                        <ol className="space-y-2 text-sm list-decimal pl-5" style={{ color: PRIMARY, opacity: 0.9 }}>
                          {modoPreparo.map((p, i) => <li key={i} className="leading-relaxed">{p}</li>)}
                        </ol>
                      </section>
                    ) : null}

                    {nj.efeito_esperado ? (
                      <section className="mb-5">
                        <h3 className="font-serif text-lg font-bold mb-2" style={{ color: PRIMARY }}>O que ela faz por você</h3>
                        <p className="text-sm leading-relaxed" style={{ color: PRIMARY, opacity: 0.9 }}>{nj.efeito_esperado}</p>
                      </section>
                    ) : null}

                    {nj.dicas ? (
                      <section className="mb-5 rounded-lg p-3.5 border" style={{ borderColor: `${SALMAO}44`, background: `${SALMAO}0F` }}>
                        <h3 className="font-serif text-lg font-bold mb-1.5" style={{ color: PRIMARY }}>Dica</h3>
                        <p className="text-sm leading-relaxed" style={{ color: PRIMARY, opacity: 0.9 }}>{nj.dicas}</p>
                      </section>
                    ) : null}

                    {temPorQue ? (
                      <section className="mb-5">
                        <h3 className="font-serif text-lg font-bold mb-2" style={{ color: PRIMARY }}>Por que essa receita</h3>
                        <dl className="text-sm space-y-1.5" style={{ color: PRIMARY, opacity: 0.9 }}>
                          {rasa.length ? (<div><dt className="inline font-semibold">Sabor: </dt><dd className="inline">{rasa.join(", ")}</dd></div>) : null}
                          {virya ? (<div><dt className="inline font-semibold">Potência: </dt><dd className="inline">{virya}</dd></div>) : null}
                          {gunas.length ? (<div><dt className="inline font-semibold">Qualidades: </dt><dd className="inline">{gunas.join(", ")}</dd></div>) : null}
                          {karma.length ? (<div><dt className="inline font-semibold">Ações: </dt><dd className="inline">{karma.join(", ")}</dd></div>) : null}
                        </dl>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {doshaChip("V", nj.vata, "#6B8FE8")}
                          {doshaChip("P", nj.pitta, "#F0857F")}
                          {doshaChip("K", nj.kapha, "#57BE86")}
                        </div>
                      </section>
                    ) : null}

                    <p className="text-sm leading-relaxed mb-3 mt-2" style={{ color: PRIMARY, opacity: 0.9 }}>
                      Sua rotina dos 7 dias já está montada — e essa é só uma das refeições.
                    </p>
                    <button
                      type="button"
                      onClick={() => { setReceitaModalOpen(false); scrollToPlanos(); }}
                      className="w-full inline-flex items-center justify-center px-6 py-3 rounded-full text-white font-semibold text-base shadow-lg transition-colors"
                      style={{ backgroundColor: SALMAO }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = SALMAO_HOVER)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = SALMAO)}
                    >
                      Ver os planos
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : null}

        {/* 1) TOPO: a oferta primeiro e o produto funcionando */}
        <section id="assinar-hero" style={{ background: `linear-gradient(160deg, ${SURFACE} 0%, #F5F0FF 100%)`, fontFamily: "'DM Sans', sans-serif" }}>
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-8 px-5 pb-10 pt-9 md:px-6 lg:grid-cols-[1fr_1.02fr] lg:gap-[52px] lg:pt-11">
            <div>
              <Rotulo>Portal Ayurveda Premium</Rotulo>
              {fraseQuadro && (
                <p className="mb-3 w-fit rounded-full border bg-white px-3.5 py-1.5 text-[14px] font-bold" style={{ borderColor: "#E8DFD0", color: PRIMARY }}>{fraseQuadro}</p>
              )}
              <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-.01em] md:text-[44px]" style={{ fontFamily: "'Roboto Serif', Georgia, serif", color: PRIMARY }}>
                Sua rotina de Ayurveda, <span style={{ color: SALMAO_HOVER, fontFamily: "inherit" }}>feita para o seu dosha.</span>
              </h1>
              <p className="mb-[26px] mt-4 max-w-[480px] text-[17px] md:text-[18px]" style={{ color: "#3B3650" }}>
                Sua semana já vem pronta, a Akasha responde de dia ou de madrugada e, todo mês, seu quadro é refeito para a rotina acompanhar o seu corpo.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {isAssinante ? (
                  <Botao onClick={() => navigate("/minha-rotina")}>Ver minha rotina →</Botao>
                ) : (
                  <Botao onClick={irParaPlanos}>VER OS PLANOS →</Botao>
                )}
                {temTeste ? (
                  isAssinante ? <Botao tipo="linha" onClick={irParaPlanos}>Ver os planos</Botao>
                    : <Botao tipo="linha" onClick={() => navigate(idPublico ? `/meu-dosha?id=${idPublico}` : "/meu-dosha")}>Ver meu dosha</Botao>
                ) : (
                  <Botao tipo="linha" onClick={() => navigate("/teste-de-dosha")}>Fazer o teste grátis</Botao>
                )}
              </div>
              <p className="mt-3.5 text-[14px]" style={{ color: "#6B657D" }}>
                Planos a partir de <b style={{ color: PRIMARY }}>R$ 30/mês</b> · cancele quando quiser, direto no Portal.
              </p>
              <div className="mt-7 flex gap-[18px] border-t pt-[22px] md:gap-[26px]" style={{ borderColor: "#E8DFD0" }}>
                {[["2.700+", "testes de dosha"], ["900+", "aulas do professor"], ["4.500+", "alunas formadas"]].map(([n, t]) => (
                  <div key={t}>
                    <b className="block text-[22px] font-semibold leading-none md:text-[24px]" style={{ fontFamily: "'Roboto Serif', Georgia, serif", color: PRIMARY }}>{n}</b>
                    <span className="text-[13px]" style={{ color: "#6B657D" }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <DemoAoVivo perfil={perfil} exemplo={exemplo} revisao={serieRevisao} rotulosRevisao={revisao.rotulos} revisaoReal={revisaoReal} agravadoRevisao={revisao.agravado} />
          </div>
        </section>

        {perfil.revisao_grafico_html && (
          <Secao fundo="branco">
            <Titulo>Todo mês o seu corpo é medido de novo</Titulo>
            <Sub>Você vê onde começou, o que mudou e para onde a rotina leva o seu quadro.</Sub>
            <div data-testid="assinar-acompanhamento" className="mx-auto max-w-[900px] rounded-2xl border border-border bg-card p-4 md:p-6">
              <Html html={perfil.revisao_grafico_html} />
            </div>
          </Secao>
        )}
        <Jornada />
        <Recebe onPlanos={irParaPlanos} />
        <SemanaPorDentro perfil={perfil} />
        <ReceitasCatalogo perfil={perfil} />
        <Videos perfil={perfil} />
        <Relatos perfil={perfil} />

        {/* PLANOS: 4 cartões lado a lado, com a mesma lista de recursos */}
        <section id="planos" style={{ background: SURFACE, scrollMarginTop: "calc(var(--cb-faixa, 0px) + 64px)", fontFamily: "'DM Sans', sans-serif" }}>
          <div className="mx-auto max-w-[1120px] px-5 py-[46px] md:px-6 md:py-[60px]">
            <div id="escolha-plano" style={{ scrollMarginTop: "calc(var(--cb-faixa, 0px) + 72px)" }}>
              {cashBlack && (
                <div className="mb-6 rounded-xl px-4 py-3 text-center text-sm md:text-base leading-snug" style={{ background: samkhyaTokens.roxoDark, color: samkhyaTokens.footerTexto }}>
                  <strong>CASH BLACK</strong> · Já estava pensando em assinar? Até 30/11, o valor da primeira cobrança vira crédito para usar no Portal ou na Samkhya. No Premium Anual, são R$ 597,00 em crédito.
                </div>
              )}
              <Titulo>Escolha seu plano</Titulo>
            </div>
            <Sub>Comece pela rotina ou vá direto no Portal inteiro. Você pode mudar de plano quando quiser, pagando só a diferença.</Sub>
            <FaixaCredito
              className="mb-8"
              para="/usar-credito"
              linha={
                statusCredito?.via === "cartao"
                  ? "Você já paga no cartão? Use o crédito em meses do seu plano: as cobranças param por esses meses e voltam sozinhas depois. Ou passe para o Premium Anual. Vale até 31/05/2027."
                  : "Paga meses de Minha Rotina (R$ 30 cada), de Premium (R$ 79,90 cada) ou o Premium Anual (R$ 597). Vale até 31/05/2027."
              }
            />
            <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-4" data-testid="faixa-planos">
              {CARTOES_PLANO.map((c) => {
                const linhas = linhasDoPlano(c.plano);
                return (
                  <div
                    key={c.plano}
                    id={c.plano === "anual" ? "plano-anual" : undefined}
                    className={`relative flex flex-col gap-3.5 rounded-2xl border-[1.5px] px-[18px] py-6 scroll-mt-24 ${c.plano === "anual" ? "order-first shadow-[0_24px_50px_-26px_rgba(140,100,28,.55)] sm:order-none" : ""}`}
                    style={{ background: c.plano === "anual" ? DOURADO_BG : "#fff", borderColor: c.borda }}
                  >
                    {c.plano !== "basico" && planoAtual === c.plano ? <SeuPlanoBadge /> : c.plano === "anual" ? (
                      <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[.1em] text-white" style={{ background: DOURADO }}>Mais vantajoso</span>
                    ) : null}
                    <div>
                      <span className="text-[12px] font-bold uppercase tracking-[.12em]" style={{ color: c.cor }}>{c.nome}</span>
                      <p className="mt-0.5 text-[14px]" style={{ color: "#6B657D" }}>{c.sub}</p>
                    </div>
                    <div>
                      {c.antigo && (
                        <div className="mb-1 flex items-center gap-2">
                          <span className="text-[14px] line-through" style={{ color: "#6B657D" }}>{c.antigo}</span>
                          <span className="rounded-full px-2 py-0.5 text-[12px] font-bold text-white" style={{ background: DOURADO }}>38% OFF</span>
                        </div>
                      )}
                      <p className="text-[30px] font-semibold leading-none" style={{ fontFamily: "'Roboto Serif', Georgia, serif", color: PRIMARY }}>
                        {c.preco}<small className="text-[15px] font-normal" style={{ fontFamily: "'DM Sans', sans-serif", color: "#6B657D" }}>{c.periodo}</small>
                      </p>
                      <p className="mt-2 min-h-[40px] text-[13.5px] leading-snug" style={{ color: c.plano === "anual" ? DOURADO_DARK : "#6B657D" }}>{c.apoio}</p>
                    </div>
                    <ul className="flex-1 text-[14px]">
                      {linhas.map((l) => (
                        <li key={l.chave} className="flex h-[52px] items-center gap-2.5 text-[13.5px] leading-[1.3]" style={{ color: l.on ? "#3B3650" : "#B5AFC2" }}>
                          {l.on ? <SeloOk /> : <span aria-hidden className="w-[22px] shrink-0 text-center" style={{ color: "#C4BECF" }}>–</span>}
                          <span>{l.texto}</span>
                        </li>
                      ))}
                    </ul>
                    {c.plano === "basico" ? <AcaoBasico /> : (
                      <CardAction
                        plano={c.plano}
                        color={c.plano === "rotina" ? VERDE : c.plano === "mensal" ? PRIMARY : SALMAO}
                        hoverColor={c.plano === "anual" ? SALMAO_HOVER : undefined}
                        label={c.botao}
                        topo={c.plano === "mensal" ? (
                          <button type="button" onClick={() => document.getElementById("plano-anual")?.scrollIntoView({ behavior: "smooth", block: "center" })}
                            className="mb-2 w-full text-center text-[12.5px] font-bold underline underline-offset-4" style={{ color: PRIMARY }}>
                            ou R$ 49,75/mês assinando o ano →
                          </button>
                        ) : undefined}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <Professor foto={PROFESSOR_PHOTO} />

        {/* PERGUNTAS COMUNS (o texto é o mesmo do pré-render) */}
        <section style={{ background: SURFACE }}>
          <div className="max-w-[760px] mx-auto px-5 md:px-6 py-[46px] md:py-[60px]">
            <h2
              className="font-serif font-semibold text-[26px] md:text-[30px] text-center mb-8"
              style={{ color: PRIMARY }}
            >
              Perguntas comuns
            </h2>
            <div className="grid grid-cols-1 gap-2.5">
              {FAQ.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={i} className="rounded-2xl border bg-white" style={{ borderColor: "#E8DFD0" }}>
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center gap-4 px-5 py-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <h3 className="flex-1 font-serif font-semibold text-[16px] md:text-[17px] leading-snug" style={{ color: PRIMARY }}>
                        {item.q}
                      </h3>
                      <ChevronDown
                        className="shrink-0 h-5 w-5 transition-transform duration-300"
                        style={{ color: SALMAO_HOVER, transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </button>
                    {isOpen && (
                      <p className="px-5 pb-4 text-[15.5px] leading-relaxed" style={{ color: "#6B657D", fontFamily: "'DM Sans', sans-serif" }}>
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <RodapeFinal onAnual={() => handleClickPlano("anual")} onRotina={() => handleClickPlano("rotina")} />
      </main>
      <BarraFixa onPlanos={irParaPlanos} />

      {/* Diálogo de confirmação de upgrade */}
      <AlertDialog
        open={upgradeDialog !== null}
        onOpenChange={(o) => !o && !confirmandoUpgrade && setUpgradeDialog(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: PRIMARY }}>
              Fazer upgrade para {upgradeDialog ? nomesPlano[upgradeDialog.plano_novo] : ""}
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-relaxed">
              {upgradeDialog?.mensagem}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={confirmandoUpgrade}>Agora não</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmarUpgrade();
              }}
              disabled={confirmandoUpgrade}
              style={{ backgroundColor: SALMAO, color: "#fff" }}
            >
              {confirmandoUpgrade ? "Confirmando…" : "Confirmar upgrade"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {pixPlano && (
        <PixAssinaturaDialog
          open={pixPlano !== null}
          onOpenChange={(o) => !o && setPixPlano(null)}
          plano={pixPlano}
          email={profile?.email ?? user?.email ?? ""}
          onConfirmado={async () => {
            await refreshProfile();
          }}
        />
      )}
    </>
  );
};

export default Assinar;
