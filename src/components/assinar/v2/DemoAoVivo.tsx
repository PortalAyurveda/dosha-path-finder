import { useEffect, useRef, useState } from "react";
import { LineChart, Line, XAxis, YAxis, ReferenceArea, ResponsiveContainer } from "recharts";
import { DOSHA_LEVELS, getLevel } from "@/components/charts/ClinicalThermometer";
import type { PerfilAssinar, Pontos } from "@/lib/assinarPerfil";
import { AKASHA_LOGO, APOIO, COR_DOSHA, CREME, LINHA, NAVY, NAVY2, SALMAO, SALMAO_D, SANS, SERIF, VERDE, VERDE_BG, OURO, negrito, usarReserva } from "./estilo";
import { SeloModo } from "./Blocos";

const ABAS = [
  { nome: "Converse", seg: 34 },
  { nome: "Pesquise", seg: 12 },
  { nome: "Sua semana", seg: 12 },
  { nome: "Revisão", seg: 14 },
];
const DIAS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const COR_MOMENTO: Record<string, string> = { "Ritual": VERDE, "Café": "#E8A23A", "Almoço": VERDE, "Lanche": OURO, "Jantar": NAVY2, "Tônico": SALMAO_D, "dormir": NAVY };
const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
const semMovimento = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const corMomento = (m: string) => Object.entries(COR_MOMENTO).find(([k]) => m.toLowerCase().includes(k.toLowerCase()))?.[1] ?? NAVY2;

function Negrito({ t }: { t: string }) {
  return <>{negrito(t).map((p) => (p.b ? <b key={p.k}>{p.t}</b> : <span key={p.k}>{p.t}</span>))}</>;
}

