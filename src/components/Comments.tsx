import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type TipoComentario = "video" | "aula" | "artigo" | "receita";

interface Comentario {
  id: string;
  parent_id: string | null;
  texto: string;
  autor_nome: string;
  autor_avatar: string | null;
  is_professor: boolean;
  origem: string;
  data_aproximada: boolean;
  likes_count: number;
  created_at: string;
  user_id: string | null;
}

interface Props {
  contentType: TipoComentario;
  contentKey: string;
  /** "celular" mostra só no celular, "pc" só no computador; sem valor, o certo em cada tela. */
  exibir?: "celular" | "pc";
  className?: string;
}

const MAX = 2000;
const POR_VEZ = 10;
const AVISO = "Relatos pessoais não substituem orientação de um profissional de saúde.";
const BTN = "min-h-12 inline-flex items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold";
const BTN_PRINCIPAL = cn(BTN, "bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50");
const BTN_LINHA = cn(BTN, "border-2 border-primary text-primary bg-background hover:bg-primary/5");
const ACAO = "min-h-12 inline-flex items-center gap-1.5 px-2 text-base font-semibold text-foreground hover:text-primary";

export function tempoRelativo(c: Pick<Comentario, "created_at" | "data_aproximada">) {
  const d = formatDistanceToNow(new Date(c.created_at), { locale: ptBR }).replace(/^(cerca de|aproximadamente) /, "");
  return c.data_aproximada ? `há cerca de ${d}` : `há ${d}`;
}

const chave = (t: string, k: string) => ["comentarios", t, k];

const Avatar = ({ nome, foto, size = 44 }: { nome: string; foto?: string | null; size?: number }) =>
  foto ? (
    <img src={foto} alt="" width={size} height={size} className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />
  ) : (
    <span
      aria-hidden
      className="rounded-full bg-primary/15 text-primary font-bold flex items-center justify-center shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {(nome || "?").trim().charAt(0).toUpperCase()}
    </span>
  );

function useComentarios(contentType: string, contentKey: string) {
  const { user } = useUser();
  const lista = useQuery({
    queryKey: chave(contentType, contentKey),
    enabled: !!contentKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comentarios")
        .select("id,parent_id,texto,autor_nome,autor_avatar,is_professor,origem,data_aproximada,likes_count,created_at,user_id")
        .eq("content_type", contentType)
        .eq("content_key", contentKey)
        .eq("oculto", false)
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return (data ?? []) as Comentario[];
    },
  });
  const ids = (lista.data ?? []).map((c) => c.id);
  const curtidas = useQuery({
    queryKey: [...chave(contentType, contentKey), "curtidas", user?.id, ids.length],
    enabled: !!user && ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("comentario_likes").select("comentario_id").eq("user_id", user!.id).in("comentario_id", ids);
      if (error) throw error;
      return new Set((data ?? []).map((r) => r.comentario_id as string));
    },
  });
  return { lista, curtidas: curtidas.data ?? new Set<string>() };
}

