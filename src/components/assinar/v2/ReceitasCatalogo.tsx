import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buscarCatalogoComFotos, filtrarCatalogo, type ReceitaComFoto } from "./catalogoReceitas";
import { Secao, SeloModo, Sub, Titulo } from "./Blocos";
import { APOIO, CREME, LINHA, NAVY, SERIF } from "./estilo";
import type { PerfilAssinar } from "@/lib/assinarPerfil";

const GRUPOS = [["tudo", "Tudo"], ["cafe", "Café da manhã"], ["bebidas", "Sucos e leites"], ["lanches", "Lanches"], ["almoco", "Almoço"], ["jantar", "Jantar"]];
const DOSHAS = [["todos", "Todos"], ["vata", "Para Vata"], ["pitta", "Para Pitta"], ["kapha", "Para Kapha"]];
export default function ReceitasCatalogo({ perfil }: { perfil: PerfilAssinar }) {
  const [aberta, setAberta] = useState<ReceitaComFoto | null>(null);
  const [busca, setBusca] = useState("");
  const [grupo, setGrupo] = useState("tudo");
  const [dosha, setDosha] = useState("todos");
  const [limite, setLimite] = useState(8);
  const area = useRef<HTMLDivElement>(null);
  const interagiu = useRef(false);
  const { data = [], isPending, error, refetch } = useQuery({ queryKey: ["assinar_receitas_catalogo"], queryFn: buscarCatalogoComFotos, staleTime: 30 * 60 * 1000, retry: false });
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (interagiu.current) return;
      const palavra = "inhame";
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setBusca(palavra); return; }
      let i = 0;
      timer = setInterval(() => {
        if (interagiu.current) { clearInterval(timer); return; }
        setBusca(palavra.slice(0, ++i));
        if (i === palavra.length) clearInterval(timer);
      }, 180);
    }, { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); clearInterval(timer); };
  }, []);
  const lista = filtrarCatalogo(data, busca, grupo, dosha);
  const mexer = () => { interagiu.current = true; setLimite(8); };
  const chip = (on: boolean) => on ? { background: NAVY, color: "#fff", borderColor: NAVY } : { background: CREME, color: NAVY, borderColor: LINHA };
  return <Secao fundo="branco">
    <div ref={area} data-testid="assinar-receitas">
      <div className="mb-3 text-center"><SeloModo personalizado={perfil.personalizado} /></div>
      <Titulo>{data.length || perfil.total_receitas} receitas com foto, e você filtra pelo seu dosha.</Titulo>
      <Sub>Busque pelo nome ou ingrediente, por refeição ou por dosha.</Sub>
      <Input aria-label="Procurar receita ou ingrediente" placeholder="Receita ou ingrediente (ex.: inhame)" value={busca}
        onFocus={() => { interagiu.current = true; }} onChange={(e) => { mexer(); setBusca(e.target.value); }} className="mx-auto mb-5 h-12 max-w-[620px] rounded-xl" />
      <div className="mb-3 flex flex-wrap justify-center gap-2">{GRUPOS.map(([k, t]) => <Button key={k} variant="outline" aria-pressed={grupo === k} onClick={() => { mexer(); setGrupo(k); }} className="h-auto rounded-full px-4 py-2 text-[13px]" style={chip(grupo === k)}>{t}</Button>)}</div>
      <div className="mb-6 flex flex-wrap justify-center gap-2">{DOSHAS.map(([k, t]) => <Button key={k} variant="outline" aria-pressed={dosha === k} onClick={() => { mexer(); setDosha(k); }} className="h-auto rounded-full px-4 py-2 text-[13px]" style={chip(dosha === k)}>{t}</Button>)}</div>
      {isPending ? <div className="h-48 animate-pulse rounded-xl bg-muted" aria-label="Carregando receitas" /> : error ? <div className="text-center"><p style={{ color: APOIO }}>Não foi possível carregar as receitas.</p><Button variant="outline" onClick={() => refetch()}>Tentar novamente</Button></div> : <>
        <p className="mb-4 text-center text-[14px]" style={{ color: APOIO }}>{lista.length} receitas</p>
        {lista.length === 0 ? <p className="text-center text-[14px]" style={{ color: APOIO }}>Nenhuma receita com esses filtros. Tente tirar um filtro ou procurar outro ingrediente.</p> : <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">{lista.slice(0, limite).map((r) => <Button key={r.id} variant="outline" onClick={() => setAberta(r)} className="flex h-auto min-w-0 flex-col items-stretch justify-start overflow-hidden whitespace-normal rounded-2xl border p-0 text-left" style={{ background: CREME, borderColor: LINHA }}>
          <img src={r.imagem} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
          <div className="px-3 pb-4 pt-3 md:px-4"><small className="text-[11px] uppercase" style={{ color: APOIO }}>{r.grupo_nome}</small><h3 className="mt-1 text-[15px] font-semibold leading-snug md:text-[16px]" style={{ fontFamily: SERIF, color: NAVY }}>{r.titulo}</h3><p className="mt-1 text-[13px]" style={{ color: APOIO }}>{r.resumo}</p></div>
        </Button>)}</div>}
        {lista.length > limite && <div className="mt-5 text-center"><Button variant="outline" className="rounded-full" onClick={() => setLimite((n) => n + 8)}>Ver mais receitas</Button></div>}
      </>}
    </div>
    <Dialog open={!!aberta} onOpenChange={(open) => { if (!open) setAberta(null); }}>
      <DialogContent aria-describedby={undefined} className="w-[calc(100%-32px)] max-w-lg overflow-hidden rounded-2xl p-5">
        <DialogTitle className="pr-6 text-[20px] leading-snug" style={{ fontFamily: SERIF, color: NAVY }}>{aberta?.titulo}</DialogTitle>
        {aberta && <img src={aberta.imagem} alt={aberta.titulo} className="aspect-[4/3] w-full rounded-xl object-cover" />}
      </DialogContent>
    </Dialog>
  </Secao>;
}
