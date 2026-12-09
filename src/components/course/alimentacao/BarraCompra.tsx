import { useEffect, useRef, useState } from "react";
import { BotaoCompra, LILAS, SERIF } from "./ui";

/** Barra fixa: aparece depois que o topo sai da tela e some perto do card de preço e da seção final. */
export default function BarraCompra({ antigo, novo, apoio, onCta }: { antigo: string; novo: string; apoio: string; onCta: () => void }) {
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
      const hero = document.getElementById("alim-hero");
      const fin = document.getElementById("alim-final");
      const bc = document.getElementById("alim-cartao-preco");
      if (!hero || !fin || !bc) return;
      const h = innerHeight;
      const b = bc.getBoundingClientRect();
      const perto = b.top < h * 0.9 && b.bottom > 0;
      setMostrar(hero.getBoundingClientRect().bottom < 0 && fin.getBoundingClientRect().top > h * 0.7 && !perto);
    };
    addEventListener("scroll", upd, { passive: true });
    addEventListener("resize", upd);
    upd();
    return () => { removeEventListener("scroll", upd); removeEventListener("resize", upd); };
  }, []);
  return (
    <div
      ref={barra}
      aria-hidden={!mostrar}
      className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-3.5 bg-[rgba(53,47,84,.97)] px-4 py-2.5 text-white transition-transform duration-[350ms] min-[900px]:gap-5 min-[900px]:px-6 ${mostrar ? "translate-y-0" : "pointer-events-none translate-y-[110%]"}`}
    >
      <span className="whitespace-nowrap"><s className="mr-2 hidden text-[14px] min-[400px]:inline" style={{ color: LILAS }}>{antigo}</s><b className="text-[22px] font-semibold" style={{ fontFamily: SERIF, color: "#fff" }}>{novo.replace(/,00$/, "")}</b></span>
      <small className="hidden text-[13px] text-[#D4CFE6] min-[900px]:inline">{apoio}</small>
      <BotaoCompra texto="QUERO ENTRAR AGORA" onClick={onCta} compacto className={`whitespace-nowrap !px-4 min-[400px]:!px-[22px] !text-[13px] min-[400px]:!text-[14px] ${mostrar ? "" : "invisible"}`} />
    </div>
  );
}