const Comments = ({ contentType, contentKey, exibir, className }: Props) => {
  const isMobile = useIsMobile();
  const [aberto, setAberto] = useState(false);
  const { lista } = useComentarios(contentType, contentKey);
  const total = lista.data?.length ?? 0;
  const primeiro = useMemo(
    () => [...(lista.data ?? [])].filter((c) => !c.parent_id).sort((a, b) => b.likes_count - a.likes_count)[0],
    [lista.data],
  );

  // Gesto de voltar do celular fecha o painel.
  useEffect(() => {
    if (!aberto) return;
    window.history.pushState({ comentariosAberto: true }, "");
    const onPop = () => setAberto(false);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (window.history.state?.comentariosAberto) window.history.back();
    };
  }, [aberto]);

  if (exibir === "celular" && !isMobile) return null;
  if (exibir === "pc" && isMobile) return null;

  if (!isMobile) {
    return (
      <section className={cn("rounded-2xl border border-border bg-card p-5", className)} aria-label="Comentários">
        <Corpo contentType={contentType} contentKey={contentKey} layout="pc" />
      </section>
    );
  }

  return (
    <div className={cn("rounded-2xl border-2 border-border bg-card p-4 space-y-3", className)}>
      <p className="font-serif text-lg font-bold text-foreground">
        Comentários <span className="text-muted-foreground font-sans font-semibold">{total}</span>
      </p>
      {primeiro && (
        <div className="flex items-start gap-3">
          <Avatar nome={primeiro.autor_nome} foto={primeiro.autor_avatar} size={32} />
          <p className="text-base text-foreground line-clamp-2">{primeiro.texto}</p>
        </div>
      )}
      <button type="button" className={cn(BTN_LINHA, "w-full")} onClick={() => setAberto(true)}>
        Abrir comentários
      </button>
      <Sheet open={aberto} onOpenChange={setAberto}>
        <SheetContent side="bottom" className="h-[92dvh] rounded-t-3xl p-0 flex flex-col gap-0 [&>button.absolute]:hidden">
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-muted-foreground/40" aria-hidden />
          <Corpo contentType={contentType} contentKey={contentKey} layout="painel" onFechar={() => setAberto(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
};

function Corpo({
  contentType,
  contentKey,
  layout,
  onFechar,
}: {
  contentType: TipoComentario;
  contentKey: string;
  layout: "pc" | "painel";
  onFechar?: () => void;
}) {
  const { user, profile } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const { lista, curtidas } = useComentarios(contentType, contentKey);
  const [ordem, setOrdem] = useState<"curtidos" | "recentes">("curtidos");
  const [qtd, setQtd] = useState(POR_VEZ);
  const [respondendo, setRespondendo] = useState<string | null>(null);
  const [abertas, setAbertas] = useState<Set<string>>(new Set());
  const [denunciados, setDenunciados] = useState<Set<string>>(new Set());
  const key = chave(contentType, contentKey);

  const irLogin = () => navigate(`/entrar?redirect=${encodeURIComponent(location.pathname + location.search)}`);

  const todos = lista.data ?? [];
  const principais = useMemo(() => {
    const p = todos.filter((c) => !c.parent_id);
    return ordem === "curtidos"
      ? [...p].sort((a, b) => b.likes_count - a.likes_count || +new Date(b.created_at) - +new Date(a.created_at))
      : p;
  }, [todos, ordem]);
  const respostas = useMemo(() => {
    const m = new Map<string, Comentario[]>();
    todos.filter((c) => c.parent_id).forEach((c) => m.set(c.parent_id!, [...(m.get(c.parent_id!) ?? []), c]));
    m.forEach((v) => v.sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at)));
    return m;
  }, [todos]);

  const publicar = useMutation({
    mutationFn: async ({ t, parent }: { t: string; parent: string | null }) => {
      const { data, error } = await supabase
        .from("comentarios")
        .insert({ content_type: contentType, content_key: contentKey, parent_id: parent, texto: t, user_id: user!.id })
        .select("id,parent_id,texto,autor_nome,autor_avatar,is_professor,origem,data_aproximada,likes_count,created_at,user_id")
        .single();
      if (error) throw error;
      return data as Comentario;
    },
    onSuccess: (novo) => {
      qc.setQueryData<Comentario[]>(key, (old) => [novo, ...(old ?? [])]);
      if (novo.parent_id) setAbertas((s) => new Set(s).add(novo.parent_id!));
      else setOrdem("recentes");
      qc.invalidateQueries({ queryKey: key });
    },
  });

  const curtir = useMutation({
    mutationFn: async (c: Comentario) => {
      const ja = curtidas.has(c.id);
      const { error } = ja
        ? await supabase.from("comentario_likes").delete().eq("comentario_id", c.id).eq("user_id", user!.id)
        : await supabase.from("comentario_likes").insert({ comentario_id: c.id, user_id: user!.id });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  const apagar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("comentarios").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, id) => qc.setQueryData<Comentario[]>(key, (old) => (old ?? []).filter((c) => c.id !== id && c.parent_id !== id)),
  });

  const denunciar = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("comentario_denuncias").insert({ comentario_id: id, user_id: user!.id, motivo: null });
      if (error && error.code !== "23505") throw error;
    },
    onSuccess: (_d, id) => setDenunciados((s) => new Set(s).add(id)),
  });

  const nome = profile?.nome || user?.email || "";

  const escrever = (parent: string | null) => (
    <CampoEscrever
      key={parent ?? "novo"}
      parent={parent}
      layout={layout}
      nome={nome}
      foto={profile?.avatar_url}
      pendente={publicar.isPending}
      erro={publicar.isError}
      onCancelar={() => setRespondendo(null)}
      onEnviar={(t, limpar) =>
        publicar.mutate({ t, parent }, { onSuccess: () => { limpar(); if (parent) setRespondendo(null); } })
      }
    />
  );

  const visitante = () => (
    <div className="space-y-2">
      <button type="button" className={cn(BTN_PRINCIPAL, "w-full")} onClick={irLogin}>Entrar para comentar</button>
      <p className="text-base text-muted-foreground text-center">Você pode ler tudo. Para comentar é preciso ter conta.</p>
    </div>
  );

  const aviso = () => <p className="text-base text-muted-foreground">{AVISO}</p>;

  const item = (c: Comentario, resposta = false) => {
    const meu = !!user && c.user_id === user.id;
    const curti = curtidas.has(c.id);
    const filhos = respostas.get(c.id) ?? [];
    const mostrar = abertas.has(c.id);
    return (
      <li key={c.id} className="flex gap-3">
        <Avatar nome={c.autor_nome} foto={c.autor_avatar} size={resposta ? 36 : 44} />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-base font-bold text-foreground">{c.autor_nome}</span>
            {c.is_professor && (
              <span className="rounded-full px-2.5 py-0.5 text-base font-bold text-[#2B1A16]" style={{ background: "#F4A99A" }}>Professor</span>
            )}
            <span className="text-base text-muted-foreground">{tempoRelativo(c)}</span>
            {c.origem === "youtube" && <span className="text-sm text-muted-foreground">via YouTube</span>}
          </div>
          <p className="mt-1 text-[17px] leading-relaxed text-foreground whitespace-pre-line break-words">{c.texto}</p>
          <div className="flex flex-wrap items-center gap-x-2">
            <button
              type="button"
              className={ACAO}
              aria-pressed={curti}
              onClick={() => (user ? curtir.mutate(c) : irLogin())}
            >
              <Heart className={cn("h-5 w-5", curti && "fill-primary text-primary")} aria-hidden />
              Curtir · {c.likes_count}
            </button>
            {!resposta && (
              <button type="button" className={ACAO} onClick={() => (user ? setRespondendo(c.id) : irLogin())}>Responder</button>
            )}
            {meu ? (
              <button
                type="button"
                className={ACAO}
                onClick={() => { if (window.confirm("Apagar este comentário?")) apagar.mutate(c.id); }}
              >
                Apagar
              </button>
            ) : (
              <button
                type="button"
                className={ACAO}
                disabled={denunciados.has(c.id)}
                onClick={() => (user ? denunciar.mutate(c.id) : irLogin())}
              >
                Denunciar
              </button>
            )}
          </div>
          {denunciados.has(c.id) && <p className="text-base text-foreground">Obrigado. Vamos analisar este comentário.</p>}
          {respondendo === c.id && <div className="mt-2">{escrever(c.id)}</div>}
          {!resposta && filhos.length > 0 && (
            <>
              <button
                type="button"
                className={cn(ACAO, "text-primary")}
                onClick={() => setAbertas((s) => { const n = new Set(s); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n; })}
              >
                {mostrar ? "Esconder respostas" : `Ver ${filhos.length} ${filhos.length === 1 ? "resposta" : "respostas"}`}
              </button>
              {mostrar && (
                <ul className="mt-2 space-y-4 border-l-2 border-border pl-4">
                  {filhos.map((f) => item(f, true))}
                </ul>
              )}
            </>
          )}
        </div>
      </li>
    );
  };

  const ordemBotoes = () => (
    <div className="flex gap-2" role="group" aria-label="Ordem dos comentários">
      {(["curtidos", "recentes"] as const).map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={ordem === o}
          onClick={() => { setOrdem(o); setQtd(POR_VEZ); }}
          className={cn(BTN, "px-4", ordem === o ? "bg-primary text-primary-foreground" : "border-2 border-border text-foreground bg-background")}
        >
          {o === "curtidos" ? "Mais curtidos" : "Mais recentes"}
        </button>
      ))}
    </div>
  );

  const listaEl = () => (
    <>
      {lista.isLoading ? (
        <p className="text-base text-muted-foreground">Carregando comentários…</p>
      ) : lista.isError ? (
        <p className="text-base text-destructive">Não foi possível carregar os comentários.</p>
      ) : principais.length === 0 ? (
        <p className="text-base text-muted-foreground">Ainda não há comentários. Seja a primeira pessoa a comentar.</p>
      ) : (
        <ul className="space-y-6">
          {principais.slice(0, qtd).map((c) => item(c))}
        </ul>
      )}
      {principais.length > qtd && (
        <button type="button" className={cn(BTN_LINHA, "w-full mt-4")} onClick={() => setQtd((q) => q + POR_VEZ)}>
          Ver mais comentários
        </button>
      )}
    </>
  );

  const titulo = `Comentários · ${todos.length}`;

  if (layout === "painel") {
    return (
      <>
        <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-3">
          <SheetTitle className="font-serif text-xl font-bold text-foreground">{titulo}</SheetTitle>
          <button type="button" className={BTN_LINHA} onClick={onFechar}>Fechar</button>
        </div>
        <div className="px-4 pb-3">{ordemBotoes()}</div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-4">{listaEl()}</div>
        <div className="border-t border-border bg-background px-4 py-3 space-y-2">
          {aviso()}
          {user ? escrever(null) : visitante()}
        </div>
      </>
    );
  }

  return (
    <div className="space-y-5">
      <h2 className="font-serif text-xl font-bold text-foreground">{titulo}</h2>
      <div className="space-y-2">
        {user ? escrever(null) : visitante()}
        {aviso()}
      </div>
      {ordemBotoes()}
      {listaEl()}
    </div>
  );
}

