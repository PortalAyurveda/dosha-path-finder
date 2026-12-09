import { supabase } from "@/integrations/supabase/client";

export type ReceitaCatalogo = {
  id: string; titulo: string; grupo: string; grupo_nome: string;
  ingredientes: string[]; busca: string;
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
  const [catalogo, nuggets] = await Promise.all([
    supabase.rpc("receitas_catalogo" as never),
    supabase.from("rotina_nuggets").select("id, slug, titulo, icone_lucide, imagem_url, video_id, video_timestamp, vata, pitta, kapha, nugget_json, frase_cartao"),
  ]);
  if (catalogo.error) throw catalogo.error;
  if (nuggets.error) throw nuggets.error;
  const fotos = new Map((nuggets.data ?? []).map((n) => [n.id, n]));
  return ((catalogo.data ?? []) as unknown as ReceitaCatalogo[]).flatMap((r) => {
    const n = fotos.get(r.id);
    if (!n?.imagem_url) return [];
    return [{ ...r, imagem: n.imagem_url, slug: n.slug, resumo: n.frase_cartao ?? "" }];
  });
}
