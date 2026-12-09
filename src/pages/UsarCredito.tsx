import { getAtribuicao } from "@/lib/atribuicao";
import "@/components/samkhya/samkhya-fonts.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lojaSupabase } from "@/integrations/supabase/loja-client";
import { useUser } from "@/contexts/UserContext";
import { useFreteGratisConfig } from "@/hooks/useFreteGratisConfig";
import { brl, prazoAcesso, useMeuCashback } from "@/lib/cashBlack";
import { prepararPedidoSamkhya, totaisCreditoSamkhya, type ResgateSamkhya } from "@/lib/creditoSamkhya";
import { samkhyaTokens as t } from "@/components/samkhya/tokens";
import { cartoesAssinatura, dataBR, linhaAssinatura, NOME_PLANO, somarMeses, totalPlano, type PlanoCredito, type StatusAssinatura } from "@/lib/creditoAssinatura";
import { cancelarReserva, buscarReservas, RESERVAS_KEY, useMinhasReservas, venceEm } from "@/lib/reservasCurso";
import ComoFuncionaCredito from "@/components/cashblack/ComoFuncionaCredito";
import { textoCreditoCurso, useCursoRetorno } from "@/lib/creditoCursoAvisos";
import { useCart } from "@/contexts/CartContext";
import { CARRINHO_CREDITO_KEY, cabemPrimeiro, cpfValido, faltaEntregaCredito, faltaParaContinuar, marcarDoCarrinho, type ItemCarrinhoCredito } from "@/lib/creditoAjuda";
import KitEscolhas, { escolhasPadrao, rotuloEscolhas, type EscolhaGrupo } from "@/components/samkhya/KitEscolhas";

type CursoCredito = { id: string; slug: string; titulo: string; capa_url: string | null; preco: number | null; acesso_meses: number | null; acesso_ate: string | null };
type ItemLoja = { slug: string; nome: string; imagem_url: string | null; preco: number; peso: number; tipo: "produto" | "kit" };
type Escolha = { qtd: number; key?: string; noCarrinho?: number; escolhas?: Record<string, number>; grupos?: EscolhaGrupo[] };
type Frete = { id: string | number; nome: string; empresa?: string; preco: number; prazo_dias: number; frete_gratis?: boolean };
type End = { cep: string; logradouro: string; numero: string; complemento: string; bairro: string; cidade: string; estado: string };

const EXCLUIDO = "mentoria-para-terapeutas";
const GUARDADO = "Seu crédito fica guardado até 31/05/2027.";
type ItemLiberado = { titulo: string; ate?: string | null; volta?: string | null; cancelaNoFim?: boolean; slug?: string; sub?: string };
const so = (s: string) => s.replace(/\D/g, "");
const msgErro = (e: unknown) => (e && typeof e === "object" && "message" in e ? String((e as { message: string }).message) : "Não foi possível usar o crédito.");

