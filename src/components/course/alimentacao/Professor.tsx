import type { CourseProfessorData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import { NAVY, RAIO, RV, RV_CLS, Rotulo, Secao, Titulo } from "./ui";

export default function Professor({ data }: { data: CourseProfessorData }) {
  return (
    <Secao fundo="creme">
      <div className="grid items-center gap-10 min-[900px]:grid-cols-[.8fr_1.2fr] min-[900px]:gap-14">
        <div {...RV} className={`${RV_CLS} aspect-[4/5] overflow-hidden bg-[#EFE8DC]`} style={{ borderRadius: RAIO }}>
          <img src={data.photo} alt={data.name} loading="lazy" width={480} height={600} className="h-full w-full object-cover object-top" />
        </div>
        <div>
          <Rotulo esquerda>{V.rotulos.professor}</Rotulo>
          <Titulo esquerda className="!mb-4">{data.name}</Titulo>
          {data.bio.map((b, i) => <p key={b} className="mt-3.5" style={i === 0 ? { color: NAVY, fontWeight: 700 } : undefined}>{b}</p>)}
        </div>
      </div>
    </Secao>
  );
}
