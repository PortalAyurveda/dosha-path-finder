import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle2 } from "lucide-react";
import SamkhyaLayout from "@/components/samkhya/SamkhyaLayout";
import { samkhyaTokens } from "@/components/samkhya/tokens";
import { useCart } from "@/contexts/CartContext";
import { trackPixelUmaVez } from "@/lib/metaPixel";
import { supabase } from "@/integrations/supabase/client";

const SamkhyaObrigado = () => {
  const { limparCarrinho } = useCart();
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const pedidoId = params.get("pedido");
  const trackingId = pedidoId || sessionId;

  useEffect(() => {
    limparCarrinho();
  }, [limparCarrinho]);

  // Purchase com o valor real do pedido, uma única vez por pedido.
  useEffect(() => {
    if (!trackingId) return;
    let ativo = true;
    supabase.functions
      .invoke("buscar-pedido", { body: { session_id: trackingId } })
      .then(({ data, error }) => {
        const d = data as { id?: string; numero_pedido?: string; total?: number | string } | null;
        const valor = Number(d?.total);
        if (!ativo || error || !d || !Number.isFinite(valor)) return;
        const pedido = String(d.id ?? trackingId);
        trackPixelUmaVez(`px_purchase_${pedido}`, "Purchase", {
          value: valor,
          currency: "BRL",
          content_type: "product",
          transaction_id: d.numero_pedido ?? pedido,
        });
      })
      .catch(() => {});
    return () => { ativo = false; };
  }, [trackingId]);

  return (
    <>
      <Helmet>
        <title>Obrigado pela sua compra — Loja Samkhya</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <SamkhyaLayout>
        <div className="max-w-xl mx-auto text-center py-16 md:py-24 flex flex-col items-center gap-6">
          <CheckCircle2 className="h-16 w-16" style={{ color: samkhyaTokens.ouro }} />
          <h1
            className="text-3xl md:text-4xl"
            style={{ color: samkhyaTokens.roxo, fontFamily: samkhyaTokens.fonteTitulo }}
          >
            Obrigado pela sua compra
          </h1>
          <p style={{ color: samkhyaTokens.textoSec }} className="text-base leading-relaxed">
            Seu pedido foi recebido com sucesso. Você receberá em breve um email com os detalhes da compra e o código de rastreio assim que despachado.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {trackingId && (
              <Link
                to={`/samkhya/pedido/${trackingId}`}
                className="inline-flex items-center justify-center px-6 py-3 rounded-md text-white text-sm font-medium transition-opacity hover:opacity-90"
                style={{ background: samkhyaTokens.roxo }}
              >
                Acompanhar meu pedido
              </Link>
            )}
            <Link
              to="/samkhya"
              className="inline-flex items-center justify-center px-6 py-3 rounded-md text-sm font-medium border transition hover:bg-white"
              style={{ borderColor: samkhyaTokens.roxo, color: samkhyaTokens.roxo }}
            >
              Voltar à loja
            </Link>
          </div>
        </div>
      </SamkhyaLayout>
    </>
  );
};

export default SamkhyaObrigado;