/* ---------- 1. Converse ---------- */
function Converse({ perfil, ativo, exemplo }: { perfil: PerfilAssinar; ativo: boolean; exemplo: boolean }) {
  const [vistas, setVistas] = useState(0);
  const [digitando, setDigitando] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const msgs = perfil.conversa;
  useEffect(() => {
    if (!ativo) return;
    if (semMovimento()) { setVistas(msgs.length); return; }
    let vivo = true;
    setVistas(0);
    (async () => {
      for (let i = 0; i < msgs.length; i++) {
        if (msgs[i].de === "t") { setDigitando(true); await esperar(1300); if (!vivo) return; setDigitando(false); }
        else await esperar(700);
        if (!vivo) return;
        setVistas(i + 1);
        await esperar(msgs[i].de === "t" ? 4200 : 900);
        if (!vivo) return;
      }
    })();
    return () => { vivo = false; setDigitando(false); };
  }, [ativo, msgs]);
  useEffect(() => {
    const c = caixa.current;
    if (c) c.scrollTo({ top: c.scrollHeight, behavior: "smooth" });
  }, [vistas, digitando]);
  return (
    <>
      <Cabeca titulo={perfil.teste ? `A Akasha conhece o seu ${perfil.dosha_agravado}` : "A Akasha conhece o seu dosha"} exemplo={exemplo} />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[14px] border" style={{ borderColor: "hsl(220 20% 88%)", background: "hsl(210 20% 98%)" }}>
        <div className="flex items-center gap-2 border-b px-3.5 py-2.5" style={{ borderColor: "hsl(220 20% 88%)", background: "hsl(280 30% 56% / .05)" }}>
          <img src={AKASHA_LOGO} alt="" className="h-7 w-7 object-contain" />
          <div>
            <b className="block text-[14px] leading-tight" style={{ fontFamily: SERIF, color: "hsl(280 30% 56%)" }}>Akasha IA</b>
            <span className="text-[10px]" style={{ color: "hsl(252 10% 45%)" }}>Conversas ilimitadas no Premium ✨</span>
          </div>
        </div>
        <div ref={caixa} className="flex flex-1 flex-col gap-2.5 overflow-y-auto p-3" data-testid="assinar-chat">
          {msgs.slice(0, vistas).map((m, i) => (
            <div key={i} className={`flex items-start gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300 ${m.de === "u" ? "flex-row-reverse" : ""}`}>
              {m.de === "t" && <img src={AKASHA_LOGO} alt="" className="mt-1 h-6 w-6 shrink-0 rounded-full p-0.5" style={{ background: "hsl(280 30% 56% / .1)" }} />}
              <div
                className={`max-w-[88%] rounded-2xl px-3 py-2 text-[13.5px] leading-[1.55] ${m.de === "t" ? "rounded-tl-[2px]" : "rounded-tr-[2px]"}`}
                style={{ background: m.de === "t" ? "hsl(280 30% 56% / .1)" : "hsl(252 29% 26% / .2)", color: "hsl(252 29% 26%)" }}
              >
                <Negrito t={m.texto} />
                {m.receita && (
                  <div className="mt-2 flex items-center gap-2.5 rounded-xl border bg-white p-1.5" style={{ borderColor: "hsl(220 20% 88%)" }}>
                    <img src={m.receita.imagem} alt="" className="h-[46px] w-[46px] rounded-[9px] object-cover" loading="lazy" />
                    <div>
                      <b className="block text-[12.5px] leading-tight">{m.receita.titulo}</b>
                      {m.receita.resumo && <small className="text-[11.5px]" style={{ color: "hsl(252 10% 45%)" }}>{m.receita.resumo}</small>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {digitando && (
            <div className="ml-8 flex w-fit gap-1 rounded-2xl rounded-tl-[2px] px-4 py-3" style={{ background: "hsl(280 30% 56% / .1)" }} aria-label="Akasha digitando">
              {[0, 150, 300].map((d) => <i key={d} className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: "hsl(280 30% 56% / .6)", animationDelay: `${d}ms` }} />)}
            </div>
          )}
        </div>
        <div className="border-t p-2" style={{ borderColor: "hsl(220 20% 88%)" }}>
          <div className="flex items-center gap-2 rounded-full border bg-white py-1.5 pl-3 pr-1.5 text-[13px]" style={{ borderColor: "hsl(220 20% 88%)", color: "hsl(252 10% 45%)" }}>
            <span className="flex-1">Pergunte à Akasha…</span>
            <b className="h-7 w-7 rounded-full" style={{ background: "hsl(280 30% 56%)" }} />
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------- 2. Pesquise ---------- */
function Pesquise({ perfil, ativo, exemplo }: { perfil: PerfilAssinar; ativo: boolean; exemplo: boolean }) {
  const [letras, setLetras] = useState(0);
  const [achados, setAchados] = useState(0);
  const q = perfil.consulta;
  useEffect(() => {
    if (!ativo) return;
    if (semMovimento()) { setLetras(q.length); setAchados(perfil.achados.length + 1); return; }
    let vivo = true;
    setLetras(0); setAchados(0);
    (async () => {
      for (let i = 1; i <= q.length; i++) { await esperar(55); if (!vivo) return; setLetras(i); }
      for (let i = 1; i <= perfil.achados.length + 1; i++) { await esperar(450); if (!vivo) return; setAchados(i); }
    })();
    return () => { vivo = false; };
  }, [ativo, q, perfil.achados.length]);
  return (
    <>
      <Cabeca titulo="Modo Pesquisa nas aulas" exemplo={exemplo} />
      <div className="flex items-center gap-2.5 rounded-full border-[1.5px] bg-white px-4 py-[11px] text-[15px]" style={{ borderColor: NAVY, color: NAVY }}>
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <span>{q.slice(0, letras)}</span><i className="inline-block h-[1em] w-[1.5px] animate-pulse" style={{ background: NAVY }} />
      </div>
      <div className="mt-3.5 grid gap-2.5">
        {perfil.achados.map((a, i) => (
          <div key={i} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-all duration-400 ${achados > i ? "opacity-100" : "translate-y-2 opacity-0"}`} style={{ borderColor: LINHA, background: CREME }}>
            <img src={a.capa} onError={usarReserva(a.reserva)} alt="" className="h-[50px] w-[76px] shrink-0 rounded-lg object-cover" loading="lazy" />
            <p className="text-[14px] font-medium leading-[1.35]" style={{ color: NAVY }}>
              {a.titulo}
              <small className="block text-[12px] font-normal" style={{ color: APOIO }}>{a.detalhe}</small>
            </p>
          </div>
        ))}
      </div>
      <p className={`mt-3 text-[13px] transition-opacity duration-400 ${achados > perfil.achados.length ? "opacity-100" : "opacity-0"}`} style={{ color: APOIO }}>
        A Akasha abre a aula no minuto exato em que o professor responde.
      </p>
    </>
  );
}

/* ---------- 3. Sua semana ---------- */
function Semana({ perfil, ativo, exemplo }: { perfil: PerfilAssinar; ativo: boolean; exemplo: boolean }) {
  const [vistas, setVistas] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    if (semMovimento()) { setVistas(perfil.semana.length); return; }
    let vivo = true;
    setVistas(0);
    (async () => { for (let i = 1; i <= perfil.semana.length; i++) { await esperar(650); if (!vivo) return; setVistas(i); } })();
    return () => { vivo = false; };
  }, [ativo, perfil.semana.length]);
  return (
    <>
      <Cabeca titulo={`Minha rotina · ${perfil.rotulo_dosha}`} exemplo={exemplo} />
      <div className="mb-3 flex gap-1.5">
        {DIAS.map((d, i) => (
          <span key={d} className="flex-1 rounded-[10px] py-2 text-center text-[12px] font-bold" style={i === perfil.dia_semana ? { background: NAVY, color: "#fff" } : { background: CREME, color: APOIO }}>{d}</span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 content-start gap-[7px] overflow-y-auto">
        {perfil.semana.map((r, i) => (
          <div key={i} className={`flex items-start gap-3 rounded-xl border px-3 py-2 transition-all duration-400 ${vistas > i ? "opacity-100" : "translate-y-2 opacity-0"}`} style={{ borderColor: LINHA }}>
            <img src={r.imagem} onError={usarReserva(r.reserva)} alt="" className="h-10 w-10 shrink-0 rounded-[9px] object-cover" loading="lazy" />
            <span className="w-[74px] shrink-0 self-center rounded-full px-1 py-1 text-center text-[9.5px] font-bold uppercase leading-tight tracking-[.06em] text-white" style={{ background: corMomento(r.momento) }}>{r.momento}</span>
            <div>
              <p className="text-[14px] font-bold leading-tight" style={{ color: NAVY }}>{r.titulo}</p>
              <small className="mt-0.5 line-clamp-1 block text-[12.5px] leading-snug" style={{ color: APOIO }}>{r.resumo}</small>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ---------- 4. Revisão ---------- */
function Revisao({ serie, rotulos, real, ativo, exemplo, agravado }: { serie: Pontos[]; rotulos: string[]; real: boolean; ativo: boolean; exemplo: boolean; agravado: "Vata" | "Pitta" | "Kapha" }) {
  const chave = agravado.toLowerCase() as keyof Pontos;
  const faixa = DOSHA_LEVELS[agravado].find((l) => l.label === "Normal");
  const dados = serie.map((p, i) => ({ mes: rotulos[i] ?? `Mês ${i + 1}`, ...p }));
  const primeiro = serie[0][chave], ultimo = serie[serie.length - 1][chave];
  const max = Math.max(50, ...serie.flatMap((p) => [p.vata, p.pitta, p.kapha]));
  return (
    <>
      <Cabeca titulo={real ? "Sua revisão · os 3 doshas" : "Revisão mensal · os 3 doshas"} exemplo={exemplo} />
      <div className="rounded-xl border bg-white p-3" style={{ borderColor: LINHA }}>
        <div className="h-[172px] w-full">
          {ativo && (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dados} margin={{ top: 14, right: 14, left: -8, bottom: 0 }}>
                {faixa && <ReferenceArea y1={faixa.min} y2={faixa.max} fill={VERDE_BG} fillOpacity={1} />}
                <XAxis dataKey="mes" tick={{ fill: APOIO, fontSize: 10 }} stroke={LINHA} padding={{ left: 12, right: 12 }} />
                <YAxis domain={[0, Math.ceil(max / 5) * 5]} tick={{ fill: APOIO, fontSize: 10 }} stroke={LINHA} width={30} />
                {(["Vata", "Pitta", "Kapha"] as const).map((d, i) => (
                  <Line key={d} type="linear" dataKey={d.toLowerCase()} name={d} stroke={COR_DOSHA[d]} strokeWidth={3}
                    dot={{ r: 4.2, fill: "#fff", stroke: COR_DOSHA[d], strokeWidth: 2.5 }}
                    isAnimationActive={!semMovimento()} animationBegin={200 + i * 250} animationDuration={2400} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] font-semibold" style={{ color: NAVY }}>
          {(["Vata", "Pitta", "Kapha"] as const).map((d) => (
            <span key={d} className="inline-flex items-center"><i className="mr-1.5 inline-block h-[9px] w-[9px] rounded-full" style={{ background: COR_DOSHA[d] }} />{d}</span>
          ))}
          {faixa && <span className="inline-flex items-center"><i className="mr-1.5 inline-block h-[9px] w-[9px] rounded-[3px] border" style={{ background: VERDE_BG, borderColor: "#BFD8C5" }} />Faixa normal do {agravado}</span>}
        </div>
      </div>
      <div className="mt-2.5 rounded-xl border px-3.5 py-2.5 text-[14px] animate-in fade-in duration-500" style={{ background: VERDE_BG, borderColor: "#CFE3D3", color: NAVY }}>
        {serie.length === 1 ? (
          <><b>Seu {agravado} hoje: {ultimo} ({getLevel(ultimo, DOSHA_LEVELS[agravado])}).</b> A cada revisão, um ponto novo entra no gráfico e a rotina se ajusta.</>
        ) : (
          <><b>{agravado} de {primeiro} ({getLevel(primeiro, DOSHA_LEVELS[agravado])}) para {ultimo} ({getLevel(ultimo, DOSHA_LEVELS[agravado])}) em {serie.length} revisões.</b> Todo mês a rotina é ajustada ao seu novo quadro.</>
        )}
      </div>
    </>
  );
}

function Cabeca({ titulo, exemplo }: { titulo: string; exemplo: boolean }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2.5">
      <b className="text-[14px]" style={{ color: NAVY }}>{titulo}</b>
      <SeloModo personalizado={!exemplo} />
    </div>
  );
}

export default function DemoAoVivo({ perfil, exemplo, revisao, rotulosRevisao, revisaoReal, agravadoRevisao }: {
  perfil: PerfilAssinar;
  /** marca as abas de conteúdo como "Exemplo" */
  exemplo: boolean;
  revisao: Pontos[];
  rotulosRevisao: string[];
  revisaoReal: boolean;
  agravadoRevisao: "Vata" | "Pitta" | "Kapha";
}) {
  const [aba, setAba] = useState(-1);
  const [volta, setVolta] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setAba(0); return; }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); setAba(0); } });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (aba < 0 || semMovimento()) return;
    const t = setTimeout(() => setAba((a) => (a + 1) % ABAS.length), ABAS[aba].seg * 1000);
    return () => clearTimeout(t);
  }, [aba, volta]);
  const escolher = (i: number) => { setAba(i); setVolta((v) => v + 1); };
  const atual = Math.max(aba, 0);
  return (
    <div ref={caixa} className="overflow-hidden rounded-[20px] border bg-white shadow-[0_30px_60px_-30px_rgba(53,47,84,.45)]" style={{ borderColor: LINHA }} id="demo">
      <div role="tablist" className="grid grid-cols-4 border-b" style={{ background: CREME, borderColor: LINHA }}>
        {ABAS.map((a, i) => (
          <button key={a.nome} role="tab" aria-selected={atual === i} type="button" onClick={() => escolher(i)}
            className="relative px-1.5 py-[13px] text-[12px] font-bold md:text-[13px]"
            style={{ color: atual === i ? NAVY : APOIO, background: atual === i ? "#fff" : "transparent", fontFamily: SANS }}>
            {a.nome}
            {atual === i && aba >= 0 && (
              <i key={`${i}-${volta}`} className="absolute bottom-0 left-0 h-[3px] motion-reduce:!w-full" style={{ background: SALMAO, animation: `assinarBarra ${a.seg}s linear forwards` }} />
            )}
          </button>
        ))}
      </div>
      <style>{`@keyframes assinarBarra{from{width:0}to{width:100%}}`}</style>
      <div className="relative h-[520px] md:h-[470px]">
        {[0, 1, 2, 3].filter((i) => i === atual).map((i) => (
          <div key={i} role="tabpanel" className="absolute inset-0 flex flex-col bg-white p-4 animate-in fade-in duration-300">
            {i === 0 && <Converse perfil={perfil} ativo={aba === 0} exemplo={exemplo} />}
            {i === 1 && <Pesquise perfil={perfil} ativo={aba === 1} exemplo={exemplo} />}
            {i === 2 && <Semana perfil={perfil} ativo={aba === 2} exemplo={exemplo} />}
            {i === 3 && <Revisao serie={revisao} rotulos={rotulosRevisao} real={revisaoReal} ativo={aba === 3} exemplo={!revisaoReal} agravado={agravadoRevisao} />}
          </div>
        ))}
      </div>
    </div>
  );
}
