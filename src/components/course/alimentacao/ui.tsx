import type { CSSProperties, ReactNode } from "react";

/* Sistema visual único da página de Alimentação (mockup v3). */
export const NAVY = "#352F54";
export const NAVY2 = "#463F6B";
export const TERRA = "#C9614A";
export const TERRA_ESCURO = "#B5513C";
export const CREME = "#FAF6F0";
export const FOLHA_VERDE = "#A6D98F";
export const FOLHA_FUNDO = "#EAF5E3";
export const VERDE_ESCURO = "#3C6B2B";
export const TEXTO = "#3B3650";
export const APOIO = "#6B657D";
export const LINHA = "#E4DACB";
export const LILAS = "#B9B3D0";
export const RAIO = 16;
export const SERIF = "'Roboto Serif', Georgia, serif";
export const SANS = "'DM Sans', system-ui, sans-serif";

/** Atributo para o fade leve ao rolar (aplicado pela página). */
export const RV = { "data-rv": "" } as const;
export const RV_CLS = "transition-[opacity,transform,box-shadow] duration-[600ms] ease-out data-[rv=off]:opacity-0 data-[rv=off]:translate-y-[18px]";

export const Quebras = ({ texto }: { texto: string }) => (
  <>
    {texto.split("\n").map((l, i, a) => (
      <span key={i} style={{ fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", color: "inherit", lineHeight: "inherit" }}>
        {l}
        {i < a.length - 1 && <br />}
      </span>
    ))}
  </>
);

type Fundo = "creme" | "branco" | "navy";
const FUNDOS: Record<Fundo, string> = { creme: CREME, branco: "#FFFFFF", navy: NAVY };

export const Secao = ({ fundo = "creme", children, id, className = "" }: { fundo?: Fundo; children: ReactNode; id?: string; className?: string }) => (
  <section id={id} style={{ background: FUNDOS[fundo], fontFamily: SANS, color: fundo === "navy" ? "#fff" : TEXTO }} className={`py-12 min-[900px]:py-[60px] text-[17px] leading-[1.6] ${className}`}>
    <div className="mx-auto max-w-[1120px] px-5 min-[400px]:px-6">{children}</div>
  </section>
);

export const Rotulo = ({ children, esquerda, cor = TERRA, className = "" }: { children: ReactNode; esquerda?: boolean; cor?: string; className?: string }) => (
  <span className={`block mb-3.5 text-[12px] font-bold leading-none uppercase tracking-[0.14em] ${esquerda ? "text-left" : "text-center"} ${className}`} style={{ color: cor, fontFamily: SANS }}>
    {children}
  </span>
);

export const Titulo = ({ children, esquerda, className = "", cor = NAVY }: { children: ReactNode; esquerda?: boolean; className?: string; cor?: string }) => (
  <h2 {...RV} className={`${RV_CLS} text-[26px] min-[900px]:text-[30px] leading-[1.2] font-semibold ${esquerda ? "text-left" : "text-center mx-auto max-w-[760px]"} mb-3.5 ${className}`} style={{ fontFamily: SERIF, color: cor }}>
    {children}
  </h2>
);

export const Sub = ({ children }: { children: ReactNode }) => (
  <p className="text-center mx-auto max-w-[640px] mb-8" style={{ color: APOIO }}>{children}</p>
);

export const NomeItem = ({ children, className = "", cor = NAVY, style }: { children: ReactNode; className?: string; cor?: string; style?: CSSProperties }) => (
  <h3 className={`text-[20px] leading-[1.3] font-semibold ${className}`} style={{ fontFamily: SERIF, color: cor, ...style }}>{children}</h3>
);

export const Cartao = ({ children, className = "", emBranco }: { children: ReactNode; className?: string; emBranco?: boolean }) => (
  <div
    {...RV}
    className={`${RV_CLS} h-full border p-6 shadow-[0_1px_2px_rgba(53,47,84,.05)] hover:-translate-y-[3px] hover:shadow-[0_14px_30px_-18px_rgba(53,47,84,.35)] ${className}`}
    style={{ background: emBranco ? CREME : "#FFFFFF", borderColor: LINHA, borderRadius: RAIO }}
  >
    {children}
  </div>
);

export const BotaoCompra = ({ texto, onClick, compacto, className = "" }: { texto: string; onClick: () => void; compacto?: boolean; className?: string }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center justify-center gap-2.5 rounded-full border-0 font-bold tracking-[0.04em] text-white transition hover:-translate-y-px hover:bg-[#B5513C] bg-[#C9614A] ${compacto ? "px-[22px] py-3 text-[14px]" : "px-6 min-[400px]:px-[34px] py-[17px] text-[15px]"} ${className}`}
    style={{ fontFamily: SANS }}
  >
    {texto} <span aria-hidden style={{ color: "inherit" }}>→</span>
  </button>
);

export const Preco = ({ antigo, novo, claro, centro }: { antigo?: string; novo: string; claro?: boolean; centro?: boolean }) => (
  <div className={`flex items-baseline gap-3 ${centro ? "justify-center" : ""}`}>
    {antigo && <s className="text-[16px]" style={{ color: claro ? LILAS : APOIO }}>{antigo}</s>}
    <b className="text-[38px] min-[900px]:text-[44px] leading-none font-semibold" style={{ fontFamily: SERIF, color: claro ? "#fff" : NAVY }}>{novo.replace(/,00$/, "")}</b>
  </div>
);

/** Check como selo verde suave redondo. */
export const Selo = ({ pequeno }: { pequeno?: boolean }) => (
  <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full ${pequeno ? "h-4 w-4" : "mt-[3px] h-6 w-6"}`} style={{ background: pequeno ? "transparent" : FOLHA_FUNDO }}>
    <svg viewBox="0 0 24 24" className={pequeno ? "h-4 w-4" : "h-4 w-4"} fill="none" stroke={VERDE_ESCURO} strokeWidth={pequeno ? 1.75 : 2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
  </span>
);

/** Ilustração PNG com altura reservada e carregamento lazy. */
export const Ilustracao = ({ src, tamanho = "grande", className = "" }: { src: string; tamanho?: "grande" | "pequena" | "publico"; className?: string }) => {
  const dim = tamanho === "pequena" ? { width: 76, height: 76 } : tamanho === "publico" ? { width: 150, height: 96 } : { width: 150, height: 92 };
  return <img src={src} alt="" loading="lazy" decoding="async" width={dim.width} height={dim.height} className={`block shrink-0 object-contain ${tamanho === "grande" ? "object-left" : ""} ${className}`} style={{ height: dim.height, width: tamanho === "pequena" ? 76 : "auto", maxWidth: tamanho === "pequena" ? undefined : 150 }} />;
};
