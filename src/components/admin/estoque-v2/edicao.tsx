import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { samkhyaSupabase } from "@/integrations/supabase/samkhya-client";

/** Mensagem legível de qualquer erro de gravação. */
export function textoErro(e: unknown): string {
  const any = e as { message?: string; details?: string; hint?: string } | null;
  return [any?.message, any?.details, any?.hint].filter(Boolean).join(" · ") || "Erro ao salvar";
}

export const numero = (v: string) => {
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

/** Grava e mostra "Salvo" ou o texto do erro. Devolve true quando gravou. */
export async function gravar(
  acao: () => PromiseLike<{ error: unknown }>,
  ok = "Salvo",
): Promise<boolean> {
  try {
    const { error } = await acao();
    if (error) throw error;
    toast.success(ok);
    return true;
  } catch (e) {
    toast.error(textoErro(e));
    return false;
  }
}

export const atualizar = (tabela: string, id: number, patch: Record<string, unknown>) =>
  gravar(() => samkhyaSupabase.from(tabela).update(patch).eq("id", id));

export function BotaoRemover({ nome, onConfirmar }: { nome: string; onConfirmar: () => void }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 text-destructive"
        aria-label={`Remover ${nome}`}
        onClick={() => setAberto(true)}
      >
        <Trash2 className="size-3.5" />
      </Button>
      <AlertDialog open={aberto} onOpenChange={setAberto}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover “{nome}”?</AlertDialogTitle>
            <AlertDialogDescription>Essa ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmar}>Remover</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs text-muted-foreground">{rotulo}</span>
      {children}
    </label>
  );
}
