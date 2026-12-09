import { useState } from "react";
import { Play } from "lucide-react";
import { registrarEvento } from "@/lib/eventosCurso";
import { FOLHA, NAVY, SERIF } from "./ui";

export default function AulaRapida({ titulo, video, capa, evento, className = "" }: { titulo: string; video: string; capa: string; evento: string; className?: string }) {
  const [tocando, setTocando] = useState(false);
  const tocar = () => {
    setTocando(true);
    registrarEvento("video_play", { video: evento, curso: "alimentacao" });
  };
  return (
    <figure className={className}>
      <figcaption className="mb-3 text-lg md:text-xl font-semibold" style={{ fontFamily: SERIF, color: NAVY }}>{titulo}</figcaption>
      <div className="relative w-full aspect-video overflow-hidden bg-black" style={{ borderRadius: FOLHA }}>
        {tocando ? (
          <video src={video} poster={capa} controls autoPlay playsInline preload="none" className="h-full w-full" />
        ) : (
          <button type="button" onClick={tocar} aria-label={`Assistir: ${titulo}`} className="group absolute inset-0 h-full w-full">
            <img src={capa} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-lg transition group-hover:scale-105">
                <Play className="ml-1 h-7 w-7" style={{ color: NAVY }} fill={NAVY} />
              </span>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
}
