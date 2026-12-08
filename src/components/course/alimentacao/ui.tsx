import type { ReactNode } from "react";

export const NAVY = "#352F54";
export const TEXTO = "#6E6880";
export const TERRA = "#C9614A";
export const LARANJA = "#E8806A";
export const CREME = "#FAF6F0";
export const BORDA = "#E4DED0";
export const FOLHA = "18px 5px 18px 5px";
export const SERIF = "'Roboto Serif', serif";
export const SANS = "'DM Sans', sans-serif";

export const Quebras = ({ texto }: { texto: string }) => (
  <>
    {texto.split("\n").map((l, i, a) => (
      <span
        key={i}
        style={{ fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", color: "inherit", lineHeight: "inherit" }}
      >
        {l}
        {i < a.length - 1 && <br />}
      </span>
    ))}
  </>
);

export const Secao = ({ creme, navy, children, id }: { creme?: boolean; navy?: boolean; children: ReactNode; id?: string }) => (
  <section id={id} style={{ background: navy ? NAVY : creme ? CREME : "#FFFFFF", fontFamily: SANS }} className="py-14 md:py-20 px-5">
    <div className="max-w-6xl mx-auto">{children}</div>
  </section>
);

export const Rotulo = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`text-xs font-semibold uppercase tracking-[0.18em] mb-3 ${className}`} style={{ color: TERRA }}>
    {children}
  </p>
);

export const Titulo = ({ children, className = "", cor = NAVY }: { children: ReactNode; className?: string; cor?: string }) => (
  <h2 className={`text-2xl md:text-4xl leading-tight font-semibold ${className}`} style={{ fontFamily: SERIF, color: cor }}>
    {children}
  </h2>
);

export const Cartao = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`bg-white border overflow-hidden ${className}`} style={{ borderColor: BORDA, borderRadius: FOLHA }}>
    {children}
  </div>
);

export const BotaoCompra = ({ texto, onClick }: { texto: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full md:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm md:text-base font-bold uppercase tracking-wide text-white transition hover:brightness-95"
    style={{ background: LARANJA, boxShadow: "0 10px 24px -10px rgba(232,128,106,0.6)", fontFamily: SANS }}
  >
    {texto} <span aria-hidden>→</span>
  </button>
);

export const LinhaPreco = ({ antigo, novo, parcelas, claro }: { antigo?: string; novo: string; parcelas?: string; claro?: boolean }) => (
  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
    {antigo && <span className="line-through text-base" style={{ color: claro ? "rgba(255,255,255,0.6)" : TEXTO }}>{antigo}</span>}
    {antigo && <span aria-hidden style={{ color: claro ? "#fff" : TEXTO }}>→</span>}
    <span className="text-4xl md:text-5xl font-semibold" style={{ fontFamily: SERIF, color: claro ? "#FFFFFF" : NAVY }}>{novo}</span>
    {parcelas && <span className="text-sm" style={{ color: claro ? "rgba(255,255,255,0.8)" : TEXTO }}>{parcelas}</span>}
  </div>
);

export const Foto = ({ src, alt, className = "", style, lazy = true }: { src: string; alt: string; className?: string; style?: React.CSSProperties; lazy?: boolean }) => (
  <img src={src} alt={alt} loading={lazy ? "lazy" : undefined} className={`w-full object-cover ${className}`} style={{ borderRadius: FOLHA, ...style }} />
);
