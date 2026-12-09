import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { PerfilAssinar, ReceitaGrade } from "@/lib/assinarPerfil";
import { APOIO, COR_DOSHA, CREME, LILAS, LINHA, LOGO_BRANCO, NAVY, NAVY2, OURO_BG, OURO_D, SALMAO, SALMAO_D, SANS, SERIF, TEXTO, VERDE, VERDE_BG, ilustra, usarReserva } from "./estilo";

/** Selo do canto: "Exemplo" no modo geral, "Montado para o seu teste" no personalizado. */
export function SeloModo({ personalizado, className = "" }: { personalizado: boolean; className?: string }) {
  return personalizado
    ? <span className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.1em] ${className}`} style={{ color: VERDE, background: VERDE_BG, borderColor: "#CFE3D3" }}>Montado para o seu teste</span>
    : <span className={`inline-block rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.1em] ${className}`} style={{ color: APOIO, borderColor: LINHA }}>Exemplo</span>;
}

/* ---------- peças ---------- */
export function Secao({ fundo = "creme", id, children, className = "" }: { fundo?: "creme" | "branco" | "navy"; id?: string; children: ReactNode; className?: string }) {
  const bg = fundo === "navy" ? NAVY : fundo === "branco" ? "#fff" : CREME;
  return (
    <section id={id} className={`py-[46px] md:py-[60px] ${className}`} style={{ background: bg, color: fundo === "navy" ? "#fff" : TEXTO, fontFamily: SANS }}>
      <div className="mx-auto max-w-[1120px] px-5 md:px-6">{children}</div>
    </section>
  );
}
export const Rotulo = ({ children, centro }: { children: ReactNode; centro?: boolean }) => (
  <span className={`mb-3.5 block text-[12px] font-bold uppercase leading-none tracking-[.14em] ${centro ? "text-center" : ""}`} style={{ color: SALMAO_D }}>{children}</span>
);
export const Titulo = ({ children, cor = NAVY, esquerda }: { children: ReactNode; cor?: string; esquerda?: boolean }) => (
  <h2 className={`mb-3 text-[26px] font-semibold leading-[1.2] md:text-[30px] ${esquerda ? "" : "mx-auto max-w-[760px] text-center"}`} style={{ fontFamily: SERIF, color: cor }}>{children}</h2>
);
export const Sub = ({ children, cor = APOIO }: { children: ReactNode; cor?: string }) => (
  <p className="mx-auto mb-9 max-w-[620px] text-center text-[16px] md:text-[17px]" style={{ color: cor }}>{children}</p>
);
const H3 = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h3 className={`text-[18px] font-semibold leading-[1.3] md:text-[20px] ${className}`} style={{ fontFamily: SERIF, color: NAVY }}>{children}</h3>
);
const Cartao = ({ children, className = "", fundo = "#fff" }: { children: ReactNode; className?: string; fundo?: string }) => (
  <div className={`rounded-2xl border p-6 shadow-[0_1px_2px_rgba(53,47,84,.05)] transition duration-300 hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-18px_rgba(53,47,84,.35)] motion-reduce:hover:translate-y-0 ${className}`} style={{ background: fundo, borderColor: LINHA }}>{children}</div>
);
export function Botao({ children, onClick, tipo = "cheio", className = "", disabled }: { children: ReactNode; onClick: () => void; tipo?: "cheio" | "linha" | "navy" | "linhaClara"; className?: string; disabled?: boolean }) {
  const est = {
    cheio: { background: SALMAO, borderColor: SALMAO, color: "#fff" },
    navy: { background: NAVY, borderColor: NAVY, color: "#fff" },
    linha: { background: "transparent", borderColor: NAVY, color: NAVY },
    linhaClara: { background: "transparent", borderColor: "#fff", color: "#fff" },
  }[tipo];
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`inline-flex items-center justify-center gap-2.5 rounded-full border-2 px-[30px] py-4 text-[15px] font-bold tracking-[.03em] transition hover:-translate-y-px disabled:opacity-60 ${className}`}
      style={{ ...est, fontFamily: SANS }}>
      {children}
    </button>
  );
}
export const SeloOk = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="h-[22px] w-[22px] shrink-0 rounded-full p-1" style={{ background: VERDE_BG, stroke: VERDE, fill: "none", strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" }}><path d="M20 6 9 17l-5-5" /></svg>
);
const Ilustra = ({ nome, className = "" }: { nome: string; className?: string }) => (
  <img src={ilustra(nome)} alt="" loading="lazy" decoding="async" width={84} height={84} className={`block h-[84px] w-auto max-w-[130px] object-contain ${className}`} />
);

/** Fade leve ao rolar, respeitando prefers-reduced-motion. */
export function Revela({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || el.getBoundingClientRect().top < innerHeight) { setVisto(true); return; }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`transition duration-[600ms] ${visto ? "translate-y-0 opacity-100" : "translate-y-[18px] opacity-0"} ${className}`}>{children}</div>;
}

/* ---------- Jornada ---------- */
const PASSOS = [
  { il: "asn-semente", t: "Antes: sem Ayurveda", p: "Você não sabia nem o seu biotipo.", fase: "antes" },
  { il: "asn-teste", t: "Você se conhece", p: "O teste revela seu dosha e seu quadro atual.", fase: "agora" },
  { il: "asn-broto", t: "Você se cuida certo", p: "Rotina, comida e hábitos específicos para você." },
  { il: "asn-planta", t: "Você restaura sua vitalidade", p: "Digestão, sono e energia voltam ao eixo, com os doshas em equilíbrio." },
  { il: "asn-lotus", t: "Você aproveita a vida", p: "Leveza e clareza, vitalidade e longevidade." },
];
export function Jornada() {
  return (
    <Secao fundo="branco">
      <Titulo>Do desconhecido ao equilíbrio, passo a passo.</Titulo>
      <Sub>Seu teste foi o primeiro passo. Veja o caminho que o Portal percorre com você.</Sub>
      <div className="relative mt-2.5 grid grid-cols-1 gap-2 md:mt-[34px] md:grid-cols-5 md:gap-3.5">
        <svg className="pointer-events-none absolute left-0 top-[70px] hidden h-[60px] w-full overflow-visible md:block" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden>
          <path d="M100 30 C160 -6 240 -6 300 30 S440 66 500 30 S640 -6 700 30 S840 66 900 30" fill="none" stroke="#EDB4A6" strokeWidth={3} strokeLinecap="round" strokeDasharray=".1 9" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden className="absolute bottom-10 left-[41px] top-10 border-l-[3px] border-dotted md:hidden" style={{ borderColor: "#EDB4A6" }} />
        {PASSOS.map((s) => {
          const agora = s.fase === "agora";
          return (
            <Revela key={s.t} className="relative z-[1] grid grid-cols-[84px_1fr] items-center gap-x-3.5 py-1.5 text-left md:block md:py-0 md:text-center">
              {agora && (
                <span className="col-start-2 mb-1 justify-self-start whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.1em] text-white md:absolute md:left-1/2 md:top-[-6px] md:mb-0 md:-translate-x-1/2" style={{ background: SALMAO }}>Você está aqui</span>
              )}
              <div className={`row-span-3 flex h-[84px] w-[84px] items-center justify-center rounded-full bg-white md:mx-auto md:mb-3.5 md:mt-11 md:h-24 md:w-24 ${agora ? "border-[3px] motion-safe:animate-pulse" : "border-2"} ${s.fase === "antes" ? "opacity-75" : ""}`}
                style={{ borderColor: agora ? SALMAO : "#F3C9BF", background: agora ? "#FDEBE6" : "#fff", gridRow: agora ? "1 / 4" : "1 / 3" }}>
                <img src={ilustra(s.il)} alt="" loading="lazy" className="h-[54px] w-[54px] object-contain md:h-[62px] md:w-[62px]" />
              </div>
              <h3 className="col-start-2 mb-1.5 text-[18px] font-semibold leading-[1.25]" style={{ fontFamily: SERIF, color: s.fase === "antes" ? APOIO : NAVY }}>{s.t}</h3>
              <p className="col-start-2 text-[14.5px]" style={{ color: APOIO }}>{s.p}</p>
            </Revela>
          );
        })}
      </div>
      <p className="mx-auto mt-[34px] max-w-[640px] rounded-2xl border bg-white px-5 py-4 text-center text-[16px]" style={{ borderColor: LINHA, color: NAVY }}>
        <b style={{ color: SALMAO_D }}>Você acabou de descobrir mais sobre você.</b> Está no começo da jornada: do próximo passo em diante, o Premium caminha com você.
      </p>
    </Secao>
  );
}

/* ---------- O que o Premium faz ---------- */
const RECURSOS = [
  { il: "asn-semana", t: "Sua semana pronta", p: "Café, almoço, jantar, lanches e tônicos montados para o seu dosha, com o preparo e o porquê de cada item." },
  { il: "pillar-tutor", t: "Akasha, a qualquer hora", p: "Ela conhece seu dosha e seu quadro, lembra das suas conversas e responde de dia ou de madrugada." },
  { il: "asn-pesquisa", t: "Modo Pesquisa", p: "A Akasha mergulha nas aulas do professor e traz a resposta para a sua dúvida." },
  { il: "asn-revisao", t: "Revisão mensal", p: "Todo mês seu quadro é refeito e a rotina se ajusta ao momento do seu corpo. Você vê a evolução no gráfico." },
  { il: "asn-relogio", t: "Relógio dos Doshas", p: "Os horários do seu corpo: quando comer, mover e descansar. Mais artigos e vídeos escolhidos pro seu quadro." },
  { il: "mod-mentorias", t: "Curso Rotinas Diárias", p: "As videoaulas do professor sobre os hábitos que sustentam sua saúde, 11 aulas.", plus: true },
];
export function Recebe({ onPlanos }: { onPlanos: () => void }) {
  return (
    <Secao>
      <Titulo>O que o Premium faz por você</Titulo>
      <Sub>Seis ferramentas que trabalham juntas, todas moldadas ao seu dosha.</Sub>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {RECURSOS.map((r) => (
          <Revela key={r.t} className="h-full">
            <Cartao className="relative flex h-full flex-col gap-3">
              <Ilustra nome={r.il} />
              {r.plus && <span className="absolute right-4 top-4 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em]" style={{ color: OURO_D, background: OURO_BG, borderColor: "#E9D49C" }}>Incluso no plano anual</span>}
              <H3>{r.t}</H3>
              <p className="text-[15px]" style={{ color: APOIO }}>{r.p}</p>
            </Cartao>
          </Revela>
        ))}
      </div>
      <div className="mt-9 text-center"><Botao onClick={onPlanos}>ESCOLHER MEU PLANO →</Botao></div>
    </Secao>
  );
}

/* ---------- Sua semana por dentro ---------- */
export function SemanaPorDentro({ perfil }: { perfil: PerfilAssinar }) {
  const inicial = Math.max(0, perfil.semana.findIndex((m) => m.tipo === "receita" && /jantar/i.test(m.momento)));
  const [momento, setMomento] = useState(inicial);
  const r = perfil.semana[Math.min(momento, perfil.semana.length - 1)];
  const dia = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"][perfil.dia_semana] ?? "";
  return (
    <Secao>
      <Rotulo centro>Sua semana por dentro</Rotulo>
      <Titulo>8 momentos por dia, 7 dias, todos com o porquê.</Titulo>
      <Sub>Do ritual das 6h ao tônico da noite. Toque em um momento para ver a receita aberta, com ingredientes, preparo e o que a pessoa deve sentir.</Sub>
      <div className="mb-[22px] flex flex-wrap justify-center gap-2">
        {perfil.semana.map((m, i) => (
          <button key={m.momento + i} type="button" onClick={() => setMomento(i)} aria-pressed={momento === i}
            className="rounded-full border px-4 py-[9px] text-[13px] font-bold"
            style={momento === i ? { background: NAVY, color: "#fff", borderColor: NAVY } : { background: "#fff", color: APOIO, borderColor: LINHA }}>{m.momento}</button>
        ))}
      </div>
      <Revela>
        <Cartao className="relative mx-auto grid max-w-[900px] grid-cols-1 items-center gap-7 md:grid-cols-[.8fr_1.2fr]">
          <SeloModo personalizado={perfil.personalizado} className="absolute right-4 top-4 z-[1]" />
          {r.tipo === "aula" && r.url ? (
            <a href={r.url} target="_blank" rel="noopener noreferrer" aria-label={`Assistir: ${r.titulo}, minuto ${r.minuto ?? ""}`} className="relative block">
              <img key={r.imagem} src={r.imagem} onError={usarReserva(r.reserva)} alt="" loading="lazy" className="aspect-video w-full rounded-xl object-cover" />
              <b className="absolute left-1/2 top-1/2 flex h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[18px]" style={{ color: NAVY }}>▶</b>
            </a>
          ) : (
            <img key={r.imagem} src={r.imagem} onError={usarReserva(r.reserva)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
          )}
          <div className="text-[15.5px]">
            <span className="mb-1.5 inline-block text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: SALMAO_D }}>{r.momento} · {dia}</span>
            <H3>{r.titulo}</H3>
            {r.tipo === "aula" ? (
              <p className="mt-2" style={{ color: APOIO }}>Da aula "{r.aula}"{r.minuto ? ` · minuto ${r.minuto}` : ""}. Toque na capa e a aula abre no trecho certo.</p>
            ) : (
              <>
                {r.efeito && <p className="mb-2.5 mt-1.5 text-[14px]" style={{ color: APOIO }}>{r.efeito}</p>}
                {r.ingredientes && <p><b>Ingredientes:</b> {r.ingredientes}</p>}
                {r.preparo && <p className="mt-2"><b>Preparo:</b> {r.preparo}</p>}
                {r.sentir && <p className="mt-2"><b>O que a pessoa deve sentir:</b> {r.sentir}</p>}
                {!r.ingredientes && !r.preparo && <p className="mt-2" style={{ color: APOIO }}>{r.resumo}</p>}
              </>
            )}
          </div>
        </Cartao>
      </Revela>
    </Secao>
  );
}

/* ---------- 127 receitas ---------- */
type Filtro = "todas" | ReceitaGrade["refeicao"];
const FILTROS: { k: Filtro; t: string }[] = [
  { k: "todas", t: "Todas" }, { k: "cafe", t: "Café" }, { k: "almoco", t: "Almoço" }, { k: "jantar", t: "Jantar" }, { k: "bebida", t: "Bebidas" },
];
const REDUZ = [
  { k: "vata" as const, t: "Reduz Vata", bg: "#E6ECFF", bd: "#B8C6FF", cor: COR_DOSHA.Vata },
  { k: "pitta" as const, t: "Reduz Pitta", bg: "#FFE6E6", bd: "#FFB8B8", cor: COR_DOSHA.Pitta },
  { k: "kapha" as const, t: "Reduz Kapha", bg: "#E6F4E1", bd: "#BCDDB2", cor: COR_DOSHA.Kapha },
];
export function filtrarReceitas(lista: ReceitaGrade[], refeicao: Filtro, dosha: "vata" | "pitta" | "kapha" | null, semLeite: boolean) {
  return lista.filter((r) => (refeicao === "todas" || r.refeicao === refeicao) && (!dosha || r.reduz.includes(dosha)) && (!semLeite || r.sem_leite));
}
export function Receitas({ perfil }: { perfil: PerfilAssinar }) {
  const [refeicao, setRefeicao] = useState<Filtro>("todas");
  const [dosha, setDosha] = useState<"vata" | "pitta" | "kapha" | null>(null);
  const [semLeite, setSemLeite] = useState(false);
  const lista = filtrarReceitas(perfil.receitas, refeicao, dosha, semLeite).slice(0, 8);
  const chip = (on: boolean, extra?: { bg: string; bd: string }) => (on ? { background: NAVY, color: "#fff", borderColor: NAVY } : { background: extra?.bg ?? CREME, borderColor: extra?.bd ?? LINHA, color: NAVY });
  return (
    <Secao fundo="branco">
      <div className="mb-3 text-center"><SeloModo personalizado={perfil.personalizado} /></div>
      <Titulo>{perfil.total_receitas} receitas com foto, e você filtra pelo seu dosha.</Titulo>
      <Sub>Busque por refeição ou por dosha. {perfil.total_sem_leite} delas não levam leite.</Sub>
      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        {FILTROS.map((f) => <button key={f.k} type="button" aria-pressed={refeicao === f.k} onClick={() => setRefeicao(f.k)} className="rounded-full border px-[15px] py-2 text-[13px] font-bold" style={chip(refeicao === f.k)}>{f.t}</button>)}
        <span aria-hidden className="mx-1 h-6 w-px" style={{ background: LINHA }} />
        {REDUZ.map((f) => <button key={f.k} type="button" aria-pressed={dosha === f.k} onClick={() => setDosha(dosha === f.k ? null : f.k)} className="rounded-full border px-[15px] py-2 text-[13px] font-bold" style={chip(dosha === f.k, f)}>{f.t}</button>)}
        <button type="button" aria-pressed={semLeite} onClick={() => setSemLeite(!semLeite)} className="rounded-full border px-[15px] py-2 text-[13px] font-bold" style={chip(semLeite)}>Sem leite</button>
      </div>
      {lista.length === 0 ? (
        <p className="text-center text-[15px]" style={{ color: APOIO }}>Nenhum exemplo com esses filtros aqui. No Portal, a lista completa tem muito mais.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {lista.map((r) => {
            const corpo = (
              <>
                <img src={r.imagem} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
                <div className="px-3 pb-4 pt-3 md:px-4 md:pt-3.5">
                  <span className="mb-1.5 inline-block text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: SALMAO_D }}>{r.categoria}</span>
                  <h3 className="mb-1 text-[15px] font-semibold leading-snug md:text-[16px]" style={{ fontFamily: SERIF, color: NAVY }}>{r.titulo}</h3>
                  <p className="text-[13px] md:text-[14px]" style={{ color: APOIO }}>{r.resumo}</p>
                </div>
              </>
            );
            const cls = "flex flex-col overflow-hidden rounded-2xl border";
            const st = { background: CREME, borderColor: LINHA };
            return r.slug
              ? <Link key={r.titulo} to={`/receita/${r.slug}`} className={cls} style={st}>{corpo}</Link>
              : <div key={r.titulo} className={cls} style={st}>{corpo}</div>;
          })}
        </div>
      )}
      <p className="mt-[18px] text-center text-[14px]" style={{ color: APOIO }}>
        {perfil.personalizado ? `Exemplos reais do Portal, escolhidos para o seu ${perfil.dosha_agravado}.` : "Exemplos reais do Portal. Receitas filtradas por Vata, as outras seguem o mesmo padrão."}
      </p>
    </Secao>
  );
}

/* ---------- Vídeos ---------- */
export function Videos({ perfil }: { perfil: PerfilAssinar }) {
  return (
    <Secao>
      <div className="mb-3 text-center"><SeloModo personalizado={perfil.personalizado} /></div>
      <Titulo>Escolhido para o seu corpo: o minuto certo da aula.</Titulo>
      <Sub>A Akasha não manda você assistir uma aula inteira. Ela abre no trecho que responde ao seu quadro.</Sub>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {perfil.videos.map((v) => {
          const capa = (
            <div className="relative mb-3.5 flex aspect-video items-center justify-center overflow-hidden rounded-xl" style={{ background: `linear-gradient(135deg, ${NAVY}, ${NAVY2})` }}>
              <img src={v.capa} onError={usarReserva(v.reserva)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <b className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-white text-[18px]" style={{ color: NAVY }}>▶</b>
              <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/60 px-2 py-0.5 text-[12px] font-bold text-white">{v.minuto}</span>
            </div>
          );
          return (
            <Revela key={v.titulo} className="h-full">
              <Cartao className="h-full">
                {v.url
                  ? <a href={v.url} target="_blank" rel="noopener noreferrer" aria-label={`Assistir: ${v.titulo}, minuto ${v.minuto}`}>{capa}</a>
                  : capa}
                <span className="mb-1.5 inline-block text-[11px] font-bold uppercase tracking-[.1em]" style={{ color: SALMAO_D }}>Para o seu {v.dosha}</span>
                <h3 className="mb-1.5 text-[17px] font-semibold leading-snug" style={{ fontFamily: SERIF, color: NAVY }}>{v.titulo}</h3>
                <p className="text-[14px]" style={{ color: APOIO }}>Da aula "{v.aula}" · minuto {v.minuto}</p>
              </Cartao>
            </Revela>
          );
        })}
      </div>
    </Secao>
  );
}

/* ---------- Relatos ---------- */
export function Relatos({ perfil }: { perfil: PerfilAssinar }) {
  return (
    <Secao fundo="branco">
      <Titulo>Quem já vive isso</Titulo>
      <Sub>Relatos reais dos usuários do Portal Ayurveda.</Sub>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {perfil.relatos.map((r) => (
          <Revela key={r.texto} className="h-full">
            <Cartao fundo={CREME} className="flex h-full flex-col gap-3">
              {r.parecido && <span className="w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.08em]" style={{ color: OURO_D, background: OURO_BG }}>Perfil parecido com o seu</span>}
              <span aria-hidden className="h-5 text-[40px] font-semibold leading-[0.6]" style={{ fontFamily: SERIF, color: SALMAO }}>“</span>
              <p className="flex-1 whitespace-pre-line text-[15px]" style={{ color: TEXTO }}>{r.texto}</p>
              <small className="text-[11px] font-bold uppercase leading-[1.4] tracking-[.06em]" style={{ color: VERDE }}>{r.credencial}</small>
            </Cartao>
          </Revela>
        ))}
      </div>
      <p className="mx-auto mt-[22px] max-w-[640px] text-center text-[14px]" style={{ color: APOIO }}>Relatos de usuários reais. Cada corpo responde de um jeito.</p>
    </Secao>
  );
}

/* ---------- Professor ---------- */
export function Professor({ foto }: { foto: string }) {
  return (
    <Secao fundo="branco">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[.7fr_1.3fr] md:gap-12">
        <div className="mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-2xl bg-[#ddd] md:max-w-none">
          <img src={foto} alt="Edson Osorio" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        </div>
        <div>
          <Rotulo>Quem te guia</Rotulo>
          <Titulo esquerda>Edson Osorio</Titulo>
          <p className="text-[16px] md:text-[17px]" style={{ color: TEXTO }}>Terapeuta Ayurveda com 15 anos de consultório e 13 de sala de aula. Professor na pós-graduação da Santa Casa de São Paulo e em cursos de formação e especialização: clínica, diagnóstico, formulação e nutrição ayurvédica. Fundador do Portal Ayurveda e da Samkhya.</p>
          <p className="mt-3 text-[16px] md:text-[17px]"><b style={{ color: NAVY }}>Tudo o que está no Portal nasce do que funciona na clínica dele, adaptado ao Brasil.</b></p>
        </div>
      </div>
    </Secao>
  );
}

/* ---------- Final ---------- */
export function RodapeFinal({ onAnual, onRotina }: { onAnual: () => void; onRotina: () => void }) {
  return (
    <Secao fundo="navy" id="assinar-final" className="text-center">
      <img src={LOGO_BRANCO} alt="Portal Ayurveda" loading="lazy" className="mx-auto mb-6 block h-16 w-auto" />
      <Titulo cor="#fff">Seu corpo muda todo mês. Sua rotina também deveria.</Titulo>
      <Sub cor={LILAS}>Faça o teste, receba sua semana pronta e deixe a Akasha cuidar do resto.</Sub>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Botao onClick={onAnual}>ASSINAR O ANUAL · R$ 49,75/MÊS →</Botao>
        <Botao onClick={onRotina} tipo="linhaClara">COMEÇAR PELA ROTINA · R$ 30/MÊS</Botao>
      </div>
      <p className="mt-5 text-[14px]" style={{ color: "#B9B3D0" }}>Cancele quando quiser, direto no Portal.</p>
    </Secao>
  );
}

/* ---------- Barra fixa ---------- */
export function BarraFixa({ onPlanos }: { onPlanos: () => void }) {
  const [mostrar, setMostrar] = useState(false);
  const barra = useRef<HTMLDivElement>(null);
  // Enquanto a barra aparece, o botão do WhatsApp sobe acima dela (mesmo mecanismo da tela Usar crédito).
  useEffect(() => {
    const b = document.body;
    if (mostrar && barra.current) {
      b.style.setProperty("--barra-credito-altura", `${Math.round(barra.current.offsetHeight)}px`);
      b.classList.add("com-barra-credito");
    } else {
      b.style.removeProperty("--barra-credito-altura");
      b.classList.remove("com-barra-credito");
    }
    return () => { b.style.removeProperty("--barra-credito-altura"); b.classList.remove("com-barra-credito"); };
  }, [mostrar]);
  useEffect(() => {
    const upd = () => {
      const hero = document.getElementById("assinar-hero"), pl = document.getElementById("planos"), fin = document.getElementById("assinar-final");
      if (!hero || !pl || !fin) return;
      const h = innerHeight, p = pl.getBoundingClientRect();
      setMostrar(hero.getBoundingClientRect().bottom < 0 && !(p.top < h * 0.7 && p.bottom > 0) && fin.getBoundingClientRect().top > h * 0.8);
    };
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
    return () => { removeEventListener("scroll", upd); removeEventListener("resize", upd); };
  }, []);
  return (
    <div ref={barra} aria-hidden={!mostrar}
      className={`assinar-v2 fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-4 bg-[rgba(53,47,84,.97)] px-4 py-2.5 text-white transition-transform duration-[350ms] md:gap-5 md:px-6 ${mostrar ? "translate-y-0" : "pointer-events-none translate-y-[110%]"}`}
      style={{ fontFamily: SANS }}>
      <b className="text-[16px] font-semibold md:text-[20px]" style={{ fontFamily: SERIF, color: "#fff" }}>Premium Anual · R$ 49,75/mês</b>
      <small className="hidden text-[13px] md:inline" style={{ color: LILAS }}>R$ 597 por ano · cancele quando quiser</small>
      <Botao onClick={onPlanos} className={`whitespace-nowrap !px-4 !py-[11px] !text-[13px] md:!px-6 md:!text-[14px] ${mostrar ? "" : "invisible"}`}>VER OS PLANOS</Botao>
    </div>
  );
}
