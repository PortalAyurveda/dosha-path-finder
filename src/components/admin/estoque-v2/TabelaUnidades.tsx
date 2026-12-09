import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Save, X } from "lucide-react";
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
import { samkhyaSupabase } from "@/integrations/supabase/samkhya-client";
import { SemaforoDot, mesesEstoque, mesesEstoqueSemaforo } from "./semaforo";
import { BotaoRemover, atualizar, gravar, numero } from "./edicao";

export interface LinhaUnidades {
  id: number;
  nome: string;
  sub?: string | null;
  qnt_estoque: number;
  estimativa_mensal: number | null;
  atualizado_em: string | null;
}

const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleDateString("pt-BR") : "—");

/** Tabela de potes ou etiquetas: lápis na linha edita nome, estoque e estimativa. */
export default function TabelaUnidades({
  tabela,
  campoNome,
  tituloNome,
  rows,
}: {
  tabela: string;
  campoNome: string;
  tituloNome: string;
  rows: LinhaUnidades[];
}) {
  const qc = useQueryClient();
  const [editando, setEditando] = useState<number | null>(null);
  const [ed, setEd] = useState({ nome: "", estoque: "", estimativa: "" });
  const recarregar = () => qc.invalidateQueries({ queryKey: ["sk-v2"] });

  const salvar = async (id: number) => {
    const nome = ed.nome.trim();
    if (!nome) return;
    const ok = await atualizar(tabela, id, {
      [campoNome]: nome,
      qnt_estoque: Math.round(numero(ed.estoque)),
      estimativa_mensal: numero(ed.estimativa),
      atualizado_em: new Date().toISOString(),
    });
    if (ok) {
      setEditando(null);
      recarregar();
    }
  };

  const remover = async (id: number) => {
    const ok = await gravar(() => samkhyaSupabase.from(tabela).delete().eq("id", id), "Removido");
    if (ok) recarregar();
  };

  return (
    <div className="rounded border bg-card overflow-x-auto">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"></TableHead>
            <TableHead>{tituloNome}</TableHead>
            <TableHead className="text-right">Estoque (unid.)</TableHead>
            <TableHead className="text-right">Estimativa /mês</TableHead>
            <TableHead className="text-right">Meses</TableHead>
            <TableHead>Atualizado</TableHead>
            <TableHead className="w-24"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => {
            const isEd = editando === r.id;
            const est = isEd ? numero(ed.estoque) : r.qnt_estoque;
            const mes = isEd ? numero(ed.estimativa) : r.estimativa_mensal;
            const m = mesesEstoque(est, mes);
            return (
              <TableRow key={r.id}>
                <TableCell>
                  <SemaforoDot s={mesesEstoqueSemaforo(est, mes)} />
                </TableCell>
                <TableCell>
                  {isEd ? (
                    <Input
                      aria-label="Nome"
                      className="h-8 min-w-[180px]"
                      value={ed.nome}
                      onChange={(e) => setEd((s) => ({ ...s, nome: e.target.value }))}
                    />
                  ) : (
                    <div className="font-medium">{r.nome}</div>
                  )}
                  {r.sub && <div className="text-xs text-muted-foreground">{r.sub}</div>}
                </TableCell>
                <TableCell className="text-right">
                  {isEd ? (
                    <Input
                      aria-label="Estoque"
                      type="number"
                      inputMode="numeric"
                      className="h-8 w-24 text-right ml-auto"
                      value={ed.estoque}
                      onChange={(e) => setEd((s) => ({ ...s, estoque: e.target.value }))}
                    />
                  ) : (
                    Number(r.qnt_estoque ?? 0).toLocaleString("pt-BR")
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {isEd ? (
                    <Input
                      aria-label="Estimativa por mês"
                      type="number"
                      inputMode="numeric"
                      className="h-8 w-24 text-right ml-auto"
                      value={ed.estimativa}
                      onChange={(e) => setEd((s) => ({ ...s, estimativa: e.target.value }))}
                    />
                  ) : (
                    Number(r.estimativa_mensal ?? 0).toLocaleString("pt-BR")
                  )}
                </TableCell>
                <TableCell className="text-right">{m == null ? "—" : m.toFixed(1)}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{fmtDate(r.atualizado_em)}</TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    {isEd ? (
                      <>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Salvar" onClick={() => salvar(r.id)}>
                          <Save className="size-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Cancelar" onClick={() => setEditando(null)}>
                          <X className="size-3.5" />
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          aria-label={`Editar ${r.nome}`}
                          onClick={() => {
                            setEditando(r.id);
                            setEd({
                              nome: r.nome,
                              estoque: String(r.qnt_estoque ?? 0),
                              estimativa: String(r.estimativa_mensal ?? 0),
                            });
                          }}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <BotaoRemover nome={r.nome} onConfirmar={() => remover(r.id)} />
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
