import { supabase } from "@/integrations/supabase/client";

export type ReceitaCatalogo = {
  id: string; titulo: string; grupo: string; grupo_nome: string;
  busca: string;
  vata: number | null; pitta: number | null; kapha: number | null;
};
export type ReceitaComFoto = ReceitaCatalogo & { imagem: string; slug: string | null; resumo: string };
export const normalizarBusca = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function filtrarCatalogo(lista: ReceitaComFoto[], busca: string, grupo: string, dosha: string) {
  const termos = normalizarBusca(busca).split(/\s+/).filter((t) => t.length >= 2);
  return lista.filter((r) => termos.every((t) => normalizarBusca(r.busca).includes(t))
    && (grupo === "tudo" || r.grupo === grupo)
    && (dosha === "todos" || r[dosha as "vata" | "pitta" | "kapha"] === -1));
}
export async function buscarCatalogoComFotos(): Promise<ReceitaComFoto[]> {
  const { data, error } = await supabase.rpc("assinar_receitas_catalogo" as never);
  if (error) throw error;
  return (data ?? []) as unknown as ReceitaComFoto[];
}

export const RECEITAS_POR_LOTE = 12;
export const proximoLimiteReceitas = (atual: number) => atual + RECEITAS_POR_LOTE;
