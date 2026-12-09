import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { samkhyaSupabase } from "@/integrations/supabase/samkhya-client";
import { Campo, gravar, numero } from "./edicao";

/** Criação de pote ou etiqueta: nome, estoque, estimativa e campos extras do chamador. */
export default function NovoUnidadesDialog({
  open,
  onOpenChange,
  titulo,
  tabela,
  campoNome,
  extras,
  valoresExtras,
  podeSalvar = true,
  aoFechar,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  titulo: string;
  tabela: string;
  campoNome: string;
  extras?: ReactNode;
  valoresExtras?: Record<string, unknown>;
  podeSalvar?: boolean;
  aoFechar?: () => void;
}) {
  const qc = useQueryClient();
  const [nome, setNome] = useState("");
  const [estoque, setEstoque] = useState("0");
  const [estimativa, setEstimativa] = useState("0");
  const [salvando, setSalvando] = useState(false);

  const fechar = () => {
    setNome("");
    setEstoque("0");
    setEstimativa("0");
    aoFechar?.();
    onOpenChange(false);
  };

  const salvar = async () => {
    setSalvando(true);
    const ok = await gravar(() =>
      samkhyaSupabase.from(tabela).insert({
        ...valoresExtras,
        [campoNome]: nome.trim(),
        qnt_estoque: Math.round(numero(estoque)),
        estimativa_mensal: numero(estimativa),
      }),
    );
    setSalvando(false);
    if (ok) {
      qc.invalidateQueries({ queryKey: ["sk-v2"] });
      fechar();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : fechar())}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          {extras}
          <Campo rotulo="Nome">
            <Input value={nome} onChange={(e) => setNome(e.target.value)} />
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Estoque (unid.)">
              <Input type="number" inputMode="numeric" value={estoque} onChange={(e) => setEstoque(e.target.value)} />
            </Campo>
            <Campo rotulo="Estimativa por mês">
              <Input type="number" inputMode="numeric" value={estimativa} onChange={(e) => setEstimativa(e.target.value)} />
            </Campo>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={fechar}>Cancelar</Button>
          <Button disabled={salvando || !nome.trim() || !podeSalvar} onClick={salvar}>
            {salvando ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
