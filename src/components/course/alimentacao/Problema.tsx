import type { CourseProblemData } from "@/data/courses/courseTypes";
import AulaRapida from "./AulaRapida";
import { Cartao, FOLHA, LARANJA, NAVY, Quebras, SERIF, Secao, TEXTO, Titulo } from "./ui";

export default function Problema({ data }: { data: CourseProblemData }) {
  return (
    <Secao>
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <Titulo className="mb-5"><Quebras texto={data.title} /></Titulo>
          <p className="mb-6 whitespace-pre-line" style={{ color: TEXTO }}>{data.intro}</p>
          <AulaRapida className="mb-6" titulo="Aula rápida: café em jejum" video="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-2-cafe.mp4" capa="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-2-cafe.webp" evento="aula_rapida_2" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.bullets.map((b) => (
              <Cartao key={b} className="p-4 flex gap-3 items-start">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: LARANJA }} />
                <span className="text-sm" style={{ color: NAVY }}>{b}</span>
              </Cartao>
            ))}
          </div>
        </div>
        <div className="p-7 md:p-9" style={{ background: NAVY, borderRadius: FOLHA }}>
          <h3 className="text-xl md:text-2xl font-semibold text-white mb-5" style={{ fontFamily: SERIF }}>{data.closing}</h3>
          {data.examples?.map((e) => (
            <p key={e} className="py-4 border-t text-white/85" style={{ borderColor: "rgba(255,255,255,0.15)" }}>{e}</p>
          ))}
          {data.finalNote && (
            <p className="pt-5 border-t text-lg" style={{ borderColor: "rgba(255,255,255,0.15)", fontFamily: SERIF, color: "#F5B9A8" }}>{data.finalNote}</p>
          )}
        </div>
      </div>
    </Secao>
  );
}
