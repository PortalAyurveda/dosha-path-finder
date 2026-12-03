import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/contexts/UserContext";
import { CARRINHO_CREDITO_KEY } from "@/lib/creditoAjuda";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ExternalLink, FileDown, Copy, CheckCheck } from "lucide-react";
import SamkhyaLayout from "@/components/samkhya/SamkhyaLayout";
import { samkhyaTokens } from "@/components/samkhya/tokens";
import { supabase } from "@/integrations/supabase/client";
import StatusTimeline from "@/components/samkhya/pedido/StatusTimeline";
import StatusBadge from "@/components/samkhya/pedido/statusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";

interface ItemPedido {
  nome: string;
  quantidade: number;
  preco_pix?: number;
  preco_unitario?: number;
  preco?: number;
  imagem_url?: string | null;
}

interface PedidoDetalhe {
  numero_pedido: string;
  comprador_nome: string;
  comprador_email_mascarado: string;
  itens: ItemPedido[];
  subtotal: number;
  frete_valor: number;
  total: number;
  metodo_pagamento: string;
  frete_servico?: string | null;
  endereco_entrega: {
    cep?: string;
    logradouro?: string;
    numero?: string;
    complemento?: string;
    bairro?: string;
    cidade?: string;
    estado?: string;
  };
  created_at: string;
  paid_at?: string | null;
  status_label: string;
  status_etapa: number;
  status_descricao?: string | null;
  rastreio_codigo?: string | null;
  rastreio_url?: string | null;
  entregue_at?: string | null;
  boleto_url?: string | null;
  nfe_url?: string | null;
  nfe_numero?: string | null;
  pix_qr_code?: string | null;
  pix_expira_em?: string | null;
  pix_expirado?: boolean | null;
}