function CampoEscrever({ parent, layout, nome, foto, pendente, erro, onCancelar, onEnviar }: {
  parent: string | null;
  layout: "pc" | "painel";
  nome: string;
  foto?: string | null;
  pendente: boolean;
  erro: boolean;
  onCancelar: () => void;
  onEnviar: (t: string, limpar: () => void) => void;
}) {
  const [valor, setValor] = useState("");
  const enviar = () => {
    const t = valor.trim();
    if (t) onEnviar(t, () => setValor(""));
  };
  const id = `campo-${parent ?? "novo"}`;
  return (
    <div className="space-y-2">
      <div className="flex items-start gap-3">
        {layout === "pc" && !parent && <Avatar nome={nome} foto={foto} size={40} />}
        <label className="sr-only" htmlFor={id}>{parent ? "Sua resposta" : "Seu comentário"}</label>
        <textarea
          id={id}
          value={valor}
          maxLength={MAX}
          onChange={(e) => setValor(e.target.value)}
          placeholder={parent ? "Escreva sua resposta…" : "Escreva seu comentário…"}
          rows={layout === "painel" && !parent ? 2 : 3}
          className="flex-1 min-h-12 rounded-xl border-2 border-input bg-background px-3 py-2 text-[17px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
        />
      </div>
      <div className="flex items-center justify-end gap-2">
        {parent && <button type="button" className={ACAO} onClick={onCancelar}>Cancelar</button>}
        <button type="button" className={BTN_PRINCIPAL} disabled={!valor.trim() || pendente} onClick={enviar}>
          {pendente ? "Publicando…" : "Publicar"}
        </button>
      </div>
      {erro && <p className="text-base text-destructive">Não foi possível publicar. Tente de novo.</p>}
    </div>
  );
}

export default Comments;
