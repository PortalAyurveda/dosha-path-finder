import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import TabelaUnidades from "../TabelaUnidades";
import NovoUnidadesDialog from "../NovoUnidadesDialog";
import { Campo } from "../edicao";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  samkhyaSupabase,
  type SkProduto,
} from "@/integrations/supabase/samkhya-client";
import {
  mesesEstoqueSemaforo,
  SEMAFORO_ORDEM,
  SEMAFORO_BG_LIGHT,
} from "../semaforo";
import { useEstoqueCtx } from "../EstoqueContext";

interface PoteRow {
  id: number;
  tipo: string;
  label: string;
  qnt_estoque: number;
  estimativa_mensal: number | null;
  atualizado_em: string | null;
}

export default function TabPotes() {
  const { qtdProduzir } = useEstoqueCtx();

  const { data = [] } = useQuery({
    queryKey: ["sk-v2", "potes"],
    queryFn: async () => {
      const { data, error } = await samkhyaSupabase
        .from("potes_estoque")
        .select("id,tipo,label,qnt_estoque,estimativa_mensal,atualizado_em");
      if (error) throw error;
      return (data ?? []) as PoteRow[];
    },
  });

  const { data: produtos = [] } = useQuery({
    queryKey: ["sk-v2", "produtos-pote"],
    queryFn: async () => {
      const { data, error } = await samkhyaSupabase
        .from("produtos")
        .select("id,nome,pote_tipo_id,ativo");
      if (error) throw error;
      return (data ?? []) as (Pick<SkProduto, "id" | "nome" | "ativo"> & {
        pote_tipo_id: number | null;
      })[];
    },
  });

  const [novo, setNovo] = useState(false);
  const [tipo, setTipo] = useState("");

  const rows = useMemo(() => {
    return [...data].sort((a, b) => {
      const sa = mesesEstoqueSemaforo(a.qnt_estoque, a.estimativa_mensal);
      const sb = mesesEstoqueSemaforo(b.qnt_estoque, b.estimativa_mensal);
      return SEMAFORO_ORDEM[sa] - SEMAFORO_ORDEM[sb];
    });
  }, [data]);

  // Consumo previsto por tipo de pote a partir de qtdProduzir
  const consumoPorPote = useMemo(() => {
    const m = new Map<number, number>(); // pote_tipo_id -> unidades
    for (const p of produtos) {
      if (!p.pote_tipo_id) continue;
      const u = qtdProduzir[p.id] ?? 0;
      if (!u) continue;
      m.set(p.pote_tipo_id, (m.get(p.pote_tipo_id) ?? 0) + u);
    }
    return m;
  }, [produtos, qtdProduzir]);

  const planejados = useMemo(() => {
    return rows
      .map((r) => {
        const nec = consumoPorPote.get(r.id) ?? 0;
        return {
          ...r,
          necessario: nec,
          saldo: r.qnt_estoque - nec,
          ok: r.qnt_estoque >= nec,
        };
      })
      .filter((r) => r.necessario > 0);
  }, [rows, consumoPorPote]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{rows.length} pote(s)</div>
        <Button size="sm" onClick={() => setNovo(true)}>
          <Plus className="size-4 mr-1" /> Novo pote
        </Button>
      </div>
      <TabelaUnidades
        tabela="potes_estoque"
        campoNome="label"
        tituloNome="Pote"
        rows={rows.map((r) => ({ ...r, nome: r.label, sub: r.tipo }))}
      />
      <NovoUnidadesDialog
        open={novo}
        onOpenChange={setNovo}
        titulo="Novo pote"
        tabela="potes_estoque"
        campoNome="label"
        valoresExtras={{ tipo: tipo.trim() }}
        podeSalvar={!!tipo.trim()}
        aoFechar={() => setTipo("")}
        extras={
          <Campo rotulo="Tipo">
            <Input value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="ex.: vidro 200 ml" />
          </Campo>
        }
      />

      <div className="rounded border bg-card">
        <div className="px-3 py-2 border-b font-medium text-sm">
          Necessário para produções planejadas
        </div>
        {planejados.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            Nenhuma produção planejada na aba Produtos.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pote</TableHead>
                <TableHead className="text-right">Necessário</TableHead>
                <TableHead className="text-right">Em estoque</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {planejados.map((r) => (
                <TableRow key={r.id} className={r.ok ? SEMAFORO_BG_LIGHT.verde : SEMAFORO_BG_LIGHT.vermelho}>
                  <TableCell>{r.label}</TableCell>
                  <TableCell className="text-right">{r.necessario}</TableCell>
                  <TableCell className="text-right">{r.qnt_estoque}</TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      r.saldo >= 0 ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    {r.saldo >= 0 ? "+" : ""}
                    {r.saldo}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`text-xs font-medium ${
                        r.ok ? "text-green-700" : "text-red-700"
                      }`}
                    >
                      {r.ok ? "OK" : "FALTA"}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
