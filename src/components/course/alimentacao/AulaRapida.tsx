import { useState } from "react";
import { registrarEvento } from "@/lib/eventosCurso";
import { NAVY, RAIO, SERIF, TERRA } from "./ui";

export default function AulaRapida({ titulo, video, capa, evento, className = "", prioritario }: { titulo: string; video: string; capa: string; evento: string; className?: string; prioritario?: boolean }) {
  const [tocando, setTocando] = useState(false);
  const tocar = () => {
    setTocando(true);
    registrarEvento("video_play", { video: evento, curso: "alimentacao" });
  };
  return (
    <figure className={`m-0 ${className}`}>
      <figcaption className="mb-3 text-[18px] min-[900px]:text-[20px] leading-[1.3] font-semibold" style={{ fontFamily: SERIF, color: NAVY }}>{titulo}</figcaption>
      <div className="relative w-full aspect-video overflow-hidden bg-[#222] shadow-[0_24px_50px_-26px_rgba(53,47,84,.45)]" style={{ borderRadius: RAIO }}>
        {tocando ? (
          <video src={video} poster={capa} controls autoPlay playsInline preload="none" className="h-full w-full" />
        ) : (
          <button type="button" onClick={tocar} aria-label={`Assistir: ${titulo}`} className="group absolute inset-0 h-full w-full">
            <img src={capa} alt="" loading={prioritario ? "eager" : "lazy"} className="h-full w-full object-cover" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-[68px] w-[68px] place-items-center rounded-full bg-white/95 shadow-[0_6px_24px_rgba(0,0,0,.25)] transition group-hover:scale-105">
                <svg viewBox="0 0 24 24" className="ml-1 h-[26px] w-[26px]" fill={TERRA}><path d="M6 4l14 8-14 8z" /></svg>
              </span>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
