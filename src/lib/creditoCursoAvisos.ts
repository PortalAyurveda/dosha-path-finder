import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { brl } from "./cashBlack";

export function textoCreditoCurso(disponivel: number, preco: number) {
  if (disponivel >= preco) return "Seu crédito paga o curso inteiro. Você não paga nada a mais.";
  const credito = Math.min(disponivel, preco - 1);
  return `Seu crédito paga ${brl(credito)} deste curso. Faltam ${brl(preco - credito)}, que você paga no Mercado Pago, por Pix ou cartão. O curso abre quando o pagamento for confirmado.`;
}

export type CursoRetorno = { id: string; titulo: string; slug: string; liberado: boolean };
export async function consultarCursoRetorno(slug: string, userId: string): Promise<CursoRetorno | null> {
  const { data: curso, error } = await supabase.from("cursos").select("id,titulo,slug").eq("slug", slug).maybeSingle();
  if (error || !curso) return null;
  const { data: matriculas, error: erroMatricula } = await supabase.from("curso_matriculas")
    .select("status,expira_em").eq("curso_id", curso.id).eq("user_id", userId);
  const liberado = !erroMatricula && (matriculas ?? []).some((m) => m.status === "ativa" && (!m.expira_em || new Date(m.expira_em).getTime() > Date.now()));
  return { ...curso, liberado };
}

export function useCursoRetorno(compra: string, slug: string, userId: string | undefined) {
  const [curso, setCurso] = useState<CursoRetorno | null>(null);
  useEffect(() => {
    if (compra !== "ok" || !slug || !userId) return;
    let cancelado = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const fim = Date.now() + 60_000;
    const consultar = async () => {
      let atual: CursoRetorno | null = null;
      try { atual = await consultarCursoRetorno(slug, userId); } catch { /* tenta novamente dentro do prazo */ }
      if (cancelado) return;
      if (atual) setCurso(atual);
      if (!atual?.liberado && Date.now() + 5_000 <= fim) timer = setTimeout(consultar, 5_000);
    };
    void consultar();
    return () => { cancelado = true; if (timer) clearTimeout(timer); };
  }, [compra, slug, userId]);
  return curso;
}