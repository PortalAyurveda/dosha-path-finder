import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { RV, RV_CLS } from "./ui";

/* Quadro estático: não chama nenhum serviço. Estrutura do chat do Portal, cores do curso. */
const VERDE = "hsl(105 40% 36%)";
const verde = (a: number) => `hsl(105 40% 36% / ${a})`;
const FG = "hsl(252 29% 26%)";
const BD = "hsl(220 20% 88%)";
const MU = "hsl(252 10% 45%)";
const ROT = V.tutor.roteiro;

const espera = (ms: number, sinal: { parar: boolean }) => new Promise<void>((ok, nao) => setTimeout(() => (sinal.parar ? nao() : ok()), ms));

export default function ChatTutor() {
  const [visiveis, setVisiveis] = useState(0);
  const [digitando, setDigitando] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVisiveis(ROT.length); return; }
    const sinal = { parar: false };
    const roda = async () => {
      for (;;) {
        setVisiveis(0);
        for (let i = 0; i < ROT.length; i++) {
          if (ROT[i].quem === "t") { setDigitando(true); await espera(1500, sinal); setDigitando(false); }
          else await espera(900, sinal);
          setVisiveis(i + 1);
          await espera(ROT[i].quem === "t" ? 3600 : 1100, sinal);
        }
        await espera(5000, sinal);
      }
    };
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); roda().catch(() => {}); } });
    io.observe(el);
    return () => { sinal.parar = true; io.disconnect(); };
  }, []);

  useEffect(() => { const el = caixa.current; if (el) el.scrollTop = el.scrollHeight; }, [visiveis, digitando]);

  const avatar = <img src={V.iconeTutor} alt="" loading="lazy" className="mt-1 h-[26px] w-[26px] shrink-0 rounded-full border bg-white object-contain p-1" style={{ borderColor: BD }} />;

  return (
    <div {...RV} className={`${RV_CLS} mx-auto flex h-[560px] w-full max-w-[380px] flex-col overflow-hidden border text-[14px] shadow-[0_25px_50px_-20px_rgba(53,47,84,.4)]`} style={{ background: "hsl(210 20% 98%)", borderColor: BD, borderRadius: 16, color: FG }}>
      <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: BD, background: verde(0.05) }}>
        <img src={V.iconeTutor} alt="" loading="lazy" className="h-9 w-9 rounded-full border bg-white object-contain p-1.5" style={{ borderColor: BD }} />
        <div>
          <p className="text-[14px] font-bold leading-tight" style={{ fontFamily: "'Roboto Serif', Georgia, serif", color: VERDE }}>{V.tutor.nome}</p>
          <p className="text-[10px] leading-snug" style={{ color: MU }}>{V.tutor.status}</p>
        </div>
      </div>
      <div ref={caixa} className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden p-3">
        {ROT.slice(0, visiveis).map((m, i) => (
          <div key={i} className={`flex items-start gap-2 animate-in fade-in slide-in-from-bottom-1 duration-300 ${m.quem === "u" ? "flex-row-reverse" : ""}`}>
            {m.quem === "t" && avatar}
            <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[14px] leading-[1.6] [&_p]:my-1 [&_p]:text-[14px] [&_p]:leading-[1.6] [&_strong]:font-semibold ${m.quem === "t" ? "rounded-tl-[2px]" : "rounded-tr-[2px]"}`} style={{ background: m.quem === "t" ? verde(0.1) : "hsl(252 29% 26% / .2)" }}>
              {m.quem === "u" ? <p className="!m-0">{m.html}</p> : <div dangerouslySetInnerHTML={{ __html: m.html }} />}
              {m.cartao && (
                <Link to={m.cartao.link} className="mt-2 flex items-center gap-2.5 rounded-xl border bg-white px-2 py-1.5" style={{ borderColor: BD }}>
                  <img src={m.cartao.imagem} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                  <span className="flex-1 text-[12px] font-medium leading-snug">{m.cartao.titulo}</span>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke={MU} strokeWidth={2}><path d="m9 18 6-6-6-6" /></svg>
                </Link>
              )}
              <p className={`!text-[10px] !leading-normal ${m.quem === "u" ? "text-right" : ""}`} style={{ color: MU }}>{m.hora}</p>
            </div>
          </div>
        ))}
        {digitando && (
          <div className="flex items-start gap-2">
            {avatar}
            <div className="flex gap-1 rounded-2xl rounded-tl-[2px] px-4 py-3" style={{ background: verde(0.1) }}>
              {[0, 150, 300].map((d) => <i key={d} className="h-1.5 w-1.5 rounded-full animate-bounce motion-reduce:animate-none" style={{ background: verde(0.6), animationDelay: `${d}ms` }} />)}
            </div>
          </div>
        )}
      </div>
      <div className="border-t p-2" style={{ borderColor: BD }}>
        <div className="flex items-center gap-2 rounded-full border bg-white py-1.5 pl-3 pr-1.5" style={{ borderColor: BD, color: MU }}>
          <span className="flex-1">{V.tutor.campo}</span>
          <span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: VERDE }}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#fff" strokeWidth={2}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
          </span>
        </div>
      </div>
    </div>
  );
}