const UsarCredito = () => {
  const { user, isAnonymous, loading, profile, refreshProfile } = useUser();
  const logado = !!user && !isAnonymous;
  const [params, setParams] = useSearchParams();
  const [retornoCompra] = useState(() => ({ compra: params.get("compra") ?? "", slug: params.get("curso") ?? "" }));
  const cursoRetorno = useCursoRetorno(retornoCompra.compra, retornoCompra.slug, logado ? user?.id : undefined);
  const { data: reservas } = useMinhasReservas(logado);
  useEffect(() => {
    if (!params.has("compra")) return;
    const novos = new URLSearchParams(params);
    novos.delete("compra");
    setParams(novos, { replace: true });
  }, [params, setParams]);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: saldo } = useMeuCashback(logado);
  const { data: freteConfig } = useFreteGratisConfig();
  const [aba, setAba] = useState<"portal" | "samkhya">(() => (params.get("aba") === "samkhya" ? "samkhya" : "portal"));
  const [escolhidos, setEscolhidos] = useState<string[]>([]);
  const [plano, setPlano] = useState<PlanoCredito | null>(null);
  const [meses, setMeses] = useState<Record<PlanoCredito, number>>({ rotina: 1, mensal: 1, anual: 12 });
  const [loja, setLoja] = useState<Record<string, Escolha>>({});
  const [carrinhoPronto, setCarrinhoPronto] = useState<string | null>(null);
  const entradaCarrinho = params.toString();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pagandoCurso, setPagandoCurso] = useState<string | null>(null);
  const [liberados, setLiberados] = useState<{ itens: ItemLiberado[]; sobra: number } | null>(null);
  const [cepErro, setCepErro] = useState<string | null>(null);
  const cepMudou = useRef(false);
  const [perguntaPix, setPerguntaPix] = useState(false);
  const [end, setEnd] = useState<End>({ cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "" });
  const [trocando, setTrocando] = useState(false);
  const [fretes, setFretes] = useState<Frete[]>([]);
  const [freteId, setFreteId] = useState("");
  const [calculando, setCalculando] = useState(false);
  const [erroFrete, setErroFrete] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [receb, setReceb] = useState({ nome: "", cpf: "", whats: "" });
  const [perfilVazio, setPerfilVazio] = useState({ nome_completo: true, cpf: true, telefone: true });
  const { atualizarQuantidade, removerItem } = useCart();

  const { data: statusRaw } = useQuery({
    queryKey: ["meu_status_assinatura", user?.id],
    enabled: logado,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("meu_status_assinatura");
      if (error) return null;
      return data as unknown as StatusAssinatura;
    },
  });
  const status = statusRaw && !Array.isArray(statusRaw) && typeof statusRaw === "object" ? (statusRaw as StatusAssinatura) : null;
  const cartoes = cartoesAssinatura(status, meses);
  const linhaAssin = linhaAssinatura(status);

  const { data: cursos } = useQuery({
    queryKey: ["usar_credito_cursos", user?.id],
    enabled: logado,
    queryFn: async () => {
      if (!user) return [];
      const [{ data: cs }, { data: mats }, precosUsuario] = await Promise.all([
        supabase.from("cursos").select("id,slug,titulo,capa_url,preco,acesso_meses,acesso_ate").eq("ativo", true).neq("slug", EXCLUIDO).order("ordem"),
        supabase.from("curso_matriculas").select("curso_id,expira_em,status").eq("user_id", user.id),
        Promise.resolve(supabase.rpc("meus_precos_cursos" as never)).catch(() => ({ data: null, error: true })),
      ]);
      const precos = !precosUsuario.error && precosUsuario.data && typeof precosUsuario.data === "object" && !Array.isArray(precosUsuario.data)
        ? precosUsuario.data as Record<string, unknown>
        : {};
      const agora = Date.now();
      const tem = new Set((mats ?? []).filter((m) => m.status === "ativa" && (!m.expira_em || new Date(m.expira_em).getTime() > agora)).map((m) => m.curso_id));
      return ((cs ?? []) as CursoCredito[]).filter((c) => !tem.has(c.id)).map((c) => {
        const preco = precos[c.id];
        return { ...c, preco: typeof preco === "number" && Number.isFinite(preco) && preco >= 0 ? preco : c.preco };
      });
    },
  });

  const ambos = Number(saldo?.samkhya_e_portal) || 0;
  const temSamkhya = ambos > 0;

  const { data: itensLoja } = useQuery({
    queryKey: ["usar_credito_loja"],
    enabled: logado && temSamkhya,
    queryFn: async (): Promise<ItemLoja[]> => {
      const [{ data: ps }, { data: ks }] = await Promise.all([
        lojaSupabase.from("produtos").select("*").eq("ativo", true).order("ordem_exibicao", { ascending: true, nullsFirst: false }),
        lojaSupabase.from("kits").select("*").eq("ativo", true).order("ordem_exibicao", { ascending: true, nullsFirst: false }),
      ]);
      type Row = { slug: string; nome_display?: string; nome?: string; imagem_url: string | null; preco_normal: number; peso_gramas?: number | null; so_no_kit?: boolean | null };
      return [
        ...((ks ?? []) as unknown as Row[]).map((k) => ({ slug: k.slug, nome: k.nome ?? k.slug, imagem_url: k.imagem_url, preco: Number(k.preco_normal), peso: Number(k.peso_gramas || 300), tipo: "kit" as const })),
        ...((ps ?? []) as unknown as Row[]).filter((p) => !p.so_no_kit).map((p) => ({ slug: p.slug, nome: p.nome_display ?? p.slug, imagem_url: p.imagem_url, preco: Number(p.preco_normal), peso: Number(p.peso_gramas || 300), tipo: "produto" as const })),
      ];
    },
  });

  // Endereço salvo no perfil
  useEffect(() => {
    if (!logado) return;
    supabase.from("user_profiles").select("endereco,nome_completo,cpf,telefone").eq("id", user!.id).maybeSingle().then(({ data }) => {
      setReceb({ nome: data?.nome_completo ?? "", cpf: data?.cpf ?? "", whats: data?.telefone ?? "" });
      setPerfilVazio({ nome_completo: !data?.nome_completo?.trim(), cpf: !so(data?.cpf ?? ""), telefone: !so(data?.telefone ?? "") });
      const e = (data?.endereco ?? {}) as Record<string, string | undefined>;
      setEnd({ cep: e.cep ?? "", logradouro: e.rua ?? e.logradouro ?? "", numero: e.numero ?? "", complemento: e.complemento ?? "", bairro: e.bairro ?? "", cidade: e.cidade ?? "", estado: e.uf ?? e.estado ?? "" });
      if (!so(e.cep ?? "")) setTrocando(true);
    });
  }, [logado, user?.id]);

  // ?curso=slug1,slug2 já chega escolhido, quando o crédito cobre o preço do curso
  const cursoMarcado = useRef("");
  useEffect(() => {
    if (!cursos || !saldo) return;
    const ap = (params.get("curso") ?? "").trim();
    if (!ap || cursoMarcado.current === ap) return;
    cursoMarcado.current = ap;
    const slugs = ap.split(",").map((s) => s.trim()).filter(Boolean);
    const tem = Number(saldo?.total) || 0;
    const casa = (slug: string, a: string) => slug === a || slug.startsWith(`${a}-`);
    setEscolhidos(cursos.filter((c) => slugs.some((a) => casa(c.slug, a)) && Number(c.preco || 0) <= tem).map((c) => c.id));
  }, [cursos, saldo]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = Number(saldo?.total) || 0;

  // ?do=carrinho: marca os itens do carrinho que cabem no crédito, na ordem do carrinho
  useEffect(() => {
    if (params.get("do") !== "carrinho" || !itensLoja || !saldo) return;
    let lista: ItemCarrinhoCredito[] = [];
    try { lista = JSON.parse(sessionStorage.getItem(CARRINHO_CREDITO_KEY) ?? "[]"); } catch { lista = []; }
    sessionStorage.removeItem(CARRINHO_CREDITO_KEY);
    if (!lista.length) { setCarrinhoPronto(entradaCarrinho); return; }
    const precos = Object.fromEntries(itensLoja.map((i) => [i.slug, i.preco]));
    const marcados = marcarDoCarrinho(lista, precos, Math.min(ambos, total));
    setAba("samkhya");
    (async () => {
      const novo: Record<string, Escolha> = {};
      for (const [slug, m] of Object.entries(marcados)) {
        let grupos: EscolhaGrupo[] | undefined;
        if (itensLoja.find((i) => i.slug === slug)?.tipo === "kit") {
          const { data } = await supabase.rpc("kit_detalhe" as never, { p_slug: slug } as never);
          const k = (Array.isArray(data) ? (data as unknown[])[0] : data) as { escolhas?: EscolhaGrupo[] } | null;
          if (k?.escolhas?.length) grupos = k.escolhas;
        }
        novo[slug] = { qtd: m.qtd, key: m.key, noCarrinho: lista.find((c) => c.key === m.key)?.quantidade, grupos, escolhas: m.escolhas ?? (grupos ? escolhasPadrao(grupos) : undefined) };
      }
      setLoja(novo);
      setCarrinhoPronto(entradaCarrinho);
    })();
  }, [itensLoja, saldo, params.get("t")]); // eslint-disable-line react-hooks/exhaustive-deps
  const lista = cursos ?? [];
  const escolhidosCursos = useMemo(() => lista.filter((c) => escolhidos.includes(c.id)), [lista, escolhidos]);
  const itensEscolhidos = useMemo(() => (itensLoja ?? []).filter((i) => loja[i.slug]).map((i) => ({ ...i, ...loja[i.slug] })), [itensLoja, loja]);
  const gastoLoja = itensEscolhidos.reduce((s, i) => s + i.preco * i.qtd, 0);
  const gastoPortal = escolhidosCursos.reduce((s, c) => s + Number(c.preco || 0), 0) + (plano ? totalPlano(plano, meses[plano]) : 0);
  const sobra = total - gastoPortal - gastoLoja;
  const restaLoja = Math.min(ambos - gastoLoja, sobra);
  const frete = fretes.find((f) => String(f.id) === freteId) ?? null;
  const { freteCoberto, totalAPagar } = totaisCreditoSamkhya(ambos, gastoLoja, frete?.preco ?? 0);
  const cepOk = so(end.cep).length === 8;
  const precosPossiveis = [
    ...cartoes.filter((c) => c.ligado).map((c) => totalPlano(c.plano, c.plano === "anual" ? 12 : 1)),
    ...lista.map((c) => Number(c.preco || 0)),
    ...(temSamkhya ? (itensLoja ?? []).map((i) => (i.preco <= ambos ? i.preco : Infinity)) : []),
  ];
  const naoCobreNada = !!saldo && precosPossiveis.length > 0 && precosPossiveis.every((v) => v > total);
  const valorLeva = gastoPortal + gastoLoja + freteCoberto;

  // Frete, do mesmo jeito do carrinho da Samkhya
  const chaveFrete = JSON.stringify([so(end.cep), itensEscolhidos.map((i) => [i.slug, i.qtd, i.escolhas])]);
  useEffect(() => {
    setFretes([]); setFreteId(""); setErroFrete(false);
    if (!cepOk || !itensEscolhidos.length) return;
    let cancel = false;
    const id = window.setTimeout(async () => {
      setCalculando(true);
      try {
        const { data, error } = await supabase.functions.invoke("calcular-frete", {
          body: {
            cep_destino: so(end.cep),
            frete_gratis_cupom: false,
            itens: itensEscolhidos.map((i) => ({ slug: i.slug, tipo: i.tipo, quantidade: i.qtd, peso_gramas: i.peso, preco_unitario: i.preco, ...(i.escolhas ? { escolhas: i.escolhas } : {}) })),
          },
        });
        if (error) throw error;
        let ops = (data?.opcoes || data?.fretes || data || []) as Frete[];
        if (!Array.isArray(ops)) ops = [];
        if (ops.length && (freteConfig?.frete_gratis_ativo ?? true) && gastoLoja >= (freteConfig?.frete_gratis_minimo ?? 350)) {
          const prazo = ops.reduce((m, o) => Math.max(m, o.prazo_dias || 0), 0) || 7;
          ops = [{ id: "gratis", nome: "Samkhya Frete Grátis", empresa: "Samkhya", preco: 0, prazo_dias: prazo, frete_gratis: true }];
        }
        if (cancel) return;
        setFretes(ops);
        if (!ops.length) setErroFrete(true);
        if (ops[0]) setFreteId(String(ops[0].id));
      } catch {
        if (!cancel) { setFretes([]); setErroFrete(true); }
      } finally {
        if (!cancel) setCalculando(false);
      }
    }, 500);
    return () => { cancel = true; window.clearTimeout(id); };
  }, [chaveFrete, tentativa]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const c = so(end.cep);
    if (c.length !== 8) { setCepErro(null); return; }
    let cancelado = false;
    const aviso = "Não conseguimos encontrar esse CEP automaticamente. Preencha rua, bairro, cidade e estado manualmente.";
    (async () => {
      try {
        const r = await fetch(`https://viacep.com.br/ws/${c}/json/`);
        const d = await r.json();
        if (cancelado) return;
        if (d.erro) { setCepErro(aviso); return; }
        setCepErro(null);
        if (cepMudou.current) {
          cepMudou.current = false;
          setEnd((prev) => ({ ...prev, logradouro: d.logradouro || "", bairro: d.bairro || "", cidade: d.localidade || "", estado: d.uf || "", numero: "", complemento: "" }));
        } else {
          setEnd((prev) => ({ ...prev, logradouro: prev.logradouro || d.logradouro || "", bairro: prev.bairro || d.bairro || "", cidade: d.localidade || prev.cidade, estado: d.uf || prev.estado }));
        }
      } catch { if (!cancelado) setCepErro(aviso); }
    })();
    return () => { cancelado = true; };
  }, [end.cep]);

  useEffect(() => {
    if (params.get("do") !== "carrinho" && params.get("aba") !== "samkhya") return;
    if (loading || !logado || !saldo || total <= 0 || !itensLoja) return;
    if (params.get("do") === "carrinho" && carrinhoPronto !== entradaCarrinho) return;
    let quadro = window.requestAnimationFrame(() => {
      quadro = window.requestAnimationFrame(() => {
        document.getElementById("abas-credito")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    return () => window.cancelAnimationFrame(quadro);
  }, [entradaCarrinho, loading, logado, !!saldo, total > 0, !!itensLoja, carrinhoPronto]); // eslint-disable-line react-hooks/exhaustive-deps

  // Barra fixa na base: o botão flutuante da Akasha sobe para não cobrir o botão da barra
  const barraRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const medir = () => {
      const h = barraRef.current?.getBoundingClientRect().height ?? 0;
      if (h > 0) {
        document.body.style.setProperty("--barra-credito-altura", `${Math.round(h)}px`);
        document.body.classList.add("com-barra-credito");
      } else {
        document.body.style.removeProperty("--barra-credito-altura");
        document.body.classList.remove("com-barra-credito");
      }
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (barraRef.current) ro.observe(barraRef.current);
    return () => {
      ro.disconnect();
      document.body.style.removeProperty("--barra-credito-altura");
      document.body.classList.remove("com-barra-credito");
    };
  }, [valorLeva > 0]);

  if (!loading && !logado) return <Navigate to={`/entrar?redirect=${encodeURIComponent("/usar-credito" + (params.toString() ? `?${params}` : ""))}`} replace />;

  const escolherLoja = async (i: ItemLoja) => {
    if (loja[i.slug]) { setLoja(({ [i.slug]: _, ...r }) => r); return; }
    let grupos: EscolhaGrupo[] | undefined;
    if (i.tipo === "kit") {
      const { data } = await supabase.rpc("kit_detalhe" as never, { p_slug: i.slug } as never);
      const k = (Array.isArray(data) ? (data as unknown[])[0] : data) as { escolhas?: EscolhaGrupo[] } | null;
      if (k?.escolhas?.length) grupos = k.escolhas;
    }
    setLoja((l) => ({ ...l, [i.slug]: { qtd: 1, grupos, escolhas: grupos ? escolhasPadrao(grupos) : undefined } }));
  };

  const atualizarSaldo = async () => {
    await qc.invalidateQueries({ queryKey: ["meu_cashback"] });
    qc.invalidateQueries({ queryKey: ["usar_credito_cursos"] });
  };

  const usar = async () => {
    setEnviando(true); setErro(null);
    const feitos: ItemLiberado[] = [];
    const sobraFinal = sobra - freteCoberto;
    const fim = () => setLiberados({ itens: feitos, sobra: Math.max(0, sobraFinal) });
    try {
      if (escolhidosCursos.length) {
        const { data, error } = await supabase.rpc("cashback_usar_cursos", { p_curso_ids: escolhidosCursos.map((c) => c.id) });
        if (error) { setErro(msgErro(error)); return; }
        const ret = (data ?? {}) as { cursos?: { curso_id?: string; id?: string; acesso_ate?: string | null; expira_em?: string | null }[] };
        for (const c of escolhidosCursos) {
          const r = (ret.cursos ?? []).find((x) => (x.curso_id ?? x.id) === c.id);
          const ate = r?.acesso_ate ?? r?.expira_em ?? null;
          feitos.push({ titulo: c.titulo, slug: c.slug, ate, sub: ate ? undefined : prazoAcesso(c.acesso_meses, c.acesso_ate) });
        }
        setEscolhidos([]);
      }
      if (plano) {
        const m = plano === "anual" ? 12 : meses[plano];
        const { data, error } = await supabase.rpc("cashback_usar_assinatura" as never, { p_plano: plano, p_meses: m } as never);
        if (error) {
          setErro(msgErro(error));
          if (feitos.length) fim();
          return;
        }
        const d = (data ?? {}) as { acesso_ate?: string; cartao_pausado?: boolean; cartao_cancelado_no_fim?: boolean };
        const pago = status?.pago_ate ? new Date(status.pago_ate.length === 10 ? status.pago_ate + "T12:00:00" : status.pago_ate) : new Date();
        feitos.push({
          titulo: `${NOME_PLANO[plano]} · ${m} ${m === 1 ? "mês" : "meses"}`,
          ate: d.acesso_ate ?? null,
          volta: d.cartao_pausado ? dataBR(somarMeses(pago, m)) : null,
          cancelaNoFim: !!d.cartao_cancelado_no_fim,
        });
        setPlano(null); refreshProfile?.();
        qc.invalidateQueries({ queryKey: ["meu_status_assinatura"] });
      }
      if (itensEscolhidos.length) {
        const vazios: Record<string, string> = {};
        if (perfilVazio.nome_completo) vazios.nome_completo = receb.nome.trim();
        if (perfilVazio.cpf) vazios.cpf = so(receb.cpf);
        if (perfilVazio.telefone) vazios.telefone = so(receb.whats);
        if (Object.keys(vazios).length) {
          try { await supabase.from("user_profiles").update(vazios as never).eq("id", user!.id); } catch { /* segue com os dados digitados */ }
        }
        const { data, error } = await supabase.rpc("cashback_resgatar_samkhya", {
          p_itens: itensEscolhidos.map((i) => ({ slug: i.slug, quantidade: i.qtd, ...(i.escolhas ? { escolhas: i.escolhas } : {}) })),
          p_comprador: { nome: receb.nome.trim(), telefone: so(receb.whats), cpf: so(receb.cpf) },
          p_endereco: { ...end, cep: so(end.cep) },
          p_frete: { preco: frete!.preco, nome: frete!.nome, id: /^\d+$/.test(String(frete!.id)) ? Number(frete!.id) : null, prazo_dias: frete!.prazo_dias },
        } as never);
        if (error) {
          setErro(msgErro(error));
          if (feitos.length) fim();
          return;
        }
        const r = data as unknown as ResgateSamkhya;
        for (const i of itensEscolhidos) {
          if (!i.key) continue;
          const resta = (i.noCarrinho ?? i.qtd) - i.qtd;
          if (resta > 0) atualizarQuantidade(i.key, resta); else removerItem(i.key);
        }
        const destino = await prepararPedidoSamkhya(r, async (pedidoId) => {
          try { await supabase.functions.invoke("create-pix-pagamento", { body: { renovar_pedido_id: pedidoId } }); } catch { /* a página do pedido oferece "Gerar código Pix" */ }
        });
        await atualizarSaldo();
        navigate(destino);
        return;
      }
      fim();
    } finally {
      setEnviando(false);
      atualizarSaldo();
    }
  };

  const QuadroSaldo = (
    <div className="rounded-2xl px-5 py-3" style={{ background: t.roxoDark, color: t.footerTexto }}>
      <div className="text-xs">Seu crédito</div>
      <div className="font-serif text-2xl font-bold">{brl(total)}</div>
    </div>
  );
  const QuadroSaldoTopo = (
    <div className="mt-4 rounded-2xl p-5" style={{ background: t.roxoDark, color: t.footerTexto }}>
      <div className="font-serif text-xl font-bold md:text-2xl">Você tem {brl(total)} de crédito</div>
      {(reservas ?? []).map((r) => <p key={r.id} className="mt-2 text-sm" style={{ color: t.footerTexto }}>{brl(Number(r.valor_credito))} estão reservados para o curso {r.curso_titulo}. Veja o aviso acima.</p>)}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.1)" }}><div className="text-xs">Só no Portal</div><div className="text-lg font-bold">{brl(Number(saldo?.so_portal) || 0)}</div></div>
        <div className="rounded-xl px-3 py-2" style={{ background: "rgba(255,255,255,0.1)" }}><div className="text-xs">Portal ou Samkhya</div><div className="text-lg font-bold">{brl(ambos)}</div></div>
      </div>
      {linhaAssin && <p className="mt-3 text-sm" style={{ color: t.footerTexto }}>{linhaAssin}</p>}
      <p className="mt-2 text-sm" style={{ color: t.footerTexto }}>Seu crédito já vale. Use quando quiser, até 31/05/2027. Não precisa gastar tudo de uma vez.</p>
    </div>
  );

  const [confirmar, setConfirmar] = useState<{ slug: string; titulo: string; credito: number; preco: number; url: string } | null>(null);
  const [desistindo, setDesistindo] = useState<string | null>(null);
  const [perguntaDesistir, setPerguntaDesistir] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const desistir = async (id: string | null, slug?: string) => {
    setDesistindo(id ?? slug ?? "x"); setErro(null); setAviso(null);
    try {
      let alvo = id;
      if (!alvo && slug) alvo = (await buscarReservas()).find((r) => r.curso_slug === slug)?.id ?? null;
      if (alvo) await cancelarReserva(alvo);
      setConfirmar(null); setPerguntaDesistir(null);
      await qc.invalidateQueries({ queryKey: ["meu_cashback"] });
      qc.invalidateQueries({ queryKey: RESERVAS_KEY });
      const { data: saldoAtual, error: erroSaldo } = await supabase.rpc("meu_cashback");
      if (erroSaldo) throw erroSaldo;
      const atualizado = saldoAtual as unknown as { total?: number } | null;
      setAviso(`Pronto. Seu crédito está de volta: ${brl(Number(atualizado?.total) || 0)} disponíveis.`);
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setDesistindo(null);
    }
  };

  const pagarRestoCurso = async (c: CursoCredito) => {
    setPagandoCurso(c.id); setErro(null);
    try {
      const { data, error } = await supabase.functions.invoke("create-cartao-curso", { body: { curso_slug: c.slug, usar_credito: true, atribuicao: getAtribuicao() } });
      if (error) { setErro(msgErro(error)); return; }
      const r = (data ?? {}) as { checkout_url?: string; credito_cobre?: boolean; ja_matriculado?: boolean; error?: string };
      if (r.checkout_url) {
        const rr = r as { credito?: number; preco?: number };
        setConfirmar({ slug: c.slug, titulo: c.titulo, credito: Number(rr.credito) || 0, preco: Number(rr.preco) || 0, url: r.checkout_url });
        qc.invalidateQueries({ queryKey: ["meu_cashback"] });
        qc.invalidateQueries({ queryKey: RESERVAS_KEY });
        return;
      }
      if (r.credito_cobre) { setEscolhidos((e) => (e.includes(c.id) ? e : [...e, c.id])); return; }
      if (r.ja_matriculado) { setErro("Você já tem este curso."); return; }
      setErro(r.error ? String(r.error) : msgErro(null));
    } catch (e) {
      setErro(msgErro(e));
    } finally {
      setPagandoCurso(null);
    }
  };

  const BotaoEscolha = ({ marcado, falta, onClick }: { marcado: boolean; falta: number; onClick: () => void }) =>
    !marcado && falta > 0 ? (
      <span className="shrink-0 text-right text-xs font-semibold sm:text-sm">Faltam {brl(falta)}</span>
    ) : (
      <button type="button" onClick={onClick} className="min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold"
        style={marcado ? { borderColor: t.roxo, color: t.roxo, background: "#fff" } : { background: t.roxo, color: "#fff", borderColor: t.roxo }}>
        {marcado ? "Tirar" : "Escolher"}
      </button>
    );

  const Cartao = ({ img, titulo, sub, preco, marcado, children }: { img: string | null; titulo: string; sub?: string; preco: number; marcado: boolean; children: React.ReactNode }) => (
    <div className="flex items-center gap-3">
      {img ? <img src={img} alt="" width={96} height={64} loading="lazy" className="h-16 w-24 shrink-0 rounded-lg object-cover bg-white" /> : <div className="h-16 w-24 shrink-0 rounded-lg" style={{ background: t.roxoLight }} />}
      <div className="min-w-0 flex-1">
        <div className="font-semibold leading-tight">{titulo}</div>
        {sub && <div className="text-xs" style={{ color: t.textoSec }}>{sub}</div>}
        <div className="font-bold" style={{ color: t.ouroText }}>{brl(preco)}</div>
      </div>
      {children}
      <span className="sr-only">{marcado ? "Escolhido" : ""}</span>
    </div>
  );

  if (liberados) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10" style={{ color: t.texto }}>
        <h1 className="font-serif text-2xl font-bold md:text-3xl" style={{ color: t.roxo }}>Pronto! Liberado</h1>
        <ul className="mt-5 space-y-3">
          {liberados.itens.map((c, i) => (
            <li key={i} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4" style={{ borderColor: t.cardBorder }}>
              <div>
                <div className="font-semibold">{c.titulo}</div>
                {c.ate ? <div className="text-sm">Liberado até {dataBR(c.ate)}</div> : c.sub && <div className="text-sm">{c.sub}</div>}
                {c.volta && <div className="text-sm">O cartão volta a cobrar em {c.volta}</div>}
                {c.cancelaNoFim && <div className="text-sm">A cobrança do seu cartão para no fim do período já pago.</div>}
              </div>
              {c.slug && <Link to={`/cursos/${c.slug}/estudar`} className="inline-flex min-h-11 items-center rounded-full px-5 font-semibold" style={{ background: t.ouro, color: "#fff" }}>Abrir meu curso</Link>}
            </li>
          ))}
        </ul>
        {erro && <p className="mt-4 text-sm text-destructive" role="alert">{erro}</p>}
        <p className="mt-6 font-semibold">Sobrou no seu crédito {brl(liberados.sobra)}</p>
        {liberados.sobra > 0 && <p className="mt-1 text-sm">{GUARDADO}</p>}
      </main>
    );
  }

  const algoEscolhido = escolhidos.length > 0 || !!plano || itensEscolhidos.length > 0;
  const falta = faltaParaContinuar({ algoEscolhido, temProdutos: itensEscolhidos.length > 0, cep: end.cep, rua: end.logradouro, numero: end.numero, bairro: end.bairro, cidade: end.cidade, uf: end.estado, frete: !!frete, nome: receb.nome, cpf: receb.cpf, whats: receb.whats });
  const faltaEntrega = faltaEntregaCredito(falta);
  const irParaEntrega = () => {
    if (falta.some((f) => ["CEP", "rua", "número", "bairro", "cidade", "UF", "UF válida"].includes(f))) setTrocando(true);
    const soUf = falta.length === 1 && falta[0] === "UF válida";
    window.setTimeout(() => {
      const alvo = document.getElementById(soUf ? "campo-estado" : "entrega-credito");
      if (!alvo) return;
      alvo.focus({ preventScroll: true });
      alvo.scrollIntoView({ behavior: "smooth", block: soUf ? "center" : "start" });
    }, 60);
  };
  const podeUsar = algoEscolhido && falta.length === 0;
  const temQuePagar = !!frete && itensEscolhidos.length > 0 && totalAPagar > 0;
  // Só um curso escolhido, sem plano e sem produto, e o crédito não cobre: o botão passa a pagar o resto
  const cursoParcial = !plano && itensEscolhidos.length === 0 && escolhidosCursos.length === 1 && Number(escolhidosCursos[0].preco || 0) > total
    ? escolhidosCursos[0]
    : null;
  const linhaParcial = escolhidosCursos.length === 1 && !plano && itensEscolhidos.length === 0 ? (
    <p className="text-sm" style={{ color: t.textoSec }}>{textoCreditoCurso(total, Number(escolhidosCursos[0].preco || 0))}</p>
  ) : null;
  const rotuloBotao = cursoParcial
    ? (pagandoCurso === cursoParcial.id ? "Abrindo o pagamento..." : "Usar crédito e pagar o resto")
    : temQuePagar ? `Continuar e pagar ${brl(totalAPagar)}` : "Usar meu crédito";
  const tocarBotao = () => (cursoParcial ? pagarRestoCurso(cursoParcial) : temQuePagar ? setPerguntaPix(true) : usar());
  const botaoLigado = podeUsar && !enviando && pagandoCurso === null;
  const voltarProdutos = () => {
    setPerguntaPix(false);
    window.setTimeout(() => document.getElementById("abas-credito")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  const AvisoFalta = falta.length > 0 ? <p className="text-sm font-semibold" style={{ color: t.roxoDark }}>Para continuar, falta: {falta.join(", ")}</p> : null;
  const temCredito = total > 0;
  const reservaRetorno = (reservas ?? []).find((r) => r.curso_slug === retornoCompra.slug);
  const avisoRetorno = retornoCompra.compra === "ok"
    ? cursoRetorno?.liberado
      ? `Pagamento confirmado. Seu curso ${cursoRetorno.titulo} está liberado.`
      : "Recebemos o seu pagamento. O curso abre em instantes, é só aguardar um minuto aqui nesta tela."
    : reservaRetorno && retornoCompra.compra === "pendente"
      ? `Estamos esperando a confirmação do pagamento. Seu crédito de ${brl(Number(reservaRetorno.valor_credito))} continua reservado até ${venceEm(reservaRetorno.vence_em)}. Assim que o pagamento for confirmado, o curso abre.`
      : reservaRetorno && retornoCompra.compra === "cancelada"
        ? `O pagamento não foi concluído. Seu crédito de ${brl(Number(reservaRetorno.valor_credito))} continua reservado até ${venceEm(reservaRetorno.vence_em)}. Você pode pagar ${brl(Number(reservaRetorno.valor_dinheiro))} agora ou manter seu crédito.`
        : null;
  const listaLoja = cabemPrimeiro(itensLoja ?? [], Math.min(ambos, total));
  const campoR = (k: keyof typeof receb, rotulo: string, extra: { inputMode?: "numeric" | "tel"; erro?: string } = {}) => (
    <label className="block text-xs">{rotulo}
      <input value={receb[k]} inputMode={extra.inputMode} onChange={(e) => setReceb({ ...receb, [k]: e.target.value })} className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-base" style={{ borderColor: t.cardBorder }} />
      {extra.erro && <span className="mt-1 block text-xs text-destructive">{extra.erro}</span>}
    </label>
  );
  const campo = (k: keyof End, rotulo: string, cls = "") => (
    <label className={`block text-xs ${cls}`}>{rotulo}
      <input id={`campo-${k}`} value={end[k]} onChange={(e) => {
        if (k === "cep" && so(e.target.value) !== so(end.cep)) cepMudou.current = true;
        setEnd({ ...end, [k]: e.target.value });
      }} className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-base" style={{ borderColor: t.cardBorder }} />
    </label>
  );

  return (
    <main className={`mx-auto max-w-6xl px-4 py-8 md:py-10 ${valorLeva > 0 ? "pb-28 lg:pb-10" : ""}`} style={{ color: t.texto }}>
      {avisoRetorno && <div role="status" className="mb-6 space-y-4 rounded-2xl border-2 border-primary bg-card p-5 text-lg font-semibold leading-relaxed text-primary">
        <p>{avisoRetorno}</p>
        {cursoRetorno?.liberado && <Link to={`/cursos/${cursoRetorno.slug}/estudar`} className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-5 text-base text-primary-foreground">Abrir meu curso</Link>}
      </div>}
      <h1 className="font-serif text-2xl font-bold md:text-3xl" style={{ color: t.roxo }}>Escolha o que levar</h1>
      {aviso && <p className="mt-3 rounded-xl p-3 text-sm font-semibold" role="status" style={{ background: t.roxoLight, color: t.roxoDark }}>{aviso}</p>}
      {(reservas ?? []).filter((r) => !(cursoRetorno?.liberado && r.curso_slug === cursoRetorno.slug)).map((r) => (
        <div key={r.id} className="mt-4 rounded-2xl border-2 p-4" style={{ borderColor: t.ouro, background: "#fffaf0" }}>
          <p className="font-serif text-lg font-bold" style={{ color: t.roxoDark }}>Falta pagar {brl(Number(r.valor_dinheiro))} para liberar o seu curso</p>
          <p className="mt-2 text-sm">Você reservou {brl(Number(r.valor_credito))} do seu crédito para o curso {r.curso_titulo}. O curso abre quando o pagamento de {brl(Number(r.valor_dinheiro))} for confirmado. Se não pagar até {venceEm(r.vence_em)}, o crédito volta para você.</p>
          {perguntaDesistir === r.id ? (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <p className="text-sm font-semibold">Seu crédito volta inteiro para você. Confirmar?</p>
              <button type="button" disabled={desistindo !== null} onClick={() => desistir(r.id)} className="min-h-11 rounded-full px-4 text-sm font-semibold disabled:opacity-60" style={{ background: t.roxo, color: "#fff" }}>Sim</button>
              <button type="button" onClick={() => setPerguntaDesistir(null)} className="min-h-11 rounded-full border px-4 text-sm font-semibold" style={{ borderColor: t.roxo, color: t.roxo, background: "#fff" }}>Não</button>
            </div>
          ) : (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              {r.link_pagamento && <a href={r.link_pagamento} className="inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold" style={{ background: t.ouro, color: "#fff" }}>Pagar {brl(Number(r.valor_dinheiro))} agora</a>}
              <button type="button" onClick={() => setPerguntaDesistir(r.id)} className="min-h-11 rounded-full border px-5 text-sm font-semibold" style={{ borderColor: t.roxo, color: t.roxo, background: "#fff" }}>Manter meu crédito</button>
            </div>
          )}
        </div>
      ))}
      {naoCobreNada && <p className="mt-3 rounded-xl p-3 text-sm font-semibold" style={{ background: t.roxoLight, color: t.roxoDark }}>{GUARDADO}</p>}
      {QuadroSaldoTopo}
      <ComoFuncionaCredito />
      {temCredito && (
        <div id="abas-credito" className="mt-6 inline-flex scroll-mt-28 rounded-full p-1" style={{ background: t.roxoLight }} role="tablist">
          {(["portal", "samkhya"] as const).map((a) => (
            <button key={a} role="tab" aria-selected={aba === a} type="button" onClick={() => setAba(a)}
              className="min-h-11 rounded-full px-5 text-sm font-semibold"
              style={aba === a ? { background: t.roxo, color: "#fff" } : { color: t.roxo }}>
              {a === "portal" ? "Portal" : "Samkhya"}
            </button>
          ))}
        </div>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        {aba === "portal" || !temCredito ? (
          <ul className="space-y-3">
            <li><h2 className="font-serif text-xl font-bold" style={{ color: t.roxo }}>Assinatura</h2></li>
            {cartoes.map((c) => {
              const m = c.plano === "anual" ? 12 : meses[c.plano];
              const tot = totalPlano(c.plano, m);
              const marcado = plano === c.plano;
              const outro = plano && !marcado ? totalPlano(plano, meses[plano]) : 0;
              const falta = tot - (sobra + outro);
              return (
                <li key={c.plano} className="rounded-2xl border bg-white p-4" style={{ borderColor: marcado ? t.roxo : t.cardBorder, opacity: c.ligado ? 1 : 0.6 }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold leading-tight">{c.titulo}</div>
                      <div className="font-bold" style={{ color: t.ouroText }}>{c.plano === "anual" ? brl(597) : `${brl(c.plano === "rotina" ? 30 : 79.9)} por mês`}</div>
                      {c.plano === "anual" ? <div className="text-sm">12 meses</div> : c.ligado && (
                        <div className="mt-2 flex items-center gap-2 text-sm">
                          <button type="button" aria-label="Menos um mês" disabled={m <= 1} onClick={() => setMeses((x) => ({ ...x, [c.plano]: m - 1 }))} className="flex h-11 w-11 items-center justify-center rounded-full border disabled:opacity-40" style={{ borderColor: t.cardBorder }}><Minus className="h-4 w-4" /></button>
                          <span className="min-w-16 text-center font-semibold">{m} {m === 1 ? "mês" : "meses"}</span>
                          <button type="button" aria-label="Mais um mês" disabled={m >= 12} onClick={() => setMeses((x) => ({ ...x, [c.plano]: m + 1 }))} className="flex h-11 w-11 items-center justify-center rounded-full border disabled:opacity-40" style={{ borderColor: t.cardBorder }}><Plus className="h-4 w-4" /></button>
                        </div>
                      )}
                      {c.ligado && <>
                        <div className="mt-2 text-sm font-semibold">Total: {brl(tot)}</div>
                        <div className="text-sm" style={{ color: t.textoSec }}>{c.rotuloData} {dataBR(c.data)}</div>
                      </>}
                      {c.aviso && <p className="mt-2 text-sm" style={{ color: t.textoSec }}>{c.aviso}</p>}
                    </div>
                    {c.ligado && (!marcado && falta > 0
                      ? <span className="shrink-0 text-right text-xs font-semibold sm:text-sm">Faltam {brl(falta)}</span>
                      : <BotaoEscolha marcado={marcado} falta={0} onClick={() => setPlano(marcado ? null : c.plano)} />)}
                  </div>
                </li>
              );
            })}
            <li className="pt-3"><h2 className="font-serif text-xl font-bold" style={{ color: t.roxo }}>Cursos</h2></li>
            {lista.map((c) => {
              const preco = Number(c.preco || 0);
              const marcado = escolhidos.includes(c.id);
              const pagaParte = !marcado && escolhidos.length === 0 && total > 0 && preco > total;
              return (
                <li key={c.id} className="rounded-2xl border bg-white p-3" style={{ borderColor: marcado ? t.roxo : t.cardBorder, opacity: !marcado && preco > sobra && !pagaParte ? 0.5 : 1 }}>
                  <Cartao img={c.capa_url} titulo={c.titulo} sub={prazoAcesso(c.acesso_meses, c.acesso_ate)} preco={preco} marcado={marcado}>
                    {!pagaParte && <BotaoEscolha marcado={marcado} falta={preco - sobra} onClick={() => setEscolhidos((e) => (marcado ? e.filter((x) => x !== c.id) : [...e, c.id]))} />}
                  </Cartao>
                  {pagaParte && (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm">{textoCreditoCurso(total, preco)}</p>
                      <button type="button" disabled={pagandoCurso !== null} onClick={() => pagarRestoCurso(c)}
                        className="min-h-11 shrink-0 rounded-full border px-4 text-sm font-semibold disabled:opacity-60"
                        style={{ background: t.roxo, color: "#fff", borderColor: t.roxo }}>
                        {pagandoCurso === c.id ? "Abrindo o pagamento..." : "Usar crédito e pagar o resto"}
                      </button>
                    </div>
                  )}
                  {!pagaParte && total >= preco && <p className="mt-3 text-sm">{textoCreditoCurso(total, preco)}</p>}
                </li>
              );
            })}
          </ul>
        ) : !temSamkhya ? (
          <p className="rounded-2xl border bg-white p-5 text-base" style={{ borderColor: t.cardBorder, fontFamily: t.fonteCorpo }}>Seu crédito veio de compras na Samkhya. Ele vale em cursos e assinaturas do Portal.</p>
        ) : (
          <ul className="space-y-3" style={{ fontFamily: t.fonteCorpo }}>
            <li className="rounded-xl p-3 text-sm font-semibold" style={{ background: t.roxoLight, color: t.roxoDark }}>Você pode escolher produtos até o valor do seu crédito. Se faltar para o frete, você paga por Pix.</li>
            {listaLoja.map((i) => {
              const e = loja[i.slug];
              return (
                <li key={i.slug} className="rounded-2xl border bg-white p-3" style={{ borderColor: e ? t.roxo : t.cardBorder, opacity: !e && i.preco > restaLoja ? 0.5 : 1 }}>
                  <Cartao img={i.imagem_url} titulo={i.nome} preco={i.preco} marcado={!!e}>
                    <BotaoEscolha marcado={!!e} falta={i.preco - restaLoja} onClick={() => escolherLoja(i)} />
                  </Cartao>
                  {e && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <span>Quantidade</span>
                        <button type="button" aria-label="Menos" disabled={e.qtd <= 1} onClick={() => setLoja((l) => ({ ...l, [i.slug]: { ...e, qtd: e.qtd - 1 } }))} className="flex h-11 w-11 items-center justify-center rounded-full border disabled:opacity-40" style={{ borderColor: t.cardBorder }}><Minus className="h-4 w-4" /></button>
                        <span className="w-6 text-center font-semibold">{e.qtd}</span>
                        <button type="button" aria-label="Mais" disabled={i.preco > restaLoja} onClick={() => setLoja((l) => ({ ...l, [i.slug]: { ...e, qtd: e.qtd + 1 } }))} className="flex h-11 w-11 items-center justify-center rounded-full border disabled:opacity-40" style={{ borderColor: t.cardBorder }}><Plus className="h-4 w-4" /></button>
                      </div>
                      {e.grupos && <KitEscolhas grupos={e.grupos} selecoes={e.escolhas ?? {}} onChange={(s) => setLoja((l) => ({ ...l, [i.slug]: { ...e, escolhas: s } }))} />}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <aside className="space-y-4 lg:sticky lg:top-28">
          <div className="rounded-2xl border p-5" style={{ background: t.fundo, borderColor: t.cardBorder }}>
            <h2 className="font-serif text-xl font-bold" style={{ color: t.roxo }}>Você leva</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {plano && <li className="flex justify-between gap-2"><span>{NOME_PLANO[plano]} · {plano === "anual" ? 12 : meses[plano]} {plano !== "anual" && meses[plano] === 1 ? "mês" : "meses"}</span><span className="whitespace-nowrap font-semibold">{brl(totalPlano(plano, meses[plano]))}</span></li>}
              {escolhidosCursos.map((c) => (
                <li key={c.id} className="flex justify-between gap-2"><span>{c.titulo}</span><span className="whitespace-nowrap font-semibold">{brl(Number(c.preco || 0))}</span></li>
              ))}
              {itensEscolhidos.map((i) => (
                <li key={i.slug} className="flex justify-between gap-2">
                  <span>{i.qtd > 1 ? `${i.qtd}× ` : ""}{i.nome}{i.grupos && i.escolhas ? ` — ${rotuloEscolhas(i.grupos, i.escolhas) ?? ""}` : ""}</span>
                  <span className="whitespace-nowrap font-semibold">{brl(i.preco * i.qtd)}</span>
                </li>
              ))}
              {itensEscolhidos.length > 0 && frete && (
                <>
                  <li className="flex justify-between gap-2"><span>Frete</span><span className="whitespace-nowrap font-semibold">{brl(frete.preco)}</span></li>
                  <li className="flex justify-between gap-2"><span>Frete pago com crédito</span><span className="whitespace-nowrap font-semibold">{brl(freteCoberto)}</span></li>
                </>
              )}
            </ul>
            <div className="mt-4 flex justify-between gap-2 border-t pt-3 font-semibold" style={{ borderColor: t.cardBorder }}>
              <span>Sobra no crédito</span><span className="text-green-700">{brl(sobra - freteCoberto)}</span>
            </div>
          </div>

          {itensEscolhidos.length > 0 && (
            <div id="entrega-credito" className="scroll-mt-24 rounded-2xl border bg-white p-5" style={{ borderColor: t.cardBorder }}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold" style={{ color: t.roxo }}>Endereço de entrega</h3>
                {!trocando && <button type="button" onClick={() => setTrocando(true)} className="min-h-11 px-2 text-sm font-semibold underline" style={{ color: t.roxo }}>Trocar</button>}
              </div>
              {trocando ? (
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {campo("cep", "CEP *", "col-span-3")}
                  {campo("logradouro", "Rua", "col-span-3")}
                  {campo("numero", "Número")}
                  {campo("complemento", "Complemento", "col-span-2")}
                  {campo("bairro", "Bairro", "col-span-3")}
                  {campo("cidade", "Cidade", "col-span-2")}
                  {campo("estado", "UF")}
                </div>
              ) : (
                <p className="mt-2 text-sm">{end.logradouro}, {end.numero}{end.complemento ? ` · ${end.complemento}` : ""}<br />{end.bairro} · {end.cidade}/{end.estado} · CEP {end.cep}</p>
              )}
              {!cepOk && <p className="mt-2 text-xs text-destructive">Informe o CEP.</p>}
              {cepErro && <p className="mt-2 text-xs text-destructive">{cepErro}</p>}
              {calculando && <p className="mt-3 text-sm">Calculando frete…</p>}
              {!calculando && erroFrete && (
                <div className="mt-3 rounded-lg border p-3 text-sm" style={{ borderColor: t.cardBorder }}>
                  <p>Não conseguimos calcular o frete.</p>
                  <button type="button" onClick={() => setTentativa((n) => n + 1)} className="mt-2 min-h-11 rounded-full border px-4 font-semibold" style={{ borderColor: t.roxo, color: t.roxo }}>Tentar de novo</button>
                </div>
              )}
              {fretes.length > 0 && (
                <div className="mt-3 space-y-2" role="radiogroup">
                  {fretes.map((f) => (
                    <label key={String(f.id)} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm" style={{ borderColor: String(f.id) === freteId ? t.roxo : t.cardBorder }}>
                      <input type="radio" name="frete" checked={String(f.id) === freteId} onChange={() => setFreteId(String(f.id))} />
                      <span className="flex-1">{f.nome} · {f.prazo_dias} dias</span>
                      <span className="font-semibold">{brl(f.preco)}</span>
                    </label>
                  ))}
                </div>
              )}
              {frete && (
                totalAPagar > 0 ? (
                <div className="mt-4 rounded-xl border-2 p-4" style={{ background: "#fff", borderColor: t.ouro }}>
                  <div className="font-serif text-2xl font-bold" style={{ color: t.roxoDark }}>Faltam {brl(totalAPagar)}</div>
                  <ul className="mt-3 space-y-1.5 text-base">
                    <li className="flex justify-between gap-2"><span>Produtos</span><span className="whitespace-nowrap">{brl(gastoLoja)}</span></li>
                    <li className="flex justify-between gap-2"><span>Frete</span><span className="whitespace-nowrap">{brl(frete.preco)}</span></li>
                    <li className="flex justify-between gap-2"><span>Seu crédito paga</span><span className="whitespace-nowrap">− {brl(gastoLoja + freteCoberto)}</span></li>
                    <li className="mt-1 flex justify-between gap-2 border-t pt-2 text-lg font-bold" style={{ borderColor: t.cardBorder, color: t.roxoDark }}><span>Falta pagar</span><span className="whitespace-nowrap">{brl(totalAPagar)}</span></li>
                  </ul>
                </div>
                ) : (
                <div className="mt-4 rounded-xl p-4" style={{ background: t.roxoLight }}>
                  <div className="font-serif text-xl font-bold" style={{ color: t.roxoDark }}>Total a pagar: {brl(totalAPagar)}</div>
                  <p className="mt-1 text-sm">{totalAPagar === 0
                    ? "Seu crédito paga os produtos e o frete. Você não paga nada."
                    : `Seu crédito paga os produtos e parte do frete. Falta pagar ${brl(totalAPagar)}, por Pix.`}</p>
                </div>
                )
              )}
            </div>
          )}

          {itensEscolhidos.length > 0 && (
            <div className="rounded-2xl border bg-white p-5" style={{ borderColor: t.cardBorder }}>
              <h3 className="font-semibold" style={{ color: t.roxo }}>Quem vai receber</h3>
              <p className="mt-1 text-sm" style={{ color: t.textoSec }}>Precisamos desses dados para a nota fiscal e a etiqueta de envio.</p>
              <div className="mt-3 space-y-2">
                {campoR("nome", "Nome completo")}
                {campoR("cpf", "CPF", { inputMode: "numeric", erro: so(receb.cpf).length === 11 && !cpfValido(receb.cpf) ? "Confira o CPF." : undefined })}
                {campoR("whats", "WhatsApp com DDD", { inputMode: "tel" })}
              </div>
            </div>
          )}

          {AvisoFalta}
          {linhaParcial}
          {erro && <p className="text-sm text-destructive" role="alert">{erro}</p>}
          <button type="button" disabled={!botaoLigado} onClick={tocarBotao}
            className="min-h-12 w-full rounded-full font-semibold disabled:opacity-50" style={{ background: t.ouro, color: "#fff" }}>
            {rotuloBotao}
          </button>
        </aside>
      </div>
      {valorLeva > 0 && (
        <div ref={barraRef} className="fixed inset-x-0 bottom-0 z-40 border-t px-4 pt-3 lg:hidden" style={{ background: t.fundo, borderColor: t.cardBorder, paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          {falta.length > 0 && <p className="mb-2 text-xs font-semibold" style={{ color: t.roxoDark }}>Para continuar, falta: {falta.join(", ")}</p>}
          <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">Você leva: <span className="whitespace-nowrap">{brl(valorLeva)}</span></span>
          {faltaEntrega ? (
            <button type="button" onClick={irParaEntrega} className="min-h-12 shrink-0 whitespace-nowrap rounded-full border-2 px-4 font-semibold" style={{ borderColor: t.roxo, color: t.roxo, background: "#fff" }}>Preencher entrega</button>
          ) : <button type="button" disabled={!botaoLigado} onClick={tocarBotao} className="min-h-12 shrink-0 whitespace-nowrap rounded-full px-4 font-semibold disabled:opacity-50" style={{ background: t.ouro, color: "#fff" }}>{rotuloBotao}</button>}
          </div>
        </div>
      )}
      <Dialog open={!!confirmar} onOpenChange={(a) => { if (!a) setConfirmar(null); }}>
        <DialogContent className="max-w-md" style={{ color: t.texto }}>
          {confirmar && (<>
            <DialogTitle className="font-serif text-2xl font-bold" style={{ color: t.roxoDark }}>Falta pagar {brl(confirmar.preco)}</DialogTitle>
            <p className="text-base">Seu crédito paga {brl(confirmar.credito)} do curso {confirmar.titulo}. O resto, {brl(confirmar.preco)}, você paga no Mercado Pago, por Pix ou cartão.</p>
            <p className="text-base">O curso abre assim que esse pagamento for confirmado. Seu crédito fica reservado por 48 horas. Se você não pagar, ele volta para você.</p>
            <a href={confirmar.url} className="inline-flex min-h-12 w-full items-center justify-center rounded-full font-semibold" style={{ background: t.ouro, color: "#fff" }}>Pagar {brl(confirmar.preco)} agora</a>
            {perguntaDesistir === "confirmar" ? <div className="space-y-3">
              <p>Seu crédito volta inteiro para você. Confirmar?</p>
              <div className="flex gap-3">
                <button type="button" disabled={desistindo !== null} onClick={() => desistir(null, confirmar.slug)} className="min-h-12 flex-1 rounded-full bg-primary font-semibold text-primary-foreground">Sim</button>
                <button type="button" onClick={() => setPerguntaDesistir(null)} className="min-h-12 flex-1 rounded-full border border-primary font-semibold text-primary">Não</button>
              </div>
            </div> : <button type="button" onClick={() => setPerguntaDesistir("confirmar")} className="min-h-12 w-full rounded-full border font-semibold" style={{ borderColor: t.roxo, color: t.roxo, background: "#fff" }}>Manter meu crédito</button>}
          </>)}
        </DialogContent>
      </Dialog>
      <Dialog open={perguntaPix} onOpenChange={setPerguntaPix}>
        <DialogContent className="max-w-md" style={{ color: t.texto }}>
          <DialogTitle className="font-serif text-2xl font-bold" style={{ color: t.roxoDark }}>Faltam {brl(totalAPagar)}. O que você prefere?</DialogTitle>
          <div className="mt-2 space-y-4">
            <div>
              <button type="button" disabled={enviando} onClick={() => { setPerguntaPix(false); usar(); }} className="min-h-14 w-full rounded-full text-lg font-semibold disabled:opacity-50" style={{ background: t.ouro, color: "#fff" }}>Pagar {brl(totalAPagar)} por Pix</button>
              <p className="mt-2 text-sm">Na próxima tela, você verá o código Pix. O pedido só será enviado depois do pagamento.</p>
            </div>
            <div>
              <button type="button" onClick={voltarProdutos} className="min-h-14 w-full rounded-full border-2 text-lg font-semibold" style={{ borderColor: t.roxo, color: t.roxo, background: "#fff" }}>Voltar e retirar um produto</button>
              <p className="mt-2 text-sm">Assim, seu crédito cobre uma parte maior do frete.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
};
export default UsarCredito;
