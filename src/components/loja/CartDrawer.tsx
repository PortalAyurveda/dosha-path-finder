import { getAtribuicao } from "@/lib/atribuicao";
import "@/components/samkhya/samkhya-fonts.css";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ChevronLeft } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useCart, getCartKey, PIX_PENDENTE_KEY } from "@/contexts/CartContext";
import { useUser } from "@/contexts/UserContext";
import CreditoNoCarrinho from "@/components/cashblack/CreditoNoCarrinho";
import { samkhyaTokens } from "@/components/samkhya/tokens";
import { supabase } from "@/integrations/supabase/client";
import { trackPixel } from "@/lib/metaPixel";
import { useFreteGratisConfig } from "@/hooks/useFreteGratisConfig";
import { useCupomUsuario } from "@/hooks/useCupomUsuario";
import { useCashBlack, brl, linkCashBlack } from "@/lib/cashBlack";
import Relogio from "@/components/cashblack/Relogio";

type FreteOpcao = {
  id: string | number;
  nome: string;
  empresa?: string;
  preco: number;
  prazo_dias: number;
  frete_gratis?: boolean;
};

const formatBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const onlyDigits = (s: string) => s.replace(/\D/g, "");
const maskCEP = (s: string) => onlyDigits(s).slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
const maskCPF = (s: string) =>
  onlyDigits(s).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
const maskTel = (s: string) => {
  const d = onlyDigits(s).slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim();
  return d.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
};