const fmtBRL = (n: number) =>
  (n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const fmtDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";

const SamkhyaPedido = () => {
  const { session_id } = useParams<{ session_id: string }>();
  const { limparCarrinho } = useCart();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, isAnonymous } = useUser();
  const [mudarAberto, setMudarAberto] = useState(false);
  const [mudando, setMudando] = useState(false);
  const [erroMudar, setErroMudar] = useState<string | null>(null);
  const tocarRetirar = () => {
    if (!user || isAnonymous) {
      navigate(`/entrar?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    setErroMudar(null);
    setMudarAberto(true);
  };
  const mudarPedido = async () => {
    setMudando(true); setErroMudar(null);
    try {
      const { data, error } = await supabase.rpc("cashback_desfazer_pedido" as never, { p_pedido_id: session_id } as never);
      const d = (data ?? {}) as { ok?: boolean; erro?: string; error?: string; mensagem?: string; itens?: { slug: string; quantidade: number }[] };
      if (error || d.ok === false) {
        setErroMudar(error?.message || d.mensagem || d.erro || d.error || "Não foi possível mudar o pedido.");
        return;
      }
      await qc.invalidateQueries({ queryKey: ["meu_cashback"] });
      const lista = (d.itens ?? []).map((i) => ({ key: "", slug: i.slug, quantidade: Number(i.quantidade) || 1 }));
      try { sessionStorage.setItem(CARRINHO_CREDITO_KEY, JSON.stringify(lista)); } catch { /* sem armazenamento */ }
      setMudarAberto(false);
      navigate(`/usar-credito?aba=samkhya&do=carrinho&t=${Date.now()}`);
    } catch {
      setErroMudar("Não foi possível mudar o pedido. Tente de novo.");
    } finally {
      setMudando(false);
    }
  };
  const [pedido, setPedido] = useState<PedidoDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pixCopiado, setPixCopiado] = useState(false);
  const [pixCodigo, setPixCodigo] = useState<string | null>(null);
  const [pixExpirado, setPixExpirado] = useState(false);
  const [renovandoPix, setRenovandoPix] = useState(false);

  const pagoCredito = !!pedido && pedido.metodo_pagamento === "pix" && Number(pedido.subtotal) === 0 && (pedido.itens?.length ?? 0) > 0;
  const valorProdutos = pagoCredito ? pedido!.itens.reduce((s, it) => s + (it.preco_unitario ?? it.preco_pix ?? it.preco ?? 0) * it.quantidade, 0) : 0;
  const aguardandoPix = !!pedido && pedido.metodo_pagamento === "pix" && Number(pedido.total) > 0 && pedido.status_etapa >= 0 && pedido.status_etapa < 2 && !pedido.paid_at;
  const pagoComCredito = pagoCredito ? Math.max(0, valorProdutos + Number(pedido!.frete_valor || 0) - Number(pedido!.total || 0)) : 0;

  useEffect(() => {
    setPixCodigo(pedido?.pix_qr_code ?? null);
    setPixExpirado(Boolean(pedido?.pix_expirado));
  }, [pedido]);

  const copiarPix = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setPixCopiado(true);
      setTimeout(() => setPixCopiado(false), 2000);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const gerarNovoPix = async () => {
    if (!session_id) return;
    setRenovandoPix(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-pix-pagamento", {
        body: { renovar_pedido_id: session_id },
      });
      if (error) throw new Error(error.message || "Erro ao gerar novo código");
      if ((data as any)?.error) throw new Error(String((data as any).error));
      setPixCodigo((data as any)?.qr_code ?? null);
      setPixExpirado(false);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Erro ao gerar novo código");
    } finally {
      setRenovandoPix(false);
    }
  };

  useEffect(() => {
    if (!session_id) return;
    setLoading(true);
    setNotFound(false);
    supabase.functions
      .invoke("buscar-pedido", { body: { session_id } })
      .then(({ data, error }) => {
        if (error || !data || (data as any).error) {
          setNotFound(true);
          setPedido(null);
        } else {
          setPedido(data as PedidoDetalhe);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [session_id]);

  useEffect(() => {
    if (pedido && pedido.status_etapa >= 2 && !(pedido.metodo_pagamento === "pix" && Number(pedido.subtotal) === 0)) limparCarrinho();
  }, [pedido, limparCarrinho]);

  const copyRastreio = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Código copiado");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  return (
    <>
      <Helmet>
        <title>Acompanhe seu pedido — Loja Samkhya</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <SamkhyaLayout>
        <div className="max-w-3xl mx-auto py-6 md:py-10">
          <Link
            to="/samkhya"
            className="inline-flex items-center gap-1 text-sm mb-4 hover:opacity-70"
            style={{ color: samkhyaTokens.textoSec }}
          >
            <ArrowLeft className="w-4 h-4" /> Voltar à loja
          </Link>

          {loading && (
            <div className="space-y-4">
              <Skeleton className="h-10 w-2/3" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          )}

          {!loading && notFound && (
            <div
              className="rounded-lg border p-8 text-center"
              style={{ borderColor: samkhyaTokens.cardBorder, background: "#fff" }}
            >
              <h1
                className="text-2xl mb-2"
                style={{
                  color: samkhyaTokens.roxo,
                  fontFamily: samkhyaTokens.fonteTitulo,
                }}
              >
                Pedido não encontrado
              </h1>
              <p style={{ color: samkhyaTokens.textoSec }} className="mb-6">
                Verifique o link recebido por email ou volte à loja.
              </p>
              <Link
                to="/samkhya"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-md text-white text-sm font-medium"
                style={{ background: samkhyaTokens.roxo }}
              >
                Ir à loja
              </Link>
            </div>
          )}

          {!loading && pedido && (
            <div className="space-y-6">
              {aguardandoPix && (
                <section className="rounded-lg border-2 p-5 bg-white" style={{ borderColor: samkhyaTokens.ouro, color: samkhyaTokens.texto }}>
                  <p className="text-xl md:text-2xl font-bold" style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}>
                    Falta pagar {fmtBRL(Number(pedido.total))} para enviar o pedido.
                  </p>
                  {pagoCredito && <p className="mt-2 text-base">Você pode pagar o Pix abaixo ou voltar e retirar um produto.</p>}
                  <div className="mt-4 rounded-lg p-4" style={{ background: samkhyaTokens.cardBg }}>
                    <div className="text-sm">Valor do Pix</div>
                    <div className="text-2xl font-bold" style={{ color: samkhyaTokens.roxo }}>{fmtBRL(Number(pedido.total))}</div>
                    {pixCodigo ? (
                      <>
                        <div className="mt-3 p-2 rounded text-xs font-mono break-all max-h-24 overflow-y-auto bg-white">{pixCodigo}</div>
                        <button type="button" onClick={() => copiarPix(pixCodigo)} className="mt-3 w-full min-h-12 rounded-full px-4 text-white text-base font-semibold" style={{ background: samkhyaTokens.roxo }}>
                          {pixCopiado ? "Copiado!" : "Copiar código Pix"}
                        </button>
                      </>
                    ) : (
                      <>
                        {pixExpirado && <p className="mt-3 text-sm">O código Pix deste pedido expirou.</p>}
                        <button type="button" onClick={gerarNovoPix} disabled={renovandoPix} className="mt-3 w-full min-h-12 rounded-full px-4 text-white text-base font-semibold disabled:opacity-60" style={{ background: samkhyaTokens.roxo }}>
                          {renovandoPix ? "Gerando..." : "Gerar código Pix"}
                        </button>
                      </>
                    )}
                  </div>
                  <ol className="mt-4 space-y-1 text-base">
                    <li>1. Toque em Copiar código Pix.</li>
                    <li>2. Abra o aplicativo do seu banco.</li>
                    <li>3. Escolha Pix e depois Pix Copia e Cola.</li>
                    <li>4. Cole o código e confirme.</li>
                  </ol>
                  {pagoCredito && (
                    <p className="mt-3 text-base font-semibold">Se você não pagar o Pix até o vencimento, o pedido será cancelado e o crédito voltará para você.</p>
                  )}
                  {pagoCredito && (
                    <button type="button" onClick={tocarRetirar} className="mt-4 w-full min-h-14 rounded-full border-2 bg-white px-4 text-lg font-semibold" style={{ borderColor: samkhyaTokens.roxo, color: samkhyaTokens.roxo }}>
                      Voltar e retirar um produto
                    </button>
                  )}
                  <Dialog open={mudarAberto} onOpenChange={(o) => !mudando && setMudarAberto(o)}>
                    <DialogContent className="max-w-md" style={{ color: samkhyaTokens.texto }}>
                      <DialogTitle className="text-2xl font-bold" style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}>Mudar o pedido?</DialogTitle>
                      <DialogDescription className="text-base" style={{ color: samkhyaTokens.texto }}>Este pedido será cancelado e o seu crédito volta na hora. Depois é só escolher os produtos de novo. Se você mudar, não pague o código Pix deste pedido.</DialogDescription>
                      {erroMudar && <p className="text-sm text-destructive" role="alert">{erroMudar}</p>}
                      <div className="mt-2 space-y-3">
                        <button type="button" disabled={mudando} onClick={mudarPedido} className="w-full min-h-14 rounded-full px-4 text-lg font-semibold text-white disabled:opacity-60" style={{ background: samkhyaTokens.ouro }}>
                          {mudando ? "Mudando..." : "Sim, mudar o pedido"}
                        </button>
                        <button type="button" disabled={mudando} onClick={() => setMudarAberto(false)} className="w-full min-h-14 rounded-full border-2 bg-white px-4 text-lg font-semibold" style={{ borderColor: samkhyaTokens.roxo, color: samkhyaTokens.roxo }}>
                          Não, vou pagar o Pix
                        </button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </section>
              )}
              {/* Header */}
              <header
                className="rounded-lg border p-5 md:p-6 bg-white"
                style={{ borderColor: samkhyaTokens.cardBorder }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <h1
                      className="text-2xl md:text-3xl"
                      style={{
                        color: samkhyaTokens.roxo,
                        fontFamily: samkhyaTokens.fonteTitulo,
                      }}
                    >
                      Pedido {pedido.numero_pedido}
                    </h1>
                    <p
                      className="text-xs mt-1"
                      style={{ color: samkhyaTokens.textoSec }}
                    >
                      Feito em {fmtDate(pedido.created_at)} ·{" "}
                      {pedido.comprador_email_mascarado}
                    </p>
                  </div>
                  <StatusBadge
                    etapa={pedido.status_etapa}
                    label={pedido.status_label}
                  />
                </div>

                <div className="pt-4 border-t" style={{ borderColor: samkhyaTokens.cardBorder }}>
                  <StatusTimeline
                    etapa={pedido.status_etapa}
                    metodoPagamento={pedido.metodo_pagamento}
                  />
                </div>

                {pedido.status_descricao && (
                  <p
                    className="text-sm mt-4 text-center md:text-left"
                    style={{ color: samkhyaTokens.textoSec }}
                  >
                    {pedido.status_descricao}
                  </p>
                )}
              </header>

              {/* Ações */}
              {(() => {
                const faltaFrete = pedido.metodo_pagamento === "pix" && Number(pedido.total) > 0 && !pixCodigo && !pixExpirado && pedido.status_etapa >= 0 && pedido.status_etapa < 2 && !pedido.paid_at;
                return faltaFrete && !aguardandoPix && (
                  <div className="rounded-lg border p-4 bg-white" style={{ borderColor: samkhyaTokens.cardBorder }}>
                    <p className="text-sm mb-3" style={{ color: samkhyaTokens.texto }}>Falta pagar o frete.</p>
                    <button type="button" onClick={gerarNovoPix} disabled={renovandoPix}
                      className="w-full min-h-11 rounded-md px-4 py-2 text-white text-sm font-medium disabled:opacity-60" style={{ background: samkhyaTokens.roxo }}>
                      {renovandoPix ? "Gerando..." : "Gerar código Pix"}
                    </button>
                  </div>
                );
              })()}
              {(pedido.boleto_url || pedido.rastreio_url || pedido.nfe_url || (!aguardandoPix && (pixCodigo || pixExpirado))) && (
                <div className="grid gap-3 md:grid-cols-2">
                  {!aguardandoPix && pixExpirado && !pixCodigo && (
                    <div
                      className="rounded-lg border p-4 bg-white"
                      style={{ borderColor: samkhyaTokens.cardBorder }}
                    >
                      <p className="text-sm mb-3" style={{ color: samkhyaTokens.texto }}>
                        O código Pix deste pedido expirou.
                      </p>
                      <button
                        type="button"
                        onClick={gerarNovoPix}
                        disabled={renovandoPix}
                        className="w-full rounded-md px-4 py-2 text-white text-sm font-medium disabled:opacity-60"
                        style={{ background: samkhyaTokens.roxo }}
                      >
                        {renovandoPix ? "Gerando..." : "Gerar novo código"}
                      </button>
                    </div>
                  )}
                  {!aguardandoPix && pixCodigo && (
                    <div
                      className="rounded-lg border p-4 bg-white"
                      style={{ borderColor: samkhyaTokens.cardBorder }}
                    >
                      <h2
                        className="text-base mb-2"
                        style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
                      >
                        Pagar com Pix
                      </h2>
                      <div
                        className="p-2 rounded text-xs font-mono break-all max-h-28 overflow-y-auto mb-3"
                        style={{ background: samkhyaTokens.cardBg, color: samkhyaTokens.texto }}
                      >
                        {pixCodigo}
                      </div>
                      <button
                        type="button"
                        onClick={() => copiarPix(pixCodigo)}
                        className="w-full rounded-md px-4 py-2 text-white text-sm font-medium"
                        style={{ background: samkhyaTokens.roxo }}
                      >
                        {pixCopiado ? "Copiado!" : "Copiar código Pix"}
                      </button>
                    </div>
                  )}
                  {pedido.boleto_url && (
                    <a
                      href={pedido.boleto_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg p-4 text-white font-medium flex items-center justify-between gap-3 hover:opacity-90 transition"
                      style={{ background: samkhyaTokens.roxo }}
                    >
                      <span>Pagar boleto</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  {pedido.rastreio_url && (
                    <div
                      className="rounded-lg border p-4 bg-white"
                      style={{ borderColor: samkhyaTokens.cardBorder }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <a
                          href={pedido.rastreio_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 font-medium hover:opacity-70"
                          style={{ color: samkhyaTokens.roxo }}
                        >
                          Rastrear envio <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      {pedido.rastreio_codigo && (
                        <button
                          type="button"
                          onClick={() => copyRastreio(pedido.rastreio_codigo!)}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs hover:opacity-70"
                          style={{ color: samkhyaTokens.textoSec }}
                        >
                          {copied ? (
                            <CheckCheck className="w-3.5 h-3.5" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          {pedido.rastreio_codigo}
                        </button>
                      )}
                    </div>
                  )}
                  {pedido.nfe_url && (
                    <a
                      href={pedido.nfe_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border p-4 bg-white flex items-center justify-between gap-3 hover:shadow transition"
                      style={{ borderColor: samkhyaTokens.cardBorder, color: samkhyaTokens.texto }}
                    >
                      <span className="font-medium inline-flex items-center gap-2">
                        <FileDown className="w-4 h-4" style={{ color: samkhyaTokens.ouro }} />
                        Baixar nota fiscal
                        {pedido.nfe_numero && (
                          <span
                            className="text-xs font-normal"
                            style={{ color: samkhyaTokens.textoSec }}
                          >
                            nº {pedido.nfe_numero}
                          </span>
                        )}
                      </span>
                    </a>
                  )}
                </div>
              )}

              {/* Itens */}
              <section
                className="rounded-lg border bg-white p-5"
                style={{ borderColor: samkhyaTokens.cardBorder }}
              >
                <h2
                  className="text-lg mb-4"
                  style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
                >
                  Itens
                </h2>
                <ul className="divide-y" style={{ borderColor: samkhyaTokens.cardBorder }}>
                  {pedido.itens?.map((it, idx) => {
                    const preco = pagoCredito ? (it.preco_unitario ?? it.preco_pix ?? it.preco ?? 0) : (it.preco_pix ?? it.preco ?? 0);
                    return (
                      <li key={idx} className="py-3 flex items-center gap-3">
                        {it.imagem_url && (
                          <img
                            src={it.imagem_url}
                            alt=""
                            className="w-12 h-12 rounded object-cover"
                           loading="lazy" decoding="async" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div
                            className="text-sm font-medium truncate"
                            style={{ color: samkhyaTokens.texto }}
                          >
                            {it.nome}
                          </div>
                          <div
                            className="text-xs"
                            style={{ color: samkhyaTokens.textoSec }}
                          >
                            {it.quantidade} × {fmtBRL(preco)}
                          </div>
                        </div>
                        <div
                          className="text-sm font-semibold"
                          style={{ color: samkhyaTokens.texto }}
                        >
                          {fmtBRL(preco * it.quantidade)}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              {/* Resumo + Endereço */}
              <div className="grid gap-4 md:grid-cols-2">
                <section
                  className="rounded-lg border bg-white p-5"
                  style={{ borderColor: samkhyaTokens.cardBorder }}
                >
                  <h2
                    className="text-base mb-3"
                    style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
                  >
                    Resumo
                  </h2>
                  <dl className="text-sm space-y-1.5">
                    <div className="flex justify-between">
                      <dt style={{ color: samkhyaTokens.textoSec }}>Subtotal</dt>
                      <dd>{fmtBRL(pagoCredito ? valorProdutos : pedido.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt style={{ color: samkhyaTokens.textoSec }}>
                        Frete{pedido.frete_servico ? ` (${pedido.frete_servico})` : ""}
                      </dt>
                      <dd>
                        {pedido.frete_valor > 0
                          ? fmtBRL(pedido.frete_valor)
                          : "Grátis"}
                      </dd>
                    </div>
                    {pagoCredito && pagoComCredito > 0 && (
                      <div className="flex justify-between text-green-700">
                        <dt>Pago com seu crédito</dt>
                        <dd>− {fmtBRL(pagoComCredito)}</dd>
                      </div>
                    )}
                    <div
                      className="flex justify-between pt-2 mt-2 border-t font-semibold text-base"
                      style={{ borderColor: samkhyaTokens.cardBorder, color: samkhyaTokens.roxo }}
                    >
                      <dt>Total</dt>
                      <dd>{fmtBRL(pedido.total)}</dd>
                    </div>
                  </dl>
                </section>

                <section
                  className="rounded-lg border bg-white p-5"
                  style={{ borderColor: samkhyaTokens.cardBorder }}
                >
                  <h2
                    className="text-base mb-3"
                    style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
                  >
                    Endereço de entrega
                  </h2>
                  <address
                    className="not-italic text-sm leading-relaxed"
                    style={{ color: samkhyaTokens.texto }}
                  >
                    <div>{pedido.comprador_nome}</div>
                    <div>
                      {pedido.endereco_entrega?.logradouro}
                      {pedido.endereco_entrega?.numero
                        ? `, ${pedido.endereco_entrega.numero}`
                        : ""}
                      {pedido.endereco_entrega?.complemento
                        ? ` — ${pedido.endereco_entrega.complemento}`
                        : ""}
                    </div>
                    <div>
                      {pedido.endereco_entrega?.bairro}
                      {pedido.endereco_entrega?.bairro ? " · " : ""}
                      {pedido.endereco_entrega?.cidade}/
                      {pedido.endereco_entrega?.estado}
                    </div>
                    {pedido.endereco_entrega?.cep && (
                      <div style={{ color: samkhyaTokens.textoSec }}>
                        CEP {pedido.endereco_entrega.cep}
                      </div>
                    )}
                  </address>
                </section>
              </div>
            </div>
          )}
        </div>
      </SamkhyaLayout>
    </>
  );
};

export default SamkhyaPedido;
