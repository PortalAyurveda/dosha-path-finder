import type { CourseOpportunityData } from "@/data/courses/courseTypes";
import { Quebras, SERIF, Secao, TERRA, TEXTO, Titulo } from "./ui";

export default function Oportunidade({ data }: { data: CourseOpportunityData }) {
  return (
    <Secao creme>
      <div className="max-w-3xl mx-auto text-center">
        <Titulo className="mb-6"><Quebras texto={data.title} /></Titulo>
        {data.paragraphs.map((p) => <p key={p} className="mb-4" style={{ color: TEXTO }}>{p}</p>)}
        <p className="mt-6 text-xl md:text-2xl" style={{ fontFamily: SERIF, color: TERRA }}>{data.highlight}</p>
        {data.closing && <p className="mt-4" style={{ color: TEXTO }}>{data.closing}</p>}
      </div>
    </Secao>
  );
}
