import { useQuery } from "@tanstack/react-query";
import { ChevronDown, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { samkhyaTokens as t } from "@/components/samkhya/tokens";
import { linkAjudaCredito } from "@/lib/creditoAjuda";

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
  const [primeira, ...resto] = data;
  return (
    <section className="mt-4 rounded-2xl border bg-white p-5" style={{ borderColor: t.cardBorder, fontFamily: t.fonteCorpo }}>
      <h2 className="font-serif text-xl font-bold" style={{ color: t.roxo }}>Como funciona seu crédito</h2>
      <h3 className="mt-3 font-semibold" style={{ color: t.roxoDark }}>{primeira.assunto}</h3>
      <p className="mt-1 whitespace-pre-line text-base leading-relaxed">{primeira.resposta_curta}</p>
      {resto.length > 0 && (
        <details className="group/duvida mt-4 border-t" style={{ borderColor: t.cardBorder }}>
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-semibold [&::-webkit-details-marker]:hidden" style={{ color: t.roxo }}>
            <span>Tirar uma dúvida</span>
            <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open/duvida:rotate-180" />
          </summary>
        <div className="divide-y border-t" style={{ borderColor: t.cardBorder }}>
          {resto.map((l) => (
            <details key={l.ordem} className="group" style={{ borderColor: t.cardBorder }}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 font-semibold [&::-webkit-details-marker]:hidden" style={{ color: t.roxoDark }}>
                <span>{l.assunto}</span>
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="whitespace-pre-line pb-3 text-base leading-relaxed">{l.resposta_curta}</p>
            </details>
          ))}
        </div>
        </details>
      )}
      <a href={linkAjudaCredito()} target="_blank" rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-semibold text-white" style={{ background: "#25D366" }}>
        <MessageCircle className="h-5 w-5" /> Falar no WhatsApp
      </a>
    </section>
  );
};
export default ComoFuncionaCredito;
