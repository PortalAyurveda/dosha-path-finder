import type { CourseProfessorData } from "@/data/courses/courseTypes";
import { Foto, NAVY, Rotulo, Secao, TEXTO, Titulo } from "./ui";

export default function Professor({ data }: { data: CourseProfessorData }) {
  return (
    <Secao creme>
      <div className="grid md:grid-cols-[2fr_3fr] gap-10 items-center">
        <Foto src={data.photo} alt={data.name} className="h-[360px] md:h-[480px]" style={{ objectPosition: "top" }} />
        <div>
          <Rotulo>Conheça seu professor</Rotulo>
          <Titulo className="mb-5">{data.name}</Titulo>
          {data.bio.map((b, i) => <p key={b} className="mb-4" style={i === 0 ? { color: NAVY, fontWeight: 700 } : { color: TEXTO }}>{b}</p>)}
        </div>
      </div>
    </Secao>
  );
}
