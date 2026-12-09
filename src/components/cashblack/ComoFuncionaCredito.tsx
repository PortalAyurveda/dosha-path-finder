import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { samkhyaTokens as t } from "@/components/samkhya/tokens";

type Linha = { ordem: number; assunto: string; resposta_curta: string | null };

/** "Como funciona seu crédito": linhas de portal_ajuda (categoria credito). */
const ComoFuncionaCredito = () => {
  const { data } = useQuery({
    queryKey: ["portal_ajuda", "credito"],
    queryFn: async () => {
      const { data, error } = await supabase.from("portal_ajuda" as never).select("ordem,assunto,resposta_curta").eq("categoria", "credito").eq("ativo", true).order("ordem");
      if (error) throw error;
      return (data ?? []) as unknown as Linha[];
    },
    staleTime: 10 * 60_000,
  });
  if (!data?.length) return null;
  const [primeira] = data;
  return (
    <section className="mt-4 rounded-2xl border bg-white p-5" style={{ borderColor: t.cardBorder, fontFamily: t.fonteCorpo }}>
      <h2 className="font-serif text-xl font-bold" style={{ color: t.roxo }}>Como funciona seu crédito</h2>
      <p className="mt-3 whitespace-pre-line text-base leading-relaxed">{primeira.resposta_curta}</p>
    </section>
  );
};
export default ComoFuncionaCredito;
