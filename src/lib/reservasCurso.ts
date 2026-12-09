import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ReservaCurso = {
  id: string;
  curso_titulo: string;
  curso_slug: string;
  valor_credito: number;
  valor_dinheiro: number;
  vence_em: string;
  link_pagamento: string | null;
};

export const RESERVAS_KEY = ["minhas_reservas_curso"];

export async function buscarReservas(): Promise<ReservaCurso[]> {
  const { data, error } = await supabase.rpc("minhas_reservas_curso" as never);
  if (error || !Array.isArray(data)) return [];
  return data as unknown as ReservaCurso[];
}

/** Reservas abertas de crédito para cursos; recarrega ao abrir a página e ao voltar para a aba. */
export function useMinhasReservas(ligado: boolean) {
  return useQuery({
    queryKey: RESERVAS_KEY,
    enabled: ligado,
    staleTime: 30 * 1000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    queryFn: buscarReservas,
  });
}

export async function cancelarReserva(id: string) {
  const { error } = await supabase.rpc("cancelar_minha_reserva_curso" as never, { p_id: id } as never);
  if (error) throw error;
}

/** "dd/mm às HH:mm" */
export function venceEm(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)} às ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function somaReservas(rs: ReservaCurso[] | undefined | null) {
  const l = rs ?? [];
  return {
    credito: l.reduce((s, r) => s + (Number(r.valor_credito) || 0), 0),
    dinheiro: l.reduce((s, r) => s + (Number(r.valor_dinheiro) || 0), 0),
    tem: l.length > 0,
  };
}
