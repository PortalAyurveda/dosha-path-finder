import { useNavigate } from "react-router-dom";
import { useUser } from "@/contexts/UserContext";
import { getCartKey, useCart } from "@/contexts/CartContext";
import { brl, useMeuCashback } from "@/lib/cashBlack";
import { CARRINHO_CREDITO_KEY, type ItemCarrinhoCredito } from "@/lib/creditoAjuda";
import { samkhyaTokens } from "@/components/samkhya/tokens";

/** Aviso no carrinho para quem tem crédito que vale na Samkhya. */
const CreditoNoCarrinho = () => {
  const { user, isAnonymous } = useUser();
  const logado = !!user && !isAnonymous;
  const { data } = useMeuCashback(logado);
  const { itens, fecharCarrinho } = useCart();
  const navigate = useNavigate();
  const valor = Number(data?.samkhya_e_portal) || 0;
  if (!logado || valor <= 0) return null;
  const cor = { color: samkhyaTokens.footerTexto };
  const pagar = () => {
    const lista: ItemCarrinhoCredito[] = itens.map((i) => ({ key: getCartKey(i), slug: i.slug, quantidade: i.quantidade, escolhas: i.escolhas }));
    try { sessionStorage.setItem(CARRINHO_CREDITO_KEY, JSON.stringify(lista)); } catch { /* sem armazenamento */ }
    fecharCarrinho();
    navigate(`/usar-credito?aba=samkhya&do=carrinho&t=${Date.now()}`);
  };
  return (
    <div className="flex flex-col gap-3 rounded-xl px-4 py-3 text-left sm:flex-row sm:items-center" style={{ background: samkhyaTokens.roxoDark, ...cor }} data-testid="faixa-credito">
      <p className="min-w-0 flex-1 text-sm font-bold leading-snug md:text-base" style={cor}>Você tem {brl(valor)} de crédito. Este carrinho não desconta o crédito.</p>
      <button type="button" onClick={pagar} className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-5 text-sm font-semibold"
        style={{ background: samkhyaTokens.footerTexto, color: samkhyaTokens.roxoDark }}>
        Pagar com meu crédito
      </button>
    </div>
  );
};
export default CreditoNoCarrinho;
