import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TabelaUnidades from "../TabelaUnidades";
import NovoUnidadesDialog from "../NovoUnidadesDialog";
import { Campo } from "../edicao";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { samkhyaSupabase } from "@/integrations/supabase/samkhya-client";
import {
  mesesEstoqueSemaforo,
  SEMAFORO_ORDEM,
  SEMAFORO_BG_LIGHT,
} from "../semaforo";
import { useEstoqueCtx } from "../EstoqueContext";

interface EtRow {
  id: number;
  produto_id: number | null;
  produto_nome: string;
  qnt_estoque: number;
  estimativa_mensal: number | null;
  atualizado_em: string | null;
}

export default function TabEtiquetas() {
  const { qtdProduzir } = useEstoqueCtx();

  const { data = [] } = useQuery({
    queryKey: ["sk-v2", "etiquetas"],
    queryFn: async () => {
      const { data, error } = await samkhyaSupabase
        .from("etiquetas_estoque")
        .select("id,produto_id,produto_nome,qnt_estoque,estimativa_mensal,atualizado_em");
      if (error) throw error;
      return (data ?? []) as EtRow[];
    },
  });

  const [novo, setNovo] = useState(false);
  const [produtoId, setProdutoId] = useState("nenhum");

  const { data: produtos = [] } = useQuery({
    queryKey: ["sk-v2", "produtos-etiqueta"],
    queryFn: async () => {
      const { data, error } = await samkhyaSupabase.from("produtos").select("id,nome").order("nome");
      if (error) throw error;
      return (data ?? []) as { id: number; nome: string }[];
    },
  });
  const nomeProduto = new Map(produtos.map((p) => [p.id, p.nome]));

  const rows = useMemo(() => {
    return [...data].sort((a, b) => {
      const sa = mesesEstoqueSemaforo(a.qnt_estoque, a.estimativa_mensal);
      const sb = mesesEstoqueSemaforo(b.qnt_estoque, b.estimativa_mensal);
      return SEMAFORO_ORDEM[sa] - SEMAFORO_ORDEM[sb];
    });
  }, [data]);

  const planejados = useMemo(() => {
    return rows
      .map((r) => {
        const nec = (r.produto_id ? qtdProduzir[r.produto_id] : 0) ?? 0;
        return {
          ...r,
          necessario: nec,
          saldo: r.qnt_estoque - nec,
          ok: r.qnt_estoque >= nec,
        };
      })
      .filter((r) => r.necessario > 0);
  }, [rows, qtdProduzir]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{rows.length} etiqueta(s)</div>
        <Button size="sm" onClick={() => setNovo(true)}>
          <Plus className="size-4 mr-1" /> Nova etiqueta
        </Button>
      </div>
      <TabelaUnidades
        tabela="etiquetas_estoque"
        campoNome="produto_nome"
        tituloNome="Etiqueta"
        rows={rows.map((r) => ({
          ...r,
          nome: r.produto_nome,
          sub: r.produto_id ? `Produto: ${nomeProduto.get(r.produto_id) ?? "#" + r.produto_id}` : null,
        }))}
      />
      <NovoUnidadesDialog
        open={novo}
        onOpenChange={setNovo}
        titulo="Nova etiqueta"
        tabela="etiquetas_estoque"
        campoNome="produto_nome"
        valoresExtras={{ produto_id: produtoId === "nenhum" ? null : Number(produtoId) }}
        aoFechar={() => setProdutoId("nenhum")}
        extras={
          <Campo rotulo="Produto ligado">
            <Select value={produtoId} onValueChange={setProdutoId}>
              <SelectTrigger aria-label="Produto ligado"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nenhum">Nenhum</SelectItem>
                {produtos.map((p) => (
                  <SelectItem key={p.id} value={String(p.id)}>{p.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                <TableHead>Etiqueta</TableHead>
                <TableHead className="text-right">Necessário</TableHead>
                <TableHead className="text-right">Em estoque</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {planejados.map((r) => (
                <TableRow
                  key={r.id}
                  className={r.ok ? SEMAFORO_BG_LIGHT.verde : SEMAFORO_BG_LIGHT.vermelho}
                >
                  <TableCell>{r.produto_nome}</TableCell>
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
