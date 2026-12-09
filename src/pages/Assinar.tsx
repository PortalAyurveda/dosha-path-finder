import { getAtribuicao } from "@/lib/atribuicao";
import { useEffect, useRef, useState } from "react";
import { useCashBlack } from "@/lib/cashBlack";
import { samkhyaTokens } from "@/components/samkhya/tokens";
import { Helmet } from "react-helmet-async";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { trackPixel } from "@/lib/metaPixel";
import {
  Check,
  ChevronDown,
  Gift,
  Sparkles,
  BadgePercent,
  BookOpen,
  MapPin,
  Leaf,
  HeartPulse,
  Sun,
  Video as VideoIcon,
  Library,
  Flame,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RTooltip,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "@/hooks/use-toast";
import { ClinicalThermometer } from "./MeuDosha";
import DoshaPieChart from "@/components/charts/DoshaPieChart";
import DoshaClock from "@/components/dosha/DoshaClock";
import PreviaPersonalizada from "@/components/assinar/PreviaPersonalizada";
import FaixaCredito from "@/components/cashblack/FaixaCredito";
import PixAssinaturaDialog from "@/components/assinar/PixAssinaturaDialog";
import FaixaAviso from "@/components/FaixaAviso";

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
const VERDE_BG = "#EAF3EC";

const DOURADO = "#B8892E";
const DOURADO_BG = "#FBF3DE";
const DOURADO_DARK = "#8C641C";

const PROFESSOR_PHOTO =
  "https://api.portalayurveda.com/storage/v1/object/public/portal_images/b8f47f-5f003e6165b44645b7163ec3dd646d32mv2-1.jpg";

const PORTAL_ICON = "/favicon.svg";

type Plano = "rotina" | "mensal" | "anual";
const RANK: Record<Plano, number> = { rotina: 1, mensal: 2, anual: 3 };

const AKASHA_TEXTO = "#5E3F6E";
const AKASHA_TOM = "#9B73AD";
const AKASHA_LOGO =
  "https://api.portalayurveda.com/storage/v1/object/public/portal_images/logo-akasha.svg";

const CINZA_ROTULO = "#565169";
const TEXTO_LISTA = "#42304E";
const CAIXA_OFF = "#BFB9CC";

type PlanoCard = "basico" | "rotina" | "mensal" | "anual";

type LinhaPlano = { texto: string; on: PlanoCard[] };

const BASE_PORTAL: LinhaPlano[] = [
  { texto: "Teste de dosha completo + análise", on: ["basico", "rotina", "mensal", "anual"] },
  { texto: "Biblioteca com 900+ aulas abertas", on: ["basico", "rotina", "mensal", "anual"] },
];

const AKASHA_LINHAS: LinhaPlano[] = [
  { texto: "Conhece seu dosha e seu quadro", on: ["basico", "rotina", "mensal", "anual"] },
  { texto: "Ela lembra de você por 7 dias", on: ["rotina", "mensal", "anual"] },
  { texto: "Conversas sem limite, de dia ou de madrugada", on: ["mensal", "anual"] },
  { texto: "Modo Pesquisa: mergulha nas 900+ aulas", on: ["mensal", "anual"] },
];

const CURSO_LOGO =
  "https://api.portalayurveda.com/storage/v1/object/public/portal_images/logo-rotinas-3.svg";

const PLANO_LINHAS: LinhaPlano[] = [
  { texto: "Rotina completa da semana: café, almoço, jantar, lanches e tônicos", on: ["rotina", "mensal", "anual"] },
  { texto: "Montada para o SEU dosha, com preparo e porquê de cada item", on: ["rotina", "mensal", "anual"] },
  { texto: "Revisão mensal do seu quadro", on: ["rotina", "mensal", "anual"] },
  { texto: "Artigos e vídeos escolhidos pro seu quadro", on: ["rotina", "mensal", "anual"] },
];

const CURSO_LINHA: LinhaPlano = { texto: "Curso Rotinas Diárias do Ayurveda", on: ["anual"] };


const AKASHA_ESTILO: Record<
  PlanoCard,
  { bg: string; border: string; pilulaCheia: boolean; pilula: string }
> = {
  basico: { bg: "#FFFFFF", border: "1px solid #DFCDE8", pilulaCheia: false, pilula: "7 dias livres" },
  rotina: { bg: "#F5EFF8", border: "1px solid #DFCDE8", pilulaCheia: false, pilula: "10 por mês" },
  mensal: { bg: "#F5EFF8", border: `2px solid ${AKASHA_TOM}`, pilulaCheia: true, pilula: "Sem limite" },
  anual: { bg: "#EFE3F5", border: `2px solid ${AKASHA_TOM}`, pilulaCheia: true, pilula: "Sem limite" },
};

const Caixinha = ({ on, cor }: { on: boolean; cor: string }) => (
  <span
    className="shrink-0 mt-0.5 flex items-center justify-center rounded"
    style={{
      width: 16,
      height: 16,
      border: on ? `1.5px solid ${cor}` : `1.5px solid ${CAIXA_OFF}`,
      background: on ? cor : "transparent",
    }}
    aria-hidden
  >
    {on && <Check className="w-3 h-3" style={{ color: "#fff" }} strokeWidth={3} />}
  </span>
);

const LinhaCheck = ({ texto, on, cor }: { texto: string; on: boolean; cor: string }) => (
  <li className="flex items-start gap-2">
    <Caixinha on={on} cor={cor} />
    <span
      className="text-[16px] md:text-[14px] leading-snug"
      style={{ color: on ? TEXTO_LISTA : CINZA_ROTULO, fontFamily: "'DM Sans', sans-serif" }}
    >
      {texto}
    </span>
  </li>
);

const LinhaCurso = ({ on, cor }: { on: boolean; cor: string }) => (
  <li
    className="flex items-center gap-2 rounded-xl"
    style={{
      padding: "8px 10px",
      border: `1px solid ${on ? cor : "#E4E0EA"}`,
      background: on ? `${cor}12` : "#FAF9FC",
    }}
  >
    <Caixinha on={on} cor={cor} />
    <span
      className="shrink-0 flex items-center justify-center rounded-lg"
      style={{ width: 26, height: 26, background: on ? "#352F54" : "#EDEAF2" }}
    >
      <img
        src={CURSO_LOGO}
        alt=""
        aria-hidden
        width={18}
        height={18}
        className="w-[18px] h-[18px]"
        style={{ opacity: on ? 1 : 0.55 }}
        loading="lazy"
        decoding="async"
      />
    </span>
    <span
      className="text-[16px] md:text-[14px] leading-snug font-semibold"
      style={{ color: on ? TEXTO_LISTA : CINZA_ROTULO, fontFamily: "'DM Sans', sans-serif" }}
    >
      {CURSO_LINHA.texto}
    </span>
  </li>
);


const FaixaAkasha = ({ plano, cor }: { plano: PlanoCard; cor: string }) => {
  const est = AKASHA_ESTILO[plano];
  return (
    <div className="rounded-xl" style={{ background: est.bg, border: est.border, padding: "11px 12px" }}>
      <div className="flex items-center justify-between gap-x-2 gap-y-1 mb-2 flex-wrap">
        <span className="flex items-center gap-1.5">
          <img src={AKASHA_LOGO} alt="" aria-hidden width={22} height={22} className="w-[22px] h-[22px] shrink-0" loading="lazy" decoding="async" />
          <span className="text-[14.5px] font-bold whitespace-nowrap" style={{ color: AKASHA_TEXTO, fontFamily: "'DM Sans', sans-serif" }}>

            Akasha IA
          </span>
        </span>
        <span
          className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap"
          style={
            est.pilulaCheia
              ? { background: AKASHA_TEXTO, color: "#fff" }
              : { background: "transparent", color: AKASHA_TEXTO, border: "1px solid #B79BC5" }
          }
        >
          {est.pilula}
        </span>
      </div>
      <ul className="space-y-1.5">
        {AKASHA_LINHAS.map((l) => (
          <LinhaCheck key={l.texto} texto={l.texto} on={l.on.includes(plano)} cor={cor} />
        ))}
      </ul>
    </div>
  );
};


const DEPOIMENTOS = [
  {
    fala: "Fiz consultas com o Edson, era Vata e Pitta agravadíssimo, com alergias de 8 anos. Em 6 meses de tratamento disciplinado saí do quadro alérgico e emagreci uns 10 kg. Fiquei ótima. Agora estou seguindo com a Akasha.",
    credencial: "PREMIUM E PACIENTE DA CLÍNICA - 33 CONVERSAS COM A AKASHA",
  },
  {
    fala: "Estou dormindo profundamente. não fazia isso há mais de 6 anos. Sem as câimbras e quase sem os calores da menopausa. Fiz a dieta que o professor me indicou e melhorei muito.\u00a0\nAgora aprendi a ler minha língua aqui no Portal.",
    credencial: "PREMIUM - 1 MÊS - 39 CONVERSAS COM A AKASHA",
  },
  {
    fala: "A rinite melhorou. Nunca imaginei que o Ghee ia fazer isso por mim achei que ia me pesar e piorar a alergia por ser do leite.\nInclusive eu to evitando gordura pra diminuir o muco, e foi a gordura do ghee que tirou meu muco.. confiei na rotina e veio o resultado.",
    credencial: "ASSINANTE DA ROTINA MENSAL - 2 MESES",
  },
  {
    fala: "Aquela fome do diabetes eu não sinto mais. Fome zerada, comendo nos horários normais. Que bom que conheci Tâmaras e Ayurveda.",
    credencial: "PREMIUM - 801 CONVERSAS COM A AKASHA",
  },
  {
    fala: "Não acordo mais de madrugada para urinar. Até o ronco diminuiu segundo o marido. Passei a digerir melhor quando coloquei essas receitas novas. Obrigada.",
    credencial: "PREMIUM - 6 MESES NO PORTAL · 1686 CONVERSAS COM A AKASHA",
  },
  {
    fala: "Dormi melhor. E peguei meus exames laboratoriais estão ótimos. Gratidão. Vou continuar a dieta e o Madhu anti vata. Acho que ele que baixou meu colesterol e me fez ir ao banheiro todo dia.",
    credencial: "PREMIUM - 3 MESES NO PORTAL - 72 CONVERSAS COM A AKASHA",
  },
];

const RECEITAS = [
  {
    titulo: "Kitchari com salsa",
    resumo: "Prato-remédio que acalma Vata e limpa o intestino sem esforço.",
    url: "https://api.portalayurveda.com/storage/v1/object/public/portal_images/receita-kitchari-com-salsa-e-oleo-vegetal.webp",
  },
  {
    titulo: "Abobrinha recheada com panir",
    resumo: "Jantar leve e nutritivo — refresca Pitta sem pesar no estômago.",
    url: "https://api.portalayurveda.com/storage/v1/object/public/portal_images/receita-abobrinha-recheada-com-panir-assada-no-forno.webp",
  },
  {
    titulo: "Suco Matinal Ayurveda",
    resumo: "Desperta o agni pela manhã e prepara o corpo para o dia.",
    url: "https://api.portalayurveda.com/storage/v1/object/public/portal_images/receita-suco-matinal-ayurveda-opcao-5.webp",
  },
];


const NUMEROS = [
  "2.700+ testes",
  "900+ aulas",
  "4.500+ alunas formadas",
  "Revisão mensal",
];

type JornadaItem = {
  Icon: typeof BookOpen;
  numero: number | null;
  titulo: string;
  texto: string;
  destaque?: boolean;
};
const JORNADA: JornadaItem[] = [
  { Icon: BookOpen, numero: null, titulo: "Antes — sem Ayurveda", texto: "Você não sabia nem seu biotipo." },
  { Icon: MapPin, numero: 1, titulo: "Você se conhece", texto: "O teste revela seu dosha e seu quadro atual.", destaque: true },
  { Icon: Leaf, numero: 2, titulo: "Você se cuida certo", texto: "Rotina, comida e hábitos específicos para você." },
  { Icon: HeartPulse, numero: 3, titulo: "Você restaura sua vitalidade", texto: "Digestão, sono e energia voltam ao eixo — doshas em equilíbrio." },
  { Icon: Sun, numero: 4, titulo: "Você aproveita a vida", texto: "Leveza e clareza — vitalidade e longevidade." },
];

const OBJETIVOS = ["Digestão", "Sono", "Ansiedade", "Energia"];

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

const PortalMark = ({ size = 28 }: { size?: number }) => (
  <img
    src={PORTAL_ICON}
    alt=""
    aria-hidden
    width={size}
    height={size}
    className="inline-block"
    style={{ width: size, height: size }}
   loading="lazy" decoding="async" />
);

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

  const { data: cursoRotinas } = useQuery({
    queryKey: ["curso-rotinas-diarias"],
    queryFn: async () => {
      const { data } = await supabase
        .from("cursos")
        .select("titulo,capa_url")
        .eq("slug", "rotinas-diarias")
        .maybeSingle();
      return data;
    },
    staleTime: 60 * 60 * 1000,
  });

  const idPublico = (doshaResult as any)?.idPublico ?? null;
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

  const exemploScores = [
    { name: "Vata", score: 42 },
    { name: "Pitta", score: 28 },
    { name: "Kapha", score: 16 },
  ];

  const BaseBloco = ({ plano, cor }: { plano: PlanoCard; cor: string }) => (
    <ul className="space-y-1.5">
      {BASE_PORTAL.map((l) => (
        <LinhaCheck key={l.texto} texto={l.texto} on={l.on.includes(plano)} cor={cor} />
      ))}
    </ul>
  );

  const PlanoBloco = ({ plano, cor }: { plano: PlanoCard; cor: string }) => (
    <ul className="space-y-1.5">
      {PLANO_LINHAS.map((l) => (
        <LinhaCheck key={l.texto} texto={l.texto} on={l.on.includes(plano)} cor={cor} />
      ))}
      <LinhaCurso on={CURSO_LINHA.on.includes(plano)} cor={cor} />
    </ul>
  );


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


  const seloDesconto = (
    <span
      className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider align-middle"
      style={{ background: DOURADO, color: "#fff" }}
    >
      <BadgePercent className="w-3 h-3" /> 38% off
    </span>
  );

  const cardBase =
    "rounded-2xl p-5 md:p-6 flex flex-col gap-4 border-2 relative min-w-0 lg:row-span-6 lg:grid lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-4";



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

      <main>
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

        {/* 1) HERO */}
        <section
          className="w-full"
          style={{ background: `linear-gradient(160deg, ${SURFACE} 0%, #F5F0FF 100%)` }}
        >
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14 text-center">
            <div className="flex justify-center mb-4">
              <PortalMark size={44} />
            </div>
            <h1
              className="font-serif font-bold text-[30px] md:text-[38px] leading-tight mb-3"
              style={{ color: PRIMARY }}
            >
              Seu Ayurveda, do seu jeito
            </h1>
            <p
              className="text-base md:text-lg max-w-xl mx-auto leading-relaxed"
              style={{ color: PRIMARY, opacity: 0.9, fontFamily: "'DM Sans', sans-serif" }}
            >
              Descubra seu dosha e receba o Portal inteiro moldado a você.
            </p>
          </div>
        </section>

        {/* ESCOLHA SEU PLANO (faixa compacta) */}
        <section style={{ background: SURFACE }}>
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-8 md:py-12">
            <div id="escolha-plano" style={{ scrollMarginTop: "calc(var(--cb-faixa, 0px) + 72px)" }}>
              {cashBlack && (
                <div className="mb-6 rounded-xl px-4 py-3 text-center text-sm md:text-base leading-snug" style={{ background: samkhyaTokens.roxoDark, color: samkhyaTokens.footerTexto }}>
                  <strong>CASH BLACK</strong> · Já estava pensando em assinar? Até 30/11, o valor da primeira cobrança vira crédito para usar no Portal ou na Samkhya. No Premium Anual, são R$ 597,00 em crédito.
                </div>
              )}
              <h2 className="font-serif font-bold text-2xl md:text-[28px] text-center mb-2" style={{ color: PRIMARY }}>
                Escolha seu plano
              </h2>
            </div>
            <p
              className="text-center text-sm md:text-base mb-6 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.8, fontFamily: "'DM Sans', sans-serif" }}
            >
              Comece pela rotina ou vá direto no Portal inteiro — a escolha é sua.
            </p>
            <FaixaCredito
              className="mb-6"
              para="/usar-credito"
              linha={
                statusCredito?.via === "cartao"
                  ? "Você já paga no cartão? Use o crédito em meses do seu plano: as cobranças param por esses meses e voltam sozinhas depois. Ou passe para o Premium Anual. Vale até 31/05/2027."
                  : "Paga meses de Minha Rotina (R$ 30 cada), de Premium (R$ 79,90 cada) ou o Premium Anual (R$ 597). Vale até 31/05/2027."
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4" data-testid="faixa-planos">
              <div className="rounded-2xl border-2 p-4 flex flex-col gap-3 relative bg-white" style={{ borderColor: `${VERDE}55` }}>
                {planoAtual === "rotina" && <SeuPlanoBadge />}
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: VERDE }}>Minha Rotina</p>
                  <p className="font-serif font-bold text-[24px]" style={{ color: PRIMARY }}>R$ 30<span className="text-sm font-normal">/mês</span></p>
                  <p className="text-[13px]" style={{ color: VERDE, fontFamily: "'DM Sans', sans-serif" }}>Menos de R$1 por dia.</p>
                </div>
                <CardAction plano="rotina" color={PRIMARY} label="Começar minha rotina" />
              </div>
              <div className="rounded-2xl border-2 p-4 flex flex-col gap-3 relative bg-white" style={{ borderColor: SALMAO }}>
                {planoAtual === "mensal" && <SeuPlanoBadge />}
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: SALMAO }}>Premium</p>
                  <p className="font-serif font-bold text-[24px]" style={{ color: PRIMARY }}>R$ 79,90<span className="text-sm font-normal">/mês</span></p>
                  <p className="text-[13px]" style={{ color: SALMAO, fontFamily: "'DM Sans', sans-serif" }}>Tudo da Rotina, mais a companhia.</p>
                </div>
                <CardAction plano="mensal" color={PRIMARY} label="Assinar Premium" />
              </div>
              <div className="rounded-2xl border-2 p-4 flex flex-col gap-3 relative shadow-lg" style={{ background: DOURADO_BG, borderColor: DOURADO }}>
                {planoAtual === "anual" ? <SeuPlanoBadge /> : (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white whitespace-nowrap" style={{ backgroundColor: DOURADO }}>
                    Mais vantajoso
                  </span>
                )}
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: DOURADO_DARK }}>Premium Anual</p>
                  <p className="font-serif font-bold text-[24px]" style={{ color: PRIMARY }}>R$ 49,75<span className="text-sm font-normal">/mês</span></p>
                  <p className="text-[13px]" style={{ color: DOURADO_DARK, fontFamily: "'DM Sans', sans-serif" }}>R$ 597 cobrados uma vez por ano · economiza R$ 361,80</p>
                </div>
                <CardAction plano="anual" color={SALMAO} hoverColor={SALMAO_HOVER} label="Assinar Anual" />
              </div>
            </div>
            <div className="text-center mt-5">
              <button
                type="button"
                onClick={() => document.getElementById("planos")?.scrollIntoView({ behavior: "smooth" })}
                className="text-sm underline underline-offset-4 font-medium"
                style={{ color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
              >
                Ver o que cada plano inclui ↓
              </button>
            </div>
          </div>
        </section>

        {/* 2) SUA JORNADA */}
        <section className="bg-background border-b border-border/40">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-2"
              style={{ color: PRIMARY }}
            >
              Sua jornada
            </h2>
            <p
              className="text-center text-sm md:text-base mb-10 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
            >
              Do desconhecido ao equilíbrio, passo a passo.
            </p>

            <div className="relative">
              <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-5 md:gap-3 md:pt-8">
                {/* Trilha pontilhada ondulada — desktop, cruzando o centro dos círculos */}
                <svg
                  aria-hidden
                  className="hidden md:block absolute left-0 right-0 pointer-events-none"
                  style={{ top: "32px", height: "48px" }}
                  viewBox="0 0 1000 48"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 100 24 C 150 2, 250 2, 300 24 S 450 46, 500 24 S 650 2, 700 24 S 850 46, 900 24"
                    fill="none"
                    stroke={SALMAO}
                    strokeOpacity="0.6"
                    strokeWidth="2"
                    strokeDasharray="2 8"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Trilha pontilhada ondulada — mobile, ampla/circular e passando pelo centro dos 5 checkpoints */}
                <svg
                  aria-hidden
                  className="md:hidden absolute inset-x-0 top-0 pointer-events-none"
                  style={{ height: "736px" }}
                  viewBox="0 0 390 736"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M 195 24 C 70 36, 26 98, 54 142 C 76 176, 128 186, 195 196 C 312 214, 368 272, 332 322 C 304 362, 244 360, 195 368 C 76 388, 20 456, 62 506 C 92 542, 148 532, 195 540 C 316 562, 360 626, 314 676 C 286 706, 232 710, 195 712"
                    fill="none"
                    stroke={SALMAO}
                    strokeOpacity="0.85"
                    strokeWidth="3"
                    strokeDasharray="2 10"
                    strokeLinecap="round"
                  />
                </svg>

                {JORNADA.map(({ Icon, titulo, texto, destaque }, i) => (
                  <li
                    key={i}
                    className="relative flex h-[148px] flex-col items-center text-center md:h-auto"
                  >
                    {destaque && (
                      <span
                        className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full text-white"
                        style={{ background: SALMAO, fontFamily: "'DM Sans', sans-serif" }}
                      >
                        Você está aqui
                      </span>
                    )}
                    <div
                      className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center mb-3 border-2"
                      style={{
                        background: destaque ? SALMAO : "#fff",
                        borderColor: destaque ? SALMAO : `${SALMAO}66`,
                        boxShadow: destaque ? `0 6px 18px -6px ${SALMAO}88` : "0 2px 6px -3px rgba(53,47,84,0.25)",
                      }}
                    >
                      <Icon
                        className={destaque ? "w-6 h-6" : "w-5 h-5"}
                        style={{ color: destaque ? "#fff" : SALMAO }}
                        strokeWidth={destaque ? 2.2 : 1.8}
                        {...(destaque ? { fill: "#fff", fillOpacity: 0.15 } : {})}
                      />
                    </div>
                    <p
                      className="font-serif font-bold text-sm md:text-[15px] leading-snug mb-1 max-w-[180px]"
                      style={{ color: PRIMARY }}
                    >
                      {titulo}
                    </p>
                    <p
                      className="text-[12px] md:text-[13px] leading-snug max-w-[200px]"
                      style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
                    >
                      {texto}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </section>


        {/* 3) TUDO COMEÇA PELO SEU RETRATO — painel único compacto */}
        <section style={{ background: SURFACE }}>
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 md:py-8">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-1.5"
              style={{ color: PRIMARY }}
            >
              Tudo começa pelo seu retrato
            </h2>
            <p
              className="text-center text-[13px] md:text-sm mb-4 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
            >
              O teste gratuito desenha seu quadro — e o Portal trabalha em cima dele.
            </p>

            <PreviaPersonalizada
              fallback={
                <>
            <div
              className="relative rounded-2xl border bg-card shadow-sm overflow-hidden max-w-[680px] mx-auto"
              style={{ borderColor: "rgba(53,47,84,0.14)" }}
            >
              <span
                className="absolute top-2 right-2 z-10 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded"
                style={{ background: PRIMARY, color: "#fff", fontFamily: "'DM Sans', sans-serif" }}
              >
                Exemplo
              </span>

              {/* Topo */}
              <div
                className="px-3 md:px-4 py-2 border-b"
                style={{ borderColor: "rgba(53,47,84,0.10)", background: PAPER }}
              >
                <p
                  className="text-[9px] uppercase tracking-wider font-bold mb-0.5"
                  style={{ color: PRIMARY, opacity: 0.55, fontFamily: "'DM Sans', sans-serif" }}
                >
                  Seu perfil clínico
                </p>
                <h3 className="font-serif font-bold text-sm md:text-[15px]" style={{ color: PRIMARY }}>
                  Seu dosha agravado:{" "}
                  <span style={{ color: "#6B8AFF" }}>Vata</span>
                  <span style={{ color: PRIMARY, opacity: 0.4 }}>-</span>
                  <span style={{ color: "#FF7676" }}>Pitta</span>
                </h3>
              </div>

              {/* Corpo: donut+agni | quadro clínico */}
              <div
                className="grid grid-cols-1 md:grid-cols-[180px_1fr] divide-y md:divide-y-0 md:divide-x"
                style={{ borderColor: "rgba(53,47,84,0.10)" }}
              >
                <div className="p-3 flex flex-col items-center">
                  <div className="w-[108px] h-[108px]">
                    <DoshaPieChart vata={42} pitta={28} kapha={16} variant="compact" />
                  </div>
                  <div
                    className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold"
                    style={{ color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
                  >
                    <span style={{ color: "#6B8AFF" }}>V 42</span>
                    <span style={{ opacity: 0.35 }}>·</span>
                    <span style={{ color: "#FF7676" }}>P 28</span>
                    <span style={{ opacity: 0.35 }}>·</span>
                    <span style={{ color: "#4B9E4B" }}>K 16</span>
                  </div>
                  <div
                    className="mt-2 w-full rounded-md border p-2 flex items-start gap-1.5"
                    style={{ background: "hsl(var(--surface-sun))", borderColor: "rgba(53,47,84,0.10)" }}
                  >
                    <Flame className="w-3 h-3 shrink-0 mt-0.5" style={{ color: "#C87E3B" }} />
                    <p className="text-[10px] leading-snug" style={{ color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}>
                      <strong className="font-bold">Agni:</strong> irregular
                    </p>
                  </div>
                </div>

                <div className="p-3">
                  <p
                    className="text-[9px] uppercase tracking-wider font-bold mb-1.5"
                    style={{ color: PRIMARY, opacity: 0.55, fontFamily: "'DM Sans', sans-serif" }}
                  >
                    Quadro clínico
                  </p>
                  <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
                    <ClinicalThermometer doshaScores={exemploScores} variant="compact" />
                  </div>

                </div>
              </div>

              {/* Rodapé */}
              <div
                className="border-t px-3 md:px-4 py-1.5 text-center"
                style={{ borderColor: "rgba(53,47,84,0.10)", background: PAPER }}
              >
                <p
                  className="text-[10px]"
                  style={{ color: PRIMARY, opacity: 0.6, fontFamily: "'DM Sans', sans-serif" }}
                >
                  Exemplo — o seu vem do teste gratuito.
                </p>
              </div>
            </div>

            <div className="text-center mt-5">
              <button
                type="button"
                onClick={() => navigate("/teste-de-dosha")}
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full font-semibold text-sm text-white transition-colors"
                style={{ backgroundColor: SALMAO }}
              >
                Fazer meu teste grátis (5 min)
              </button>
            </div>
                </>
              }
            />

          </div>
        </section>

        {/* 3b) SUA REVISÃO MENSAL */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 md:py-8">
            <p
              className="text-[10px] uppercase tracking-wider font-bold text-center mb-1.5"
              style={{ color: SALMAO, fontFamily: "'DM Sans', sans-serif" }}
            >
              Sua revisão mensal
            </p>
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-1.5"
              style={{ color: PRIMARY }}
            >
              Você vê seu corpo melhorar, mês a mês
            </h2>
            <p
              className="text-center text-[13px] md:text-sm mb-5 max-w-2xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.78, fontFamily: "'DM Sans', sans-serif" }}
            >
              Todo mês a Akasha refaz sua leitura, compara com o mês anterior e ajusta sua rotina — porque seu corpo muda.
            </p>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {/* Esquerda: gráfico de linha V/P/K */}
              <div
                className="relative rounded-2xl border p-4 md:p-5 bg-card shadow-sm"
                style={{ borderColor: "rgba(53,47,84,0.14)" }}
              >
                <span
                  className="absolute top-3 right-3 z-10 text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded"
                  style={{ background: PRIMARY, color: "#fff", fontFamily: "'DM Sans', sans-serif" }}
                >
                  Exemplo
                </span>
                <p
                  className="text-[10px] uppercase tracking-wider font-bold mb-1"
                  style={{ color: PRIMARY, opacity: 0.55, fontFamily: "'DM Sans', sans-serif" }}
                >
                  Evolução dos doshas
                </p>
                <p className="font-serif font-bold text-[15px] mb-3" style={{ color: PRIMARY }}>
                  Vata: 48 → 33 em 4 meses
                </p>
                <div className="h-[140px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={[
                        { mes: "Mês 1", vata: 48, pitta: 24, kapha: 18 },
                        { mes: "Mês 2", vata: 42, pitta: 22, kapha: 19 },
                        { mes: "Mês 3", vata: 37, pitta: 21, kapha: 18 },
                        { mes: "Mês 4", vata: 33, pitta: 20, kapha: 17 },
                      ]}
                      margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                    >
                      <ReferenceLine y={35} stroke="#FCA5A5" strokeDasharray="3 3" strokeOpacity={0.4} />
                      <XAxis
                        dataKey="mes"
                        tick={{ fill: PRIMARY, fontSize: 11, fontWeight: 600 }}
                        stroke="rgba(53,47,84,0.2)"
                      />
                      <YAxis
                        domain={[10, 55]}
                        tick={{ fill: PRIMARY, fontSize: 10, opacity: 0.6 }}
                        stroke="rgba(53,47,84,0.15)"
                        width={28}
                      />
                      <RTooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid rgba(53,47,84,0.15)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                      />
                      <Line
                        type="monotone" dataKey="vata" name="Vata"
                        stroke="#6B8FE8" strokeWidth={3.5}
                        dot={{ r: 4, fill: "#6B8FE8", stroke: "#fff", strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone" dataKey="pitta" name="Pitta"
                        stroke="#F0857F" strokeWidth={2}
                        dot={{ r: 3, fill: "#F0857F", stroke: "#fff", strokeWidth: 1.5 }}
                        isAnimationActive={false}
                      />
                      <Line
                        type="monotone" dataKey="kapha" name="Kapha"
                        stroke="#57BE86" strokeWidth={2}
                        dot={{ r: 3, fill: "#57BE86", stroke: "#fff", strokeWidth: 1.5 }}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div
                  className="mt-2 flex items-center justify-center gap-3 text-[11px] font-semibold"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "#6B8FE8" }} /><span style={{ color: PRIMARY }}>V</span></span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "#F0857F" }} /><span style={{ color: PRIMARY }}>P</span></span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "#57BE86" }} /><span style={{ color: PRIMARY }}>K</span></span>
                </div>
              </div>

              {/* Direita: perguntas + card verde */}
              <div
                className="rounded-2xl border p-4 md:p-5 bg-card shadow-sm flex flex-col"
                style={{ borderColor: "rgba(53,47,84,0.14)" }}
              >
                <p
                  className="text-[10px] uppercase tracking-wider font-bold mb-1"
                  style={{ color: PRIMARY, opacity: 0.55, fontFamily: "'DM Sans', sans-serif" }}
                >
                  O que a revisão te pergunta
                </p>
                <div className="space-y-2 mb-3">
                  {[
                    "Como andou seu sono neste mês? Ainda acorda de madrugada?",
                    "Sua digestão está mais regular do que no mês passado?",
                    "Os gases e o ressecamento que você marcou melhoraram?",
                  ].map((q) => (
                    <div
                      key={q}
                      className="rounded-lg border px-3 py-2 text-[12px] leading-snug"
                      style={{
                        background: PAPER,
                        borderColor: "rgba(53,47,84,0.10)",
                        color: PRIMARY,
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                    >
                      {q}
                    </div>
                  ))}
                </div>
                <div
                  className="mt-auto rounded-lg border p-3 text-[12px] leading-snug"
                  style={{ background: VERDE_BG, borderColor: `${VERDE}55`, color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
                >
                  <p className="font-serif font-bold text-[13px] mb-0.5" style={{ color: VERDE }}>
                    ↓ Seu Vata caiu de 48 para 33
                  </p>
                  <p>De <strong>Adoecido</strong> a <strong>Normal</strong>. Você está no caminho — sua rotina já foi ajustada.</p>
                </div>
              </div>
            </div>

            {/* Chips objetivos */}
            <div className="mt-6 flex flex-col md:flex-row md:items-center gap-3 md:gap-4 justify-center">
              <p
                className="font-serif font-bold text-[13px] text-center md:text-left"
                style={{ color: PRIMARY }}
              >
                Seus objetivos:
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {OBJETIVOS.map((o) => (
                  <span
                    key={o}
                    className="px-2.5 py-1 rounded-full text-[12px] font-semibold border"
                    style={{
                      background: `${SALMAO}15`,
                      color: PRIMARY,
                      borderColor: `${SALMAO}55`,
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    {o}
                  </span>
                ))}
              </div>
              <p
                className="text-[12px] text-center md:text-left"
                style={{ color: PRIMARY, opacity: 0.7, fontFamily: "'DM Sans', sans-serif" }}
              >
                — e o gráfico mostra você chegando lá.
              </p>
            </div>
          </div>
        </section>


        {/* 4) A AKASHA TE ACOMPANHA */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-2"
              style={{ color: PRIMARY }}
            >
              A Akasha te acompanha
            </h2>
            <p
              className="text-center text-sm md:text-base mb-8 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
            >
              Trechos reais de conversas desta semana — só tiramos os nomes.
            </p>

            {(() => {
              const AKASHA_COLOR = "hsl(var(--akasha))";
              const AKASHA_BG = "hsl(var(--akasha) / 0.10)";
              const Person = ({ children }: { children: React.ReactNode }) => (
                <div className="flex justify-end mb-1.5">
                  <div
                    className="max-w-[92%] rounded-2xl rounded-br-sm px-3 py-2 text-[13px] leading-snug shadow-sm"
                    style={{ background: PRIMARY, color: "#fff", fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {children}
                  </div>
                </div>
              );
              const Akasha = ({ children }: { children: React.ReactNode }) => (
                <div className="flex justify-start">
                  <div
                    className="max-w-[94%] rounded-2xl rounded-bl-sm px-3 py-2 text-[13px] leading-snug shadow-sm"
                    style={{ background: AKASHA_BG, color: PRIMARY, fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {children}
                  </div>
                </div>
              );
              const Card = ({ label, children }: { label: string; children: React.ReactNode }) => (
                <div
                  className="rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm border p-4"
                  style={{ background: PAPER, borderColor: "rgba(53,47,84,0.08)" }}
                >
                  <p
                    className="text-[10px] uppercase tracking-wider font-bold mb-3"
                    style={{ color: AKASHA_COLOR, fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {label}
                  </p>
                  {children}
                </div>
              );

              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card label="Ela ensina o cuidado">
                    <Person>
                      Peguei uma gripe com muco e catarro, como devo me tratar?
                    </Person>
                    <Akasha>
                      Água quente ao acordar e ao longo do dia, e chá de gengibre, cominho, louro, erva-doce e canela em dose suave. Se o muco está preso, aquecer e fluidificar. A tosse está seca ou com catarro?
                    </Akasha>
                  </Card>

                  <Card label="Ela pergunta pra acertar">
                    <Person>
                      Indique um chá pra dificuldade de manter o sono. Durmo cedo, mas desperto às 3h.
                    </Person>
                    <Akasha>
                      Às 3h costuma ajudar leite morno com especiarias — metade leite, metade água, um pouco de ghee e um toque de mascavo. Aterra o Vata e favorece sono profundo. Evite chá preto à noite.
                    </Akasha>
                  </Card>

                  <Card label="ELA TE CONHECE">
                    <Person>
                      Na receita do vídeo fala de pimenta rosa e branca. Posso por?
                    </Person>
                    <Akasha>
                      Por mais que tenha receita com pimentas, como seu Vata está muito agravado, e você quer fazer uma panqueca, pega leve na pimenta branca. Pode ficar seco demais. A pimenta rosa pode usar sem medo.
                    </Akasha>
                  </Card>
                </div>
              );
            })()}

            <p
              className="mt-6 text-center text-sm md:text-base max-w-2xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.8, fontFamily: "'DM Sans', sans-serif" }}
            >
              A inteligência do Portal, treinada no acervo completo do professor Edson. Conhece seu dosha, lembra das suas conversas e responde a qualquer hora.
            </p>
          </div>
        </section>

        {/* 4b) QUEM JÁ VIVE ISSO — depoimentos */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 pb-10 md:pb-14">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-2"
              style={{ color: PRIMARY }}
            >
              Quem já vive isso
            </h2>
            <p
              className="text-center text-sm md:text-base mb-8 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
            >
              Relatos reais dos usuários do Portal Ayurveda
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 items-stretch">
              {DEPOIMENTOS.map((d) => (
                <figure
                  key={d.fala}
                  className="h-full rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm border p-4 md:p-5 flex flex-col"
                  style={{ background: PAPER, borderColor: "rgba(53,47,84,0.08)" }}
                >
                  <blockquote
                    className="flex-1 text-[14px] leading-relaxed"
                    style={{ color: PRIMARY, fontFamily: "Georgia, serif", fontStyle: "" }}
                  >
                    {d.fala}
                  </blockquote>
                  <figcaption
                    className="mt-3 pt-3 border-t text-[10px] uppercase tracking-wider font-bold"
                    style={{ borderColor: "rgba(53,47,84,0.08)", color: PRIMARY, opacity: 0.6, fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {d.credencial}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* 5) COMIDA E CONTEÚDO DE VERDADE */}
        <section style={{ background: SURFACE }}>
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-2"
              style={{ color: PRIMARY }}
            >
              Comida e conteúdo de verdade
            </h2>
            <p
              className="text-center text-sm md:text-base mb-8 max-w-xl mx-auto"
              style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
            >
              Receitas com ingredientes do mercado do seu bairro — e um acervo inteiro por trás.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-6">
              {RECEITAS.map((r) => (
                <div
                  key={r.titulo}
                  className="rounded-tl-xl rounded-br-xl rounded-tr-sm rounded-bl-sm overflow-hidden border shadow-sm flex sm:block"
                  style={{ background: PAPER, borderColor: "rgba(53,47,84,0.08)" }}
                >
                  <div className="w-24 shrink-0 sm:w-auto sm:aspect-[4/3] overflow-hidden">
                    <img src={r.url} alt={r.titulo} loading="lazy"
              decoding="async" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 sm:p-3 min-w-0 flex-1">
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-wider font-bold mb-0.5" style={{ color: "#C93F3F" }}>
                      Receita
                    </p>
                    <h3 className="font-serif font-bold text-[15px] sm:text-base leading-tight mb-0.5" style={{ color: PRIMARY }}>
                      {r.titulo}
                    </h3>
                    <p
                      className="text-[11px] sm:text-xs leading-snug line-clamp-2 sm:line-clamp-none"
                      style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
                    >
                      {r.resumo}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* 6) TUDO NUM SÓ LUGAR — biblioteca + Relógio dos Doshas + curso */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14">
            <p
              className="text-[11px] uppercase tracking-wider font-bold text-center mb-2"
              style={{ color: SALMAO, fontFamily: "'DM Sans', sans-serif" }}
            >
              Tudo num só lugar
            </p>
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-8"
              style={{ color: PRIMARY }}
            >
              O acervo inteiro, organizado pra você
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              {/* Esquerda: Relógio dos Doshas */}
              <a
                href="/biblioteca/horarios"
                className="rounded-2xl border p-5 bg-card shadow-sm flex flex-col items-center text-center transition-shadow hover:shadow-md"
                style={{ borderColor: "rgba(53,47,84,0.14)" }}
              >
                <div className="w-[190px] px-5 py-2">
                  <DoshaClock variant="neutral" compact hideCenter hiddenMarkers={["00h", "12h"]} />
                </div>


                <p className="font-serif font-bold text-[15px] mt-4" style={{ color: PRIMARY }}>
                  O Relógio dos Doshas
                </p>
                <p
                  className="text-[12px] leading-snug mt-1 max-w-xs"
                  style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}
                >
                  Os horários do seu corpo: quando comer, mover e descansar.
                </p>
              </a>

              {/* Direita: 3 blocos */}
              <div className="flex flex-col gap-3">
                <div
                  className="rounded-xl border p-3.5 flex items-start gap-3"
                  style={{ background: "#fff", borderColor: "rgba(53,47,84,0.10)" }}
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: `${SALMAO}22` }}>
                    <VideoIcon className="w-4 h-4" style={{ color: SALMAO }} strokeWidth={1.9} />
                  </div>
                  <div>
                    <p className="font-serif font-bold text-sm leading-tight mb-0.5" style={{ color: PRIMARY }}>
                      900+ aulas do professor
                    </p>
                    <p className="text-xs leading-snug" style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}>
                      Acervo completo organizado por tema e por dosha.
                    </p>
                  </div>
                </div>

                <div
                  className="rounded-xl border p-3.5 flex items-start gap-3"
                  style={{ background: "#fff", borderColor: "rgba(53,47,84,0.10)" }}
                >
                  <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: `${SALMAO}22` }}>
                    <Library className="w-4 h-4" style={{ color: SALMAO }} strokeWidth={1.9} />
                  </div>
                  <div>
                    <p className="font-serif font-bold text-sm leading-tight mb-0.5" style={{ color: PRIMARY }}>
                      Artigos por dosha
                    </p>
                    <p className="text-xs leading-snug" style={{ color: PRIMARY, opacity: 0.75, fontFamily: "'DM Sans', sans-serif" }}>
                      Guias práticos aplicados ao seu quadro.
                    </p>
                  </div>
                </div>

                {/* Bloco destacado do curso */}
                <div
                  className="rounded-xl border-2 p-3.5 flex items-start gap-3 relative"
                  style={{ background: DOURADO_BG, borderColor: DOURADO }}
                >
                  {cursoRotinas?.capa_url ? (
                    <img
                      src={cursoRotinas.capa_url}
                      alt=""
                      aria-hidden
                      loading="lazy"
              decoding="async"
                      className="w-16 h-16 object-cover rounded-lg shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg shrink-0 flex items-center justify-center" style={{ background: "#fff" }}>
                      <Gift className="w-6 h-6" style={{ color: DOURADO }} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-wider font-bold mb-0.5" style={{ color: DOURADO_DARK, fontFamily: "'DM Sans', sans-serif" }}>
                      Curso incluso no plano anual
                    </p>
                    <p className="font-serif font-bold text-sm leading-tight mb-1" style={{ color: PRIMARY }}>
                      {cursoRotinas?.titulo ?? "Rotinas Diárias do Ayurveda"}
                    </p>
                    <p className="text-xs leading-snug" style={{ color: PRIMARY, opacity: 0.8, fontFamily: "'DM Sans', sans-serif" }}>
                      As videoaulas do professor sobre os hábitos que sustentam sua saúde · 11 aulas.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* 7) NÚMEROS */}
        <section style={{ background: PRIMARY }}>
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 md:py-7">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              {NUMEROS.map((n) => (
                <p
                  key={n}
                  className="text-white text-sm md:text-[15px] font-medium leading-snug"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  {n}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* 8) ESCOLHA SEU PLANO */}
        <section id="planos" style={{ background: SURFACE, scrollMarginTop: "calc(var(--cb-faixa, 0px) + 64px)" }}>
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-12 md:py-16">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-10"
              style={{ color: PRIMARY }}
            >
              O que cada plano inclui
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[auto_auto_auto_auto_auto_1fr] gap-4 md:gap-5 items-stretch">
              {/* CARD 1 — MINHA ROTINA */}
              <div className={cardBase} style={{ background: VERDE_BG, borderColor: `${VERDE}55` }}>
                <div className="flex items-center justify-between">
                  {planoAtual === "rotina" && <SeuPlanoBadge />}
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: VERDE }}>
                    Minha Rotina
                  </p>
                  <PortalMark size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-[20px] mb-1" style={{ color: PRIMARY }}>
                    Sua semana pronta
                  </h3>
                  <p className="font-serif font-bold text-[26px] mb-1" style={{ color: PRIMARY }}>
                    R$ 30<span className="text-sm font-normal">/mês</span>
                  </p>
                  <p className="text-[13px]" style={{ color: VERDE, fontFamily: "'DM Sans', sans-serif" }}>
                    Menos de R$1 por dia.
                  </p>

                </div>
                <BaseBloco plano="rotina" cor={VERDE} />
                <FaixaAkasha plano="rotina" cor={VERDE} />
                <PlanoBloco plano="rotina" cor={VERDE} />
                <CardAction plano="rotina" color={VERDE} label="Começar minha rotina" />
              </div>

              {/* CARD 2 — PREMIUM MENSAL */}
              <div className={cardBase} style={{ background: `${SALMAO}12`, borderColor: SALMAO }}>
                <div className="flex items-center justify-between">
                  {planoAtual === "mensal" && <SeuPlanoBadge />}
                  <p className="text-[11px] uppercase tracking-wider font-bold inline-flex items-center gap-1.5" style={{ color: SALMAO }}>
                    <Sparkles className="w-3.5 h-3.5" /> Premium
                  </p>
                  <PortalMark size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-[20px] mb-1" style={{ color: PRIMARY }}>
                    Tudo do Portal
                  </h3>
                  <p className="font-serif font-bold text-[26px] mb-1" style={{ color: PRIMARY }}>
                    R$ 79,90<span className="text-sm font-normal">/mês</span>
                  </p>
                  <p className="text-[13px]" style={{ color: SALMAO, fontFamily: "'DM Sans', sans-serif" }}>
                    Tudo da Rotina, mais a companhia.
                  </p>
                </div>
                <BaseBloco plano="mensal" cor={SALMAO} />
                <FaixaAkasha plano="mensal" cor={SALMAO} />
                <PlanoBloco plano="mensal" cor={SALMAO} />
                <CardAction
                  plano="mensal"
                  color={SALMAO}
                  hoverColor={SALMAO_HOVER}
                  label="Assinar Premium"
                  topo={
                    <button
                      type="button"
                      onClick={() =>
                        document.getElementById("plano-anual")?.scrollIntoView({ behavior: "smooth", block: "center" })
                      }
                      className="mb-2 w-full text-[12.5px] underline underline-offset-4 text-center"
                      style={{ color: DOURADO_DARK, fontFamily: "'DM Sans', sans-serif" }}
                    >
                      ou R$ 49,75/mês assinando o ano →
                    </button>
                  }
                />

              </div>

              {/* CARD 3 — PREMIUM ANUAL */}
              <div id="plano-anual" className={cardBase + " shadow-xl scroll-mt-24"} style={{ background: DOURADO_BG, borderColor: DOURADO }}>
                <div className="flex items-center justify-between">
                  {planoAtual === "anual" ? (
                    <SeuPlanoBadge />
                  ) : (
                    <span
                      className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white whitespace-nowrap"
                      style={{ backgroundColor: DOURADO }}
                    >
                      Mais vantajoso
                    </span>
                  )}
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: DOURADO_DARK }}>
                    Premium Anual
                  </p>
                  <PortalMark size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-[20px] mb-1" style={{ color: PRIMARY }}>
                    Um ano inteiro
                  </h3>
                  <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                    <span
                      className="text-sm line-through order-1"
                      style={{ color: CINZA_ROTULO, fontFamily: "'DM Sans', sans-serif" }}
                    >
                      R$ 79,90
                    </span>
                    <p className="font-serif font-bold text-[26px] order-2" style={{ color: PRIMARY }}>
                      R$ 49,75<span className="text-sm font-normal">/mês</span>
                    </p>
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider order-3"
                      style={{ background: DOURADO, color: "#fff" }}
                    >
                      <BadgePercent className="w-3 h-3" /> 38% off
                    </span>
                  </div>
                  <p className="text-[13px]" style={{ color: DOURADO_DARK, fontFamily: "'DM Sans', sans-serif" }}>
                    Menos de R$1,70 por dia.
                  </p>
                </div>
                <BaseBloco plano="anual" cor={DOURADO_DARK} />
                <FaixaAkasha plano="anual" cor={DOURADO_DARK} />
                <PlanoBloco plano="anual" cor={DOURADO_DARK} />
                <CardAction
                  plano="anual"
                  color={DOURADO}
                  label="Assinar Anual"
                  topo={
                    <p
                      className="mb-2 text-[12.5px] leading-snug text-center"
                      style={{ color: DOURADO_DARK, fontFamily: "'DM Sans', sans-serif" }}
                    >
                      R$ 597 cobrados uma vez por ano · você economiza R$ 361,80
                    </p>
                  }
                />

              </div>
              {/* CARD 0 — BÁSICO (GRÁTIS) */}
              <div className={cardBase} style={{ background: "#fff", borderColor: "rgba(53,47,84,0.16)" }}>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-wider font-bold" style={{ color: CINZA_ROTULO }}>
                    Básico
                  </p>
                  <PortalMark size={22} />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-[20px] mb-1" style={{ color: PRIMARY }}>
                    Descobrindo meu Dosha
                  </h3>
                  <p className="font-serif font-bold text-[26px] mb-1" style={{ color: PRIMARY }}>
                    R$ 0
                  </p>
                  <p className="text-[13px]" style={{ color: CINZA_ROTULO, fontFamily: "'DM Sans', sans-serif" }}>
                    Sempre grátis.
                  </p>

                </div>
                <BaseBloco plano="basico" cor={CINZA_ROTULO} />
                <FaixaAkasha plano="basico" cor={CINZA_ROTULO} />
                <PlanoBloco plano="basico" cor={CINZA_ROTULO} />
                <AcaoBasico />
              </div>

            </div>

          </div>
        </section>

        {/* QUEM TE GUIA — depois do preço, antes do FAQ */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 md:py-14">
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-6 md:gap-10 items-center">
              <div className="mx-auto md:mx-0">
                <div
                  className="w-36 h-36 md:w-44 md:h-44 rounded-full overflow-hidden shadow-md border-4"
                  style={{ borderColor: `${SALMAO}33` }}
                >
                  <img
                    src={PROFESSOR_PHOTO}
                    alt="Professor Edson Osorio"
                    loading="lazy"
              decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="text-center md:text-left">
                <p className="text-[11px] uppercase tracking-wider font-bold mb-1.5" style={{ color: SALMAO }}>
                  Quem te guia
                </p>
                <h2 className="font-serif font-bold text-2xl md:text-[28px] mb-2" style={{ color: PRIMARY }}>
                  Edson Osorio
                </h2>
                <p
                  className="text-sm md:text-base leading-relaxed"
                  style={{ color: PRIMARY, opacity: 0.85, fontFamily: "'DM Sans', sans-serif" }}
                >
                  Terapeuta Ayurveda com 15 anos de consultório e 13 de sala de aula. Professor na pós-graduação da Santa Casa de São Paulo e em cursos de formação e especialização — clínica, diagnóstico, formulação e nutrição ayurvédica. Fundador do Portal Ayurveda e da Samkhya. Tudo o que está no Portal nasce do que funciona na clínica dele, adaptado ao Brasil.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9) PERGUNTAS COMUNS */}
        <section className="bg-background">
          <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-12 md:py-16">
            <h2
              className="font-serif font-bold text-2xl md:text-[28px] text-center mb-8"
              style={{ color: PRIMARY }}
            >
              Perguntas comuns
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-x-4 md:gap-y-2 items-start">
              {FAQ.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={i}
                    className="bg-card border border-border rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center gap-3 p-4 text-left"
                      aria-expanded={isOpen}
                    >
                      <h3
                        className="flex-1 font-serif font-bold text-sm md:text-base leading-snug"
                        style={{ color: PRIMARY }}
                      >
                        {item.q}
                      </h3>
                      <ChevronDown
                        className="shrink-0 h-4 w-4 transition-transform duration-300"
                        style={{
                          color: PRIMARY,
                          opacity: 0.6,
                          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      />
                    </button>
                    {isOpen && (
                      <p
                        className="px-4 pb-4 text-sm leading-relaxed"
                        style={{ color: PRIMARY, opacity: 0.85, fontFamily: "'DM Sans', sans-serif" }}
                      >
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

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
