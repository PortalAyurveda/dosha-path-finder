import { usePaginaInexistente } from "@/hooks/usePaginaInexistente";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ChevronLeft } from "lucide-react";
import {
  lojaSupabase,
  type LojaProdutoComCategorias,
} from "@/integrations/supabase/loja-client";
import { supabase } from "@/integrations/supabase/client";
import SamkhyaLayout from "@/components/samkhya/SamkhyaLayout";
import PrecoDisplay from "@/components/samkhya/PrecoDisplay";
import { CashBlackProduto } from "@/components/cashblack/CashBlackProduto";
import BotaoWhatsApp from "@/components/samkhya/BotaoWhatsApp";
import BotaoAdicionarCarrinho from "@/components/samkhya/BotaoAdicionarCarrinho";
import TabsConteudo from "@/components/samkhya/TabsConteudo";
import TagsPropriedades from "@/components/samkhya/TagsPropriedades";
import MinimalProductCard from "@/components/samkhya/MinimalProductCard";
import ProdutoCarrossel from "@/components/samkhya/ProdutoCarrossel";
import { samkhyaTokens } from "@/components/samkhya/tokens";

const SamkhyaProduto = () => {
  const { slug } = useParams<{ slug: string }>();
  const [produto, setProduto] = useState<LojaProdutoComCategorias | null>(null);
  const [relacionados, setRelacionados] = useState<LojaProdutoComCategorias[]>([]);
  const [quemLevou, setQuemLevou] = useState<Array<{ slug: string; nome: string; preco: number; imagem: string | null; resumo: string | null; pontos?: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [inexistente, setInexistente] = useState(false);
  usePaginaInexistente(inexistente);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setNotFound(false);
      setInexistente(false);

      const { data: prod, error: erroProd } = await lojaSupabase
        .from("produtos")
        .select(`*, produto_categorias ( categorias ( slug, nome ) )`)
        .eq("slug", slug)
        .eq("ativo", true)
        .maybeSingle();

      if (cancelled) return;

      if (!prod) {
        setNotFound(true);
        if (!erroProd) setInexistente(true);
        setLoading(false);
        return;
      }

      const produtoTyped = prod as unknown as LojaProdutoComCategorias;
      setProduto(produtoTyped);

      // "Quem levou este também levou" — via RPC
      const { data: qlRaw } = await (supabase.rpc as any)("produtos_relacionados", {
        p_slug: slug,
        p_limite: 3,
      });
      if (!cancelled && Array.isArray(qlRaw)) {
        setQuemLevou(qlRaw as any);
      }






      // Relacionados — mesma 1ª categoria, exceto o atual
      const primeiraCategoriaSlug = produtoTyped.produto_categorias?.[0]?.categorias?.slug;
      if (primeiraCategoriaSlug) {
        const { data: relRaw } = await lojaSupabase
          .from("produtos")
          .select(`*, produto_categorias!inner ( categorias!inner ( slug, nome ) )`)
          .eq("ativo", true)
          .eq("produto_categorias.categorias.slug", primeiraCategoriaSlug)
          .neq("slug", slug)
          .limit(3);
        if (!cancelled && relRaw) {
          setRelacionados(relRaw as unknown as LojaProdutoComCategorias[]);
        }
      }

      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  return (
    <>
      <Helmet>
        <title>{produto ? `${produto.nome_display} — Loja Samkhya` : "Produto — Loja Samkhya"}</title>
        {produto && (
          <meta
            name="description"
            content={`${produto.nome_display} — produto Ayurvédico Samkhya. Compre via WhatsApp.`}
          />
        )}
      </Helmet>

      <SamkhyaLayout>
        <Link
          to="/samkhya"
          className="inline-flex items-center gap-1 text-sm mb-6 hover:underline"
          style={{ color: samkhyaTokens.roxo }}
        >
          <ChevronLeft className="h-4 w-4" /> Voltar para a loja
        </Link>

        {loading ? (
          <div className="animate-pulse grid md:grid-cols-2 gap-10">
            <div className="aspect-square rounded-lg" style={{ background: samkhyaTokens.roxoLight }} />
            <div className="space-y-4">
              <div className="h-8 w-2/3 rounded" style={{ background: samkhyaTokens.roxoLight }} />
              <div className="h-6 w-1/3 rounded" style={{ background: samkhyaTokens.roxoLight }} />
              <div className="h-32 rounded" style={{ background: samkhyaTokens.roxoLight }} />
            </div>
          </div>
        ) : notFound || !produto ? (
          <p style={{ color: samkhyaTokens.textoSec }}>
            Produto não encontrado. <Link to="/samkhya" className="underline">Voltar à loja</Link>.
          </p>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
              {/* Carrossel de imagens */}
              <ProdutoCarrossel
                imagens={
                  produto.imagens && produto.imagens.length > 0
                    ? produto.imagens
                    : produto.imagem_url
                      ? [produto.imagem_url]
                      : []
                }
                alt={produto.nome_display}
              />

              {/* Info + compra */}
              <div className="flex flex-col gap-10">
                <h1
                  className="text-2xl md:text-3xl leading-tight"
                  style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
                >
                  {produto.nome_display}
                </h1>

                <PrecoDisplay
                  precoNormal={Number(produto.preco_normal)}
                  precoPix={Number(produto.preco_pix)}
                  showParcelas
                  size="md"
                />
<CashBlackProduto slug={produto.slug} precoNormal={Number(produto.preco_normal)} precoPix={Number(produto.preco_pix)} />
                <Link
                  to="/politica-de-devolucao"
                  className="text-sm underline underline-offset-2"
                  style={{ color: samkhyaTokens.roxo }}
                >
                  Trocas e devoluções
                </Link>
                <div className="flex flex-col gap-3">
                  <BotaoAdicionarCarrinho
                    item={{
                      id: produto.id,
                      slug: produto.slug,
                      nome: produto.nome_display,
                      preco_normal: Number(produto.preco_normal),
                      preco_pix: Number(produto.preco_pix),
                      stripe_price_id: produto.stripe_price_id,
                      imagem_url: produto.imagem_url,
                      peso_gramas: (produto as unknown as { peso_gramas?: number }).peso_gramas ?? 0,
                      tipo: "produto",
                    }}
                    size="sm"
                    fullWidth
                  />
                  <BotaoWhatsApp produtoNome={produto.nome_display} size="sm" fullWidth />
                </div>

                {produto.tags_propriedades && produto.tags_propriedades.length > 0 && (
                  <div className="flex justify-center">
                    <TagsPropriedades tags={produto.tags_propriedades} />
                  </div>
                )}
              </div>
            </div>

            {/* Abas de conteúdo clínico — largura total, abaixo da foto/compra */}
            <div className="mt-12 md:mt-16 max-w-4xl mx-auto">
              <TabsConteudo descricaoProduto={produto.descricao_produto} />
              {(() => {
                const GENERICOS = new Set([
                  "anti", "kit", "pack", "para", "com", "sem", "the", "and", "que",
                  "geleia", "óleo", "oleo", "tonico", "tônico", "cha", "chá",
                  "infusao", "infusão", "extrato", "cápsula", "capsula", "capsulas",
                  "cápsulas", "pó", "po", "creme", "elixir", "samkhya",
                ]);
                const words = (produto.nome_display || "")
                  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                  .toLowerCase()
                  .replace(/[^a-z0-9\s]/g, " ")
                  .split(/\s+/)
                  .filter(Boolean);
                const chosen = words.find((w) => w.length >= 4 && !GENERICOS.has(w)) || words[0] || "";
                if (!chosen) return null;
                return (
                  <div className="mt-6 text-center">
                    <Link
                      to={`/pesquisa?q=${encodeURIComponent(chosen)}`}
                      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                    >
                      Aulas, receitas e artigos sobre este tema →
                    </Link>
                  </div>
                );
              })()}
            </div>

            {quemLevou.length > 0 && (
              <section className="mt-16 md:mt-24" aria-labelledby="quem-levou">
                <div className="text-center mb-8">
                  <h2
                    id="quem-levou"
                    className="text-2xl md:text-3xl font-light tracking-wide"
                    style={{
                      color: samkhyaTokens.roxo,
                      fontFamily: samkhyaTokens.fonteTitulo,
                    }}
                  >
                    Quem levou este também levou </h2>
                </div>
                <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0">
                  {quemLevou.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/samkhya/produto/${p.slug}`}
                      className="group flex-shrink-0 w-[70%] sm:w-[45%] md:w-auto snap-start flex flex-col items-center text-center transition-transform duration-200 hover:scale-[1.02]"
                    >
                      <div className="aspect-square w-full flex items-center justify-center p-4 overflow-hidden">
                        {p.imagem ? (
                          <img
                            src={p.imagem}
                            alt={p.nome}
                            loading="lazy"
              decoding="async"
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs" style={{ color: samkhyaTokens.textoSec }}>
                            Sem imagem
                          </span>
                        )}
                      </div>
                      <h3
                        className="mt-3"
                        style={{
                          color: samkhyaTokens.roxo,
                          fontFamily: samkhyaTokens.fonteCorpo,
                          fontSize: "18px",
                          fontWeight: 600,
                        }}
                      >
                        {p.nome}
                      </h3>
                      <p
                        className="mt-1"
                        style={{
                          color: samkhyaTokens.roxo,
                          fontFamily: samkhyaTokens.fonteCorpo,
                          fontSize: "15px",
                          fontWeight: 600,
                        }}
                      >
                        {Number(p.preco).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </p>
                      {p.resumo && (
                        <p
                          className="mt-1 px-2 line-clamp-1"
                          style={{
                            color: samkhyaTokens.textoSec,
                            fontFamily: samkhyaTokens.fonteCorpo,
                            fontSize: "13px",
                          }}
                        >
                          {p.resumo}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {relacionados.length > 0 && (
              <section className="mt-16 md:mt-24" aria-labelledby="relacionados">
                <div className="text-center mb-8">
                  <h2
                    id="relacionados"
                    className="text-2xl md:text-3xl font-light tracking-wide"
                    style={{
                      color: samkhyaTokens.roxo,
                      fontFamily: samkhyaTokens.fonteTitulo,
                    }}
                  >
                    Você também pode gostar </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
                  {relacionados.map((p) => (
                    <MinimalProductCard
                      key={p.id}
                      slug={p.slug}
                      nome={p.nome_display}
                      precoPix={Number(p.preco_pix)}
                      imagemUrl={p.imagem_url}
                      resumoCurto={p.resumo_curto ?? null}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </SamkhyaLayout>
    </>
  );
};

export default SamkhyaProduto;
