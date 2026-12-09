import type { CourseOpportunityData } from "@/data/courses/courseTypes";
import AulaRapida from "./AulaRapida";
import { Quebras, SERIF, Secao, TERRA, TEXTO, Titulo } from "./ui";

export default function Oportunidade({ data }: { data: CourseOpportunityData }) {
  return (
    <Secao creme>
      <div className="max-w-3xl mx-auto text-center">
        <Titulo className="mb-6"><Quebras texto={data.title} /></Titulo>
        {data.paragraphs.map((p) => <p key={p} className="mb-4" style={{ color: TEXTO }}>{p}</p>)}
        <AulaRapida className="my-8 text-left" titulo="Aula rápida: a receita da vovó" video="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-3-vovo.mp4" capa="https://api.portalayurveda.com/storage/v1/object/public/portal_images/landing-alimentacao/aula-rapida-3-vovo.webp" evento="aula_rapida_3" />
        <p className="mt-6 text-xl md:text-2xl" style={{ fontFamily: SERIF, color: TERRA }}>{data.highlight}</p>
        {data.closing && <p className="mt-4" style={{ color: TEXTO }}>{data.closing}</p>}
      </div>
    </Secao>
  );
}