const validateCPF = (cpf: string) => {
  const c = onlyDigits(cpf);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(c[i]) * (10 - i);
  let d1 = 11 - (sum % 11);
  if (d1 >= 10) d1 = 0;
  if (d1 !== parseInt(c[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(c[i]) * (11 - i);
  let d2 = 11 - (sum % 11);
  if (d2 >= 10) d2 = 0;
  return d2 === parseInt(c[10]);
};

const extrairMensagemErro = async (error: unknown, fallback: string) => {
  let msg = (error as { message?: string })?.message || fallback;
  try {
    const resp = (error as { context?: { response?: Response } })?.context?.response;
    if (resp) {
      const body = await resp.clone().json();
      if (body?.error) msg = String(body.error);
    }
  } catch { /* ignore */ }
  return msg;
};

const fmtContador = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};

const CartDrawer = () => {
  const navigate = useNavigate();
  const { user, isAnonymous, profile, doshaResult } = useUser();
  const {
    itens,
    isOpen,
    fecharCarrinho,
    removerItem,
    atualizarQuantidade,
    subtotal,
  } = useCart();

  const [step, setStep] = useState<"cart" | "endereco" | "pagamento" | "pix">("cart");
  const [metodoPagamento, setMetodoPagamento] = useState<"pix" | "cartao" | "boleto">("pix");
  const { ativa: cashBlack, fimMs: cbFim } = useCashBlack();
  const subtotalNormal = itens.reduce((acc, it) => acc + Number(it.preco_normal) * it.quantidade, 0);
  // Cash Black: o cartão (com crédito) começa marcado ao entrar na forma de pagamento.
  useEffect(() => {
    if (cashBlack && step === "pagamento") setMetodoPagamento("cartao");
  }, [cashBlack, step]);
  type PixData = {
    pedido_id: string;
    numero_pedido: string;
    qr_code: string;
    qr_code_base64: string;
    expira_em: string;
    total: number;
  };
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [pixExpirado, setPixExpirado] = useState(false);
  const [pixCopiado, setPixCopiado] = useState(false);
  const [renovandoPix, setRenovandoPix] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());
  const [cep, setCep] = useState(() => localStorage.getItem("samkhya:cep") || "");
  const [calculandoFrete, setCalculandoFrete] = useState(false);
  const [opcoesFrete, setOpcoesFrete] = useState<FreteOpcao[]>([]);
  const [freteId, setFreteId] = useState<string>("");
  const { data: freteConfig } = useFreteGratisConfig();

  // checkout form
  const [form, setForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    cpf: "",
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
  });
  const [enviando, setEnviando] = useState(false);
  const [cepErro, setCepErro] = useState<string | null>(null);
  const [errosEndereco, setErrosEndereco] = useState<string[]>([]);


  // Cupom de desconto
  type CupomAplicado = {
    cupom_id: string;
    codigo: string;
    tipo_desconto: string;
    valor_desconto: number;
    desconto_calculado: number;
  };
  const [cupomCodigo, setCupomCodigo] = useState("");
  const [cupomAplicado, setCupomAplicado] = useState<CupomAplicado | null>(null);
  const [cupomErro, setCupomErro] = useState<string | null>(null);
  const [validandoCupom, setValidandoCupom] = useState(false);
  const { cupom: cupomDoUsuario } = useCupomUsuario();
  const autoAplicadoRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setStep("cart");
      setPixData(null);
      setPixExpirado(false);
      setPixCopiado(false);
    }
  }, [isOpen]);

  // Contador regressivo do Pix
  useEffect(() => {
    if (step !== "pix" || !pixData) return;
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [step, pixData]);

  // Marca expirado quando o contador zera
  const segundosRestantes = pixData
    ? Math.max(0, Math.floor((new Date(pixData.expira_em).getTime() - agora) / 1000))
    : 0;

  useEffect(() => {
    if (step === "pix" && pixData && segundosRestantes === 0) setPixExpirado(true);
  }, [step, pixData, segundosRestantes]);

  // Conferência automática do pagamento a cada 5s
  useEffect(() => {
    if (step !== "pix" || !isOpen || !pixData || pixExpirado) return;
    let cancelled = false;
    const pedidoId = pixData.pedido_id;
    const id = setInterval(async () => {
      try {
        const { data, error } = await supabase.functions.invoke("conferir-pix", {
          body: { pedido_id: pedidoId },
        });
        if (cancelled || error) return;
        if (data?.status === "pago") {
          clearInterval(id);
          fecharCarrinho();
          navigate(`/samkhya/obrigado?pedido=${pedidoId}`);
        } else if (data?.status === "expirado") {
          clearInterval(id);
          setPixExpirado(true);
        }
      } catch {
        /* ignore */
      }
    }, 5000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, isOpen, pixData?.pedido_id, pixExpirado]);

  const copiarPix = async () => {
    if (!pixData) return;
    try {
      await navigator.clipboard.writeText(pixData.qr_code);
      setPixCopiado(true);
      setTimeout(() => setPixCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const gerarNovoCodigoPix = async () => {
    if (!pixData) return;
    setRenovandoPix(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-pix-pagamento", {
        body: { renovar_pedido_id: pixData.pedido_id },
      });
      if (error) throw new Error(await extrairMensagemErro(error, "Erro ao gerar novo código"));
      if (data?.error) throw new Error(String(data.error));
      setPixData(data as PixData);
      setPixExpirado(false);
      setAgora(Date.now());
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Erro ao gerar novo código");
    } finally {
      setRenovandoPix(false);
    }
  };

  const handleFecharDrawer = () => {
    if (step === "pix" && pixData && !pixExpirado) {
      toast.info("Seu código Pix continua válido — ele também está no seu email.");
    }
    fecharCarrinho();
  };

  // Pré-preenche dados a partir do usuário logado (user_profiles), sem sobrescrever edições
  useEffect(() => {
    if (!isOpen || !user?.id) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("user_profiles")
        .select("nome, nome_completo, telefone, cpf")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      const p = (data || {}) as { nome?: string | null; nome_completo?: string | null; telefone?: string | null; cpf?: string | null };
      const nomeLogado = p.nome_completo || p.nome || profile?.nome || doshaResult?.nome || "";
      const emailLogado = user?.email || "";
      setForm((prev) => ({
        ...prev,
        nome: prev.nome || nomeLogado,
        email: prev.email || emailLogado,
        telefone: prev.telefone || (p.telefone ? maskTel(p.telefone) : ""),
        cpf: prev.cpf || (p.cpf ? maskCPF(p.cpf) : ""),
      }));
    })();
    return () => { cancelled = true; };
  }, [isOpen, user?.id, user?.email, profile?.nome, doshaResult?.nome]);

  // Reset frete quando itens mudam
  useEffect(() => {
    setOpcoesFrete([]);
    setFreteId("");
  }, [itens]);

  const freteSelecionado = opcoesFrete.find((f) => String(f.id) === freteId) || null;
  // Recalcula o desconto SEMPRE sobre o subtotal atual (não usa valor congelado)
  const descontoCupom = (() => {
    if (!cupomAplicado || cashBlack) return 0;
    if (cupomAplicado.tipo_desconto === "frete_gratis") return 0;
    if (cupomAplicado.tipo_desconto === "percentual") {
      return Math.min(subtotal, (subtotal * Number(cupomAplicado.valor_desconto)) / 100);
    }
    // valor_fixo
    return Math.min(subtotal, Number(cupomAplicado.valor_desconto));
  })();
  const total = Math.max(0, subtotal - descontoCupom) + (freteSelecionado?.preco ?? 0);

  const aplicarCupom = async (codigoBruto: string, opts?: { silent?: boolean }) => {
    const codigo = codigoBruto.trim().toUpperCase();
    if (!codigo) return false;
    setValidandoCupom(true);
    setCupomErro(null);
    try {
      const { data, error } = await supabase.functions.invoke("validar-cupom", {
        body: {
          codigo,
          subtotal,
          email_comprador: form.email || user?.email || null,
          user_id: isAnonymous ? null : (user?.id ?? null),
          escopo: "loja",
        },
      });
      if (error) throw new Error(error.message || "Erro ao validar cupom");
      if (!data?.valido) {
        if (!opts?.silent) setCupomErro(data?.erro || "Cupom inválido");
        setCupomAplicado(null);
        return false;
      }
      const src = (data.cupom && typeof data.cupom === "object") ? data.cupom : data;
      const normalizado: CupomAplicado = {
        cupom_id: String(src.cupom_id ?? src.id ?? ""),
        codigo: String(src.codigo ?? codigo).toUpperCase(),
        tipo_desconto: String(src.tipo_desconto ?? "percentual"),
        valor_desconto: Number(src.valor_desconto ?? 0),
        desconto_calculado: Number(src.desconto_calculado ?? 0),
      };
      setCupomAplicado(normalizado);
      setCupomErro(null);
      return true;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro ao validar cupom";
      if (!opts?.silent) setCupomErro(msg);
      setCupomAplicado(null);
      return false;
    } finally {
      setValidandoCupom(false);
    }
  };

  const handleAplicarCupom = () => aplicarCupom(cupomCodigo);

  const handleRemoverCupom = () => {
    setCupomAplicado(null);
    setCupomCodigo("");
    setCupomErro(null);
  };

  // Auto-aplica o cupom pessoal do usuário (uso único) ou o cupom de campanha
  // quando o carrinho abre e ainda não há cupom aplicado. Roda apenas uma vez por código.
  useEffect(() => {
    if (!isOpen) return;
    if (cashBlack) return;
    if (cupomAplicado) return;
    if (itens.length === 0) return;
    const codigo = cupomDoUsuario?.codigo || freteConfig?.cupom_automatico || "";
    if (!codigo) return;
    if (autoAplicadoRef.current === codigo) return;
    autoAplicadoRef.current = codigo;
    setCupomCodigo(codigo);
    void aplicarCupom(codigo, { silent: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, cupomDoUsuario?.codigo, freteConfig?.cupom_automatico, itens.length]);


  const handleCalcularFrete = async () => {
    const cepLimpo = onlyDigits(cep);
    if (cepLimpo.length !== 8) {
      toast.error("CEP inválido");
      return;
    }
    if (itens.length === 0) return;
    setCalculandoFrete(true);
    setOpcoesFrete([]);
    setFreteId("");
    localStorage.setItem("samkhya:cep", cep);

    try {
      const { data, error } = await supabase.functions.invoke("calcular-frete", {
        body: {
          cep_destino: cepLimpo,
          frete_gratis_cupom: cupomAplicado?.tipo_desconto === "frete_gratis",
          itens: itens.map((it) => ({
            slug: it.slug,
            tipo: it.tipo,
            quantidade: it.quantidade,
            peso_gramas: it.peso_gramas,
            preco_unitario: Number(it.preco_pix),
            ...(it.escolhas ? { escolhas: it.escolhas } : {}),
          })),
        },
      });
      if (error) throw error;
      let opcoes: FreteOpcao[] = (data?.opcoes || data?.fretes || data || []) as FreteOpcao[];
      if (!Array.isArray(opcoes) || opcoes.length === 0) {
        toast.error("Nenhuma opção de frete encontrada");
      } else {
        // Quando o subtotal atinge o mínimo de frete grátis, consolidamos as
        // opções da API em uma única linha "Samkhya Frete Grátis" — evita
        // mostrar várias transportadoras com valor R$ 0,00.
        const minGratis = freteConfig?.frete_gratis_minimo ?? 350;
        const gratisAtivo = freteConfig?.frete_gratis_ativo ?? true;
        const cupomFreteGratis = cupomAplicado?.tipo_desconto === "frete_gratis";
        if ((gratisAtivo && subtotal >= minGratis) || cupomFreteGratis) {
          const prazoMax = opcoes.reduce((m, o) => Math.max(m, o.prazo_dias || 0), 0) || 7;
          opcoes = [{
            id: "gratis",
            nome: "Samkhya Frete Grátis",
            empresa: "Samkhya",
            preco: 0,
            prazo_dias: prazoMax,
            frete_gratis: true,
          }];
        }
        setOpcoesFrete(opcoes);
        const gratis = opcoes.find((o) => String(o.id) === "gratis" || o.frete_gratis);
        setFreteId(String((gratis ?? opcoes[0]).id));
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro ao calcular frete";
      toast.error(msg);
    } finally {
      setCalculandoFrete(false);
    }
  };

  // Auto-fill via ViaCEP quando o CEP muda (carrinho ou checkout)
  useEffect(() => {
    const cepLimpo = onlyDigits(cep);
    if (cepLimpo.length !== 8 || step === "pix") {
      setCepErro(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        const d = await r.json();
        if (cancelled) return;
        if (d.erro) {
          setCepErro(
            "Não conseguimos encontrar esse CEP automaticamente. Preencha rua, bairro, cidade e estado manualmente.",
          );
          return;
        }
        setCepErro(null);
        setForm((prev) => ({
          ...prev,
          logradouro: prev.logradouro || d.logradouro || "",
          bairro: prev.bairro || d.bairro || "",
          cidade: d.localidade || prev.cidade,
          estado: d.uf || prev.estado,
        }));
      } catch {
        if (!cancelled)
          setCepErro(
            "Não conseguimos encontrar esse CEP automaticamente. Preencha rua, bairro, cidade e estado manualmente.",
          );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cep, step]);

  /** Campos de endereço obrigatórios que estão vazios. */
  const enderecoIncompleto = (): string[] => {
    const faltando: string[] = [];
    if (!form.logradouro.trim()) faltando.push("logradouro");
    if (!form.numero.trim()) faltando.push("numero");
    if (!form.bairro.trim()) faltando.push("bairro");
    if (!form.cidade.trim()) faltando.push("cidade");
    if (!form.estado.trim()) faltando.push("estado");
    return faltando;
  };

  /** Valida todos os campos obrigatórios da etapa de endereço (dados pessoais + endereço). */
  const validarEtapaEndereco = (): boolean => {
    const faltando: string[] = [];
    if (!form.nome.trim()) faltando.push("nome");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) faltando.push("email");
    if (onlyDigits(form.telefone).length < 10) faltando.push("telefone");
    if (!validateCPF(form.cpf)) faltando.push("cpf");
    faltando.push(...enderecoIncompleto());
    setErrosEndereco(faltando);
    if (faltando.length > 0) {
      toast.error("Preencha os campos destacados para continuar.");
      return false;
    }
    return true;
  };

  const handleFinalizar = async () => {
    // validações
    if (!form.nome.trim()) return toast.error("Informe seu nome");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error("Email inválido");
    if (onlyDigits(form.telefone).length < 10) return toast.error("Telefone inválido");
    if (!validateCPF(form.cpf)) return toast.error("CPF inválido");
    const faltandoEndereco = enderecoIncompleto();
    if (faltandoEndereco.length > 0) {
      setErrosEndereco(faltandoEndereco);
      return toast.error("Preencha o endereço completo");
    }
    setErrosEndereco([]);

    if (!freteSelecionado) return toast.error("Selecione uma opção de frete");

    trackPixel("InitiateCheckout", { content_type: "product" });
    setEnviando(true);
    try {
      // Salva dados do comprador no perfil quando logado
      if (user?.id && !isAnonymous) {
        await supabase
          .from("user_profiles")
          .update({
            nome_completo: form.nome.trim(),
            telefone: onlyDigits(form.telefone),
            cpf: onlyDigits(form.cpf),
          } as never)
          .eq("id", user.id);
      }

      const origin = window.location.origin;
      const bodyBase = {
        atribuicao: getAtribuicao(),
        success_url: `${origin}/samkhya/obrigado?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/samkhya?checkout=cancelado`,
        user_id: isAnonymous ? null : (user?.id ?? null),
        itens: itens.map((it) => ({
          slug: it.slug,
          tipo: it.tipo,
          nome: it.nome,
          quantidade: it.quantidade,
          preco_pix: Number(it.preco_pix),
          preco_normal: Number(it.preco_normal),
          stripe_price_id: it.stripe_price_id,
          peso_gramas: it.peso_gramas,
          ...(it.escolhas ? { escolhas: it.escolhas } : {}),
        })),
        frete: freteSelecionado.preco === 0
          ? { id: null, prazo_dias: null, preco: 0, nome: "Frete Grátis" }
          : {
              id: freteSelecionado.id,
              nome: freteSelecionado.nome,
              preco: freteSelecionado.preco,
              prazo_dias: freteSelecionado.prazo_dias,
            },
        comprador: {
          nome: form.nome.trim() || "Cliente",
          email: form.email.trim(),
          telefone: onlyDigits(form.telefone),
          cpf: onlyDigits(form.cpf),
        },
        endereco: {
          cep: onlyDigits(cep),
          logradouro: form.logradouro.trim(),
          numero: form.numero.trim(),
          complemento: form.complemento.trim(),
          bairro: form.bairro.trim(),
          cidade: form.cidade,
          estado: form.estado,
        },
        cupom: cupomAplicado && !cashBlack
          ? {
              cupom_id: cupomAplicado.cupom_id,
              codigo: cupomAplicado.codigo,
              desconto_calculado: descontoCupom,
              tipo_desconto: cupomAplicado.tipo_desconto,
              valor_desconto: cupomAplicado.valor_desconto,
            }
          : null,
      };

      if (metodoPagamento === "pix") {
        const { data, error } = await supabase.functions.invoke("create-pix-pagamento", {
          body: bodyBase,
        });
        if (error) throw new Error(await extrairMensagemErro(error, "Erro ao gerar o Pix"));
        if (data?.error) throw new Error(String(data.error));
        if (!data?.qr_code) throw new Error("Não foi possível gerar o código Pix");
        setPixData(data as PixData);
        try {
          localStorage.setItem(PIX_PENDENTE_KEY, (data as PixData).pedido_id);
        } catch {
          /* ignore */
        }
        setPixExpirado(false);
        setPixCopiado(false);
        setAgora(Date.now());
        setStep("pix");
        setEnviando(false);
        return;
      }

      if (metodoPagamento === "cartao") {
        const { data, error } = await supabase.functions.invoke("create-cartao-pagamento", {
          body: bodyBase,
        });
        if (error) throw new Error(await extrairMensagemErro(error, "Erro ao iniciar checkout"));
        if (data?.error) throw new Error(String(data.error));
        const url = data?.checkout_url;
        if (!url) throw new Error("URL de checkout não recebida");
        window.location.href = url;
        return;
      }

      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: bodyBase,
      });
      if (error) {
        // Tenta extrair a mensagem retornada pela edge function (ex.: erro de kit inválido)
        throw new Error(await extrairMensagemErro(error, "Erro ao iniciar checkout"));
      }
      const url = data?.url || data?.checkout_url;
      if (!url) throw new Error("URL de checkout não recebida");
      window.location.href = url;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Erro ao iniciar checkout";
      toast.error(msg);
      setEnviando(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && handleFecharDrawer()}>
      <SheetContent
        side="right"
        className="w-full h-[100dvh] max-h-[100dvh] sm:max-w-md flex flex-col p-0 [&>button]:top-[calc(1rem+env(safe-area-inset-top))]"
        style={{ background: samkhyaTokens.fundo }}
      >
        <SheetHeader className="px-5 pb-4 pt-[calc(1rem+env(safe-area-inset-top))] border-b" style={{ borderColor: samkhyaTokens.cardBorder }}>
          <SheetTitle
            className="text-lg flex items-center gap-2"
            style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
          >
            {step === "endereco" && (
              <button onClick={() => setStep("cart")} aria-label="Voltar">
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {step === "pagamento" && (
              <button onClick={() => setStep("endereco")} aria-label="Voltar">
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5" />
            {step === "cart"
              ? "Seu carrinho"
              : step === "pix"
                ? "Pagamento via Pix"
                : step === "pagamento"
                  ? "Forma de pagamento"
                  : "Dados de entrega"}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
          {step === "pix" && pixData ? (
            <div className="space-y-4">
              <div>
                <h3 className="text-xl" style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}>
                  Falta pagar
                </h3>
                <p className="text-xs mt-0.5" style={{ color: samkhyaTokens.textoSec }}>
                  Pedido {pixData.numero_pedido}
                </p>
              </div>

              <p className="text-2xl font-semibold" style={{ color: samkhyaTokens.ouroDark }}>
                {formatBRL(Number(pixData.total))}
              </p>

              {pixExpirado ? (
                <div
                  className="p-4 rounded-md space-y-3 text-center"
                  style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}` }}
                >
                  <p className="text-sm" style={{ color: samkhyaTokens.texto }}>
                    Este código Pix expirou.
                  </p>
                  <Button
                    onClick={gerarNovoCodigoPix}
                    disabled={renovandoPix}
                    className="w-full"
                    style={{ background: samkhyaTokens.roxo, color: "#fff" }}
                  >
                    {renovandoPix ? "Gerando..." : "Gerar novo código"}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex justify-center">
                    <div className="bg-white p-3 rounded-md" style={{ border: `1px solid ${samkhyaTokens.cardBorder}` }}>
                      <img
                        src={`data:image/png;base64,${pixData.qr_code_base64}`}
                        alt="QR Code Pix"
                        className="w-full"
                        style={{ maxWidth: 240 }}
                      />
                    </div>
                  </div>

                  <p className="text-sm text-center" style={{ color: samkhyaTokens.textoSec }}>
                    Abra o app do seu banco, escolha Pix e escaneie o código. Ou copie o código abaixo.
                  </p>

                  <div
                    className="p-3 rounded-md text-xs font-mono break-all max-h-28 overflow-y-auto"
                    style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}`, color: samkhyaTokens.texto }}
                  >
                    {pixData.qr_code}
                  </div>

                  <Button
                    onClick={copiarPix}
                    className="w-full"
                    style={{ background: samkhyaTokens.ouro, color: "#fff" }}
                  >
                    {pixCopiado ? "Copiado!" : "Copiar código Pix"}
                  </Button>

                  <p className="text-sm text-center" style={{ color: samkhyaTokens.texto }}>
                    Faltam {fmtContador(segundosRestantes)}
                  </p>
                </>
              )}

              <p className="text-xs text-center" style={{ color: samkhyaTokens.textoSec }}>
                Assim que o pagamento cair, esta tela avança sozinha. Mandamos o código também no seu email.
              </p>
            </div>
          ) : itens.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-16">
              <ShoppingBag className="h-12 w-12" style={{ color: samkhyaTokens.textoSec }} />
              <p style={{ color: samkhyaTokens.textoSec }}>Seu carrinho está vazio</p>
              <Button
                onClick={() => {
                  fecharCarrinho();
                  navigate("/samkhya");
                }}
                style={{ background: samkhyaTokens.roxo, color: "#fff" }}
              >
                Ver produtos
              </Button>
            </div>
          ) : step === "cart" ? (
            <div className="space-y-5">
              {freteConfig?.frete_gratis_ativo && (() => {
                const min = freteConfig.frete_gratis_minimo;
                const desbloqueado = subtotal >= min;
                const falta = Math.max(0, min - subtotal);
                const pct = Math.min(100, (subtotal / min) * 100);
                return (
                  <div
                    className="p-3 rounded-md"
                    style={{
                      background: desbloqueado ? "#E8F5E9" : samkhyaTokens.cardBg,
                      border: `1px solid ${desbloqueado ? "#66BB6A" : samkhyaTokens.cardBorder}`,
                    }}
                  >
                    <p className="text-sm font-medium" style={{ color: desbloqueado ? "#2E7D32" : samkhyaTokens.texto }}>
                      {desbloqueado
                        ? "🎉 Frete grátis desbloqueado!"
                        : `Faltam ${formatBRL(falta)} para ganhar frete grátis`}
                    </p>
                    {!desbloqueado && (
                      <div className="mt-2 h-1.5 w-full rounded-full overflow-hidden" style={{ background: samkhyaTokens.cardBorder }}>
                        <div
                          className="h-full transition-all"
                          style={{ width: `${pct}%`, background: samkhyaTokens.ouro }}
                        />
                      </div>
                    )}
                  </div>
                );
              })()}
              <ul className="space-y-3">
              {itens.map((it) => {
                  const cartKey = getCartKey(it);
                  return (
                  <li
                    key={cartKey}
                    className="flex gap-3 p-3 rounded-md"
                    style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}` }}
                  >
                    <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden bg-white flex items-center justify-center">
                      {it.imagem_url ? (
                        <img src={it.imagem_url} alt={it.nome} className="max-w-full max-h-full object-contain"  loading="lazy" decoding="async" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-tight" style={{ color: samkhyaTokens.texto }}>
                            {it.nome}
                          </p>
                          {it.escolhas_label && (
                            <p className="text-xs mt-0.5" style={{ color: samkhyaTokens.textoSec }}>
                              {it.escolhas_label}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => removerItem(cartKey)}
                          aria-label="Remover"
                          className="text-muted-foreground hover:text-destructive shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 border rounded" style={{ borderColor: samkhyaTokens.cardBorder }}>
                          <button
                            onClick={() => atualizarQuantidade(cartKey, it.quantidade - 1)}
                            className="px-2 py-1 hover:bg-black/5"
                            aria-label="Diminuir"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-sm min-w-[1.5rem] text-center">{it.quantidade}</span>
                          <button
                            onClick={() => atualizarQuantidade(cartKey, it.quantidade + 1)}
                            className="px-2 py-1 hover:bg-black/5"
                            aria-label="Aumentar"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-medium" style={{ color: samkhyaTokens.ouroDark }}>
                          {formatBRL(Number(it.preco_pix) * it.quantidade)}
                        </span>
                      </div>
                    </div>
                  </li>
                  );
                })}
              </ul>

              <div className="pt-4"><CreditoNoCarrinho /></div>

              <div className="pt-4 border-t" style={{ borderColor: samkhyaTokens.cardBorder }}>
                <Label className="text-sm" style={{ color: samkhyaTokens.texto }}>
                  Calcular frete
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    placeholder="CEP"
                    value={cep}
                    onChange={(e) => setCep(maskCEP(e.target.value))}
                    inputMode="numeric"
                  />
                  <Button
                    onClick={handleCalcularFrete}
                    disabled={calculandoFrete || onlyDigits(cep).length !== 8}
                    style={{ background: samkhyaTokens.roxo, color: "#fff" }}
                  >
                    {calculandoFrete ? "..." : "Calcular"}
                  </Button>
                </div>

                {cepErro && (
                  <p className="text-xs mt-2 text-red-600">{cepErro}</p>
                )}



                {opcoesFrete.some((o) => String(o.id) === "gratis" || o.frete_gratis) && (
                  <div
                    className="mt-3 p-2 rounded text-sm font-medium text-center"
                    style={{ background: "#E8F5E9", border: "1px solid #66BB6A", color: "#2E7D32" }}
                  >
                    🎉 Seu pedido tem frete grátis!
                  </div>
                )}
                {opcoesFrete.length > 0 && (
                  <RadioGroup value={freteId} onValueChange={setFreteId} className="mt-3 space-y-2">
                    {opcoesFrete.map((op) => (
                      <label
                        key={op.id}
                        className="flex items-center gap-3 p-2 rounded cursor-pointer"
                        style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}` }}
                      >
                        <RadioGroupItem value={String(op.id)} id={`frete-${op.id}`} />
                        <div className="flex-1 flex justify-between items-center">
                          <div>
                            <p className="text-sm" style={{ color: samkhyaTokens.texto }}>{op.empresa ? `${op.empresa} ${op.nome}` : op.nome}</p>
                            <p className="text-xs" style={{ color: samkhyaTokens.textoSec }}>
                              {op.prazo_dias} {op.prazo_dias === 1 ? "dia útil" : "dias úteis"}
                            </p>
                          </div>
                          <span className="text-sm font-medium" style={{ color: samkhyaTokens.ouroDark }}>
                            {formatBRL(op.preco)}
                          </span>
                        </div>
                      </label>
                    ))}
                  </RadioGroup>
                )}
              </div>
            </div>
          ) : step === "endereco" ? (
            <div className="space-y-3">
              {/* CEP resumo — já preenchido na etapa anterior */}
              <div className="flex items-center justify-between p-3 rounded-md" style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}` }}>
                <div>
                  <p className="text-xs" style={{ color: samkhyaTokens.textoSec }}>CEP de entrega</p>
                  <p className="text-sm font-medium" style={{ color: samkhyaTokens.texto }}>{cep || "—"}</p>
                </div>
                <button
                  onClick={() => setStep("cart")}
                  className="text-xs underline"
                  style={{ color: samkhyaTokens.roxo }}
                  type="button"
                >
                  Alterar
                </button>
              </div>
              {cepErro && (
                <p className="text-xs text-red-600">{cepErro}</p>
              )}

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <Label htmlFor="nome">Nome completo</Label>
                  <Input id="nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className={errosEndereco.includes("nome") ? "border-red-500" : undefined} />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={errosEndereco.includes("email") ? "border-red-500" : undefined} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="tel">Telefone</Label>
                    <Input id="tel" value={form.telefone} onChange={(e) => setForm({ ...form, telefone: maskTel(e.target.value) })} inputMode="numeric" className={errosEndereco.includes("telefone") ? "border-red-500" : undefined} />
                  </div>
                  <div>
                    <Label htmlFor="cpf">CPF</Label>
                    <Input id="cpf" value={form.cpf} onChange={(e) => setForm({ ...form, cpf: maskCPF(e.target.value) })} inputMode="numeric" className={errosEndereco.includes("cpf") ? "border-red-500" : undefined} />
                  </div>
                </div>
                {errosEndereco.length > 0 && (
                  <p className="text-xs text-red-600">
                    Preencha os campos destacados para continuar.
                  </p>
                )}
                <div>
                  <Label htmlFor="log">Logradouro</Label>
                  <Input id="log" value={form.logradouro} onChange={(e) => setForm({ ...form, logradouro: e.target.value })} className={errosEndereco.includes("logradouro") ? "border-red-500" : undefined} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="num">Número</Label>
                    <Input id="num" value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} className={errosEndereco.includes("numero") ? "border-red-500" : undefined} />
                  </div>
                  <div>
                    <Label htmlFor="comp">Complemento</Label>
                    <Input id="comp" value={form.complemento} onChange={(e) => setForm({ ...form, complemento: e.target.value })} />
                  </div>
                </div>
                <div>
                  <Label htmlFor="bairro">Bairro</Label>
                  <Input id="bairro" value={form.bairro} onChange={(e) => setForm({ ...form, bairro: e.target.value })} className={errosEndereco.includes("bairro") ? "border-red-500" : undefined} />
                </div>
                <div className="grid grid-cols-[1fr_80px] gap-3">
                  <div>
                    <Label htmlFor="cid">Cidade</Label>
                    <Input id="cid" value={form.cidade} onChange={(e) => setForm({ ...form, cidade: e.target.value })} className={errosEndereco.includes("cidade") ? "border-red-500" : undefined} />
                  </div>
                  <div>
                    <Label htmlFor="uf">UF</Label>
                    <Input id="uf" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} maxLength={2} className={errosEndereco.includes("estado") ? "border-red-500" : undefined} />
                  </div>
                </div>

              </div>

              <Button
                onClick={() => {
                  if (validarEtapaEndereco()) {
                    setErrosEndereco([]);
                    setStep("pagamento");
                  }
                }}
                className="w-full"
                style={{ background: samkhyaTokens.ouro, color: "#fff" }}
              >
                Continuar
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <CreditoNoCarrinho />
              {/* Resumo do pedido (na Cash Black os valores aparecem em cada opção) */}
              <div className={`space-y-2 p-3 rounded-md ${cashBlack ? "hidden" : ""}`} style={{ background: samkhyaTokens.cardBg, border: `1px solid ${samkhyaTokens.cardBorder}` }}>
                <div className="flex justify-between text-sm">
                  <span style={{ color: samkhyaTokens.textoSec }}>Subtotal</span>
                  <span style={{ color: samkhyaTokens.texto }}>{formatBRL(subtotal)}</span>
                </div>
                {freteSelecionado && (
                  <div className="flex justify-between text-sm">
                    <span style={{ color: samkhyaTokens.textoSec }}>Frete</span>
                    <span style={{ color: freteSelecionado.preco === 0 ? "#2E7D32" : samkhyaTokens.texto, fontWeight: freteSelecionado.preco === 0 ? 600 : 400 }}>
                      {freteSelecionado.preco === 0 ? "Grátis" : formatBRL(freteSelecionado.preco)}
                    </span>
                  </div>
                )}
                {cupomAplicado && descontoCupom > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-700">Cupom {cupomAplicado.codigo}</span>
                    <span className="text-emerald-700">−{formatBRL(descontoCupom)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-medium pt-2 border-t" style={{ borderColor: samkhyaTokens.cardBorder }}>
                  <span style={{ color: samkhyaTokens.texto }}>Total</span>
                  <span style={{ color: samkhyaTokens.ouroDark }}>{formatBRL(total)}</span>
                </div>
              </div>

              {/* Forma de pagamento */}
              {cashBlack ? (() => {
                const frete = freteSelecionado?.preco ?? 0;
                const totalCartao = subtotalNormal + frete;
                const totalPix = subtotal + frete;
                const opcao = (id: "cartao" | "pix", conteudo: React.ReactNode) => (
                  <label
                    className="flex items-start gap-3 p-3 rounded-lg cursor-pointer"
                    style={{ background: "#fff", border: `${metodoPagamento === id ? 2 : 1}px solid ${metodoPagamento === id ? samkhyaTokens.roxo : samkhyaTokens.cardBorder}` }}
                  >
                    <RadioGroupItem value={id} id={`pag-${id}`} className="mt-1" />
                    <div className="flex-1 min-w-0 space-y-1">{conteudo}</div>
                  </label>
                );
                return (
                  <div className="pt-1 space-y-3">
                    <div className="flex flex-wrap items-center justify-center gap-2 rounded-md px-3 py-2 text-xs" style={{ background: samkhyaTokens.roxoDark, color: samkhyaTokens.footerTexto }}>
                      <span><strong>CASH BLACK</strong> termina em</span>
                      {Number.isFinite(cbFim) && <Relogio fimMs={cbFim} pequeno />}
                    </div>
                    <p className="text-sm" style={{ color: samkhyaTokens.texto }}>Você escolhe como prefere aproveitar a Cash Black:</p>
                    <RadioGroup value={metodoPagamento} onValueChange={(v) => setMetodoPagamento(v as "pix" | "cartao")} className="space-y-2">
                      {opcao("cartao", <>
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-semibold" style={{ color: samkhyaTokens.roxo }}>Cash Black · Cartão em até 3x</p>
                          <p className="text-sm font-semibold whitespace-nowrap" style={{ color: samkhyaTokens.texto }}>{brl(totalCartao)}</p>
                        </div>
                        <span className="inline-block rounded px-2 py-0.5 text-[11px] font-semibold" style={{ background: samkhyaTokens.ouro, color: "#fff" }}>{brl(subtotalNormal)} em crédito</span>
                        <p className="text-xs leading-snug" style={{ color: samkhyaTokens.textoSec }}>
                          Você paga {brl(totalCartao)}, já com o frete, e ganha {brl(subtotalNormal)} em crédito para cursos e assinatura do Portal.
                        </p>
                        <Link to={linkCashBlack(itens)} onClick={fecharCarrinho} className="text-xs font-semibold underline" style={{ color: samkhyaTokens.ouroText }}>Veja o que pode comprar ›</Link>
                      </>)}
                      {opcao("pix", <>
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-semibold" style={{ color: samkhyaTokens.roxo }}>Pix com 20% de desconto</p>
                          <p className="text-sm whitespace-nowrap">
                            <span className="line-through mr-1" style={{ color: samkhyaTokens.textoSec }}>{brl(totalCartao)}</span>
                            <span className="font-semibold" style={{ color: samkhyaTokens.texto }}>{brl(totalPix)}</span>
                          </p>
                        </div>
                        <span className="inline-block rounded px-2 py-0.5 text-[11px] font-semibold" style={{ background: samkhyaTokens.roxoLight, color: samkhyaTokens.roxo }}>Pague só {brl(totalPix)}</span>
                        <p className="text-xs leading-snug" style={{ color: samkhyaTokens.textoSec }}>
                          Você economiza {brl(subtotalNormal - subtotal)} nos produtos. O frete continua igual. Nesta opção, não ganha crédito.
                        </p>
                      </>)}
                    </RadioGroup>
                  </div>
                );
              })() : (
              <div className="pt-1">
                <Label className="text-sm" style={{ color: samkhyaTokens.texto }}>
                  Forma de pagamento
                </Label>
                <RadioGroup
                  value={metodoPagamento}
                  onValueChange={(v) => setMetodoPagamento(v as "pix" | "cartao" | "boleto")}
                  className="mt-2 space-y-2"
                >
                  {[
                    { id: "pix", nome: "Pix", desc: "Aprovação na hora" },
                    { id: "cartao", nome: "Cartão de crédito", desc: "Em até 3x sem juros" },
                    { id: "boleto", nome: "Boleto", desc: "Vence em 3 dias úteis" },
                  ].map((op) => (
                    <label
                      key={op.id}
                      className="flex items-center gap-3 p-2 rounded cursor-pointer"
                      style={{ background: "#fff", border: `1px solid ${samkhyaTokens.cardBorder}` }}
                    >
                      <RadioGroupItem value={op.id} id={`pag-${op.id}`} />
                      <div className="flex-1">
                        <p className="text-sm" style={{ color: samkhyaTokens.texto }}>{op.nome}</p>
                        <p className="text-xs" style={{ color: samkhyaTokens.textoSec }}>{op.desc}</p>
                      </div>
                    </label>
                  ))}
                </RadioGroup>
              </div>
              )}

              <Button
                onClick={handleFinalizar}
                disabled={enviando}
                className="w-full"
                style={{ background: samkhyaTokens.ouro, color: "#fff" }}
              >
                {enviando
                  ? "Processando..."
                  : metodoPagamento === "pix" && !cashBlack
                    ? "Pagar com Pix"
                    : "Ir para o pagamento"}
              </Button>

              <button
                type="button"
                onClick={() => setStep("endereco")}
                className="text-xs underline flex items-center gap-1 mx-auto"
                style={{ color: samkhyaTokens.roxo }}
              >
                <ChevronLeft className="h-3 w-3" /> Voltar e revisar o endereço
              </button>
            </div>
          )}
        </div>

        {itens.length > 0 && step === "cart" && (
          <div className="border-t px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] space-y-3" style={{ borderColor: samkhyaTokens.cardBorder, background: samkhyaTokens.cardBg }}>
            <div className="flex justify-between text-sm">
              <span style={{ color: samkhyaTokens.textoSec }}>Subtotal</span>
              <span style={{ color: samkhyaTokens.texto }}>{formatBRL(subtotal)}</span>
            </div>
            {freteSelecionado && (
              <div className="flex justify-between text-sm">
                <span style={{ color: samkhyaTokens.textoSec }}>Frete</span>
                <span style={{ color: freteSelecionado.preco === 0 ? "#2E7D32" : samkhyaTokens.texto, fontWeight: freteSelecionado.preco === 0 ? 600 : 400 }}>
                  {freteSelecionado.preco === 0 ? "Grátis" : formatBRL(freteSelecionado.preco)}
                </span>
              </div>
            )}

            {/* Cupom de desconto (escondido durante a Cash Black) */}
            {!cashBlack && (
            <div className="pt-2 border-t" style={{ borderColor: samkhyaTokens.cardBorder }}>
              {cupomAplicado ? (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-emerald-700">
                    Cupom {cupomAplicado.codigo} — −{formatBRL(descontoCupom)}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoverCupom}
                    className="text-xs underline"
                    style={{ color: samkhyaTokens.textoSec }}
                  >
                    Remover
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Código do cupom"
                      value={cupomCodigo}
                      onChange={(e) => setCupomCodigo(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAplicarCupom();
                        }
                      }}
                      className="h-9 text-sm"
                    />
                    <Button
                      type="button"
                      onClick={handleAplicarCupom}
                      disabled={validandoCupom || !cupomCodigo.trim()}
                      variant="outline"
                      className="h-9"
                    >
                      {validandoCupom ? "..." : "Aplicar"}
                    </Button>
                  </div>
                  {cupomErro && (
                    <p className="text-xs mt-1 text-red-600">{cupomErro}</p>
                  )}
                </>
              )}
            </div>
            )}

            <div className="flex justify-between text-base font-medium pt-2 border-t" style={{ borderColor: samkhyaTokens.cardBorder }}>
              <span style={{ color: samkhyaTokens.texto }}>Total</span>
              <span style={{ color: samkhyaTokens.ouroDark }}>{formatBRL(total)}</span>
            </div>

            <Button
              onClick={async () => {
                if (freteSelecionado) {
                  setStep("endereco");
                  return;
                }

                if (onlyDigits(cep).length === 8 && opcoesFrete.length === 0 && !calculandoFrete) {
                  await handleCalcularFrete();
                  toast.info("Escolha a opção de frete e toque em Continuar novamente.");
                } else if (onlyDigits(cep).length !== 8) {
                  toast.error("Digite seu CEP e toque em Calcular para ver o frete.");
                } else {
                  toast.error("Escolha uma opção de frete para continuar.");
                }
              }}
              className="w-full"
              style={{ background: samkhyaTokens.ouro, color: "#fff" }}
            >
              Continuar
            </Button>
            {!freteSelecionado && (
              <p className="text-xs text-center" style={{ color: samkhyaTokens.textoSec }}>
                Calcule o frete acima para continuar.
              </p>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartDrawer;
