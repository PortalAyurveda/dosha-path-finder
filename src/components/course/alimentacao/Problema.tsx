import type { CourseProblemData } from "@/data/courses/courseTypes";
import { alimentacaoVisual as V } from "@/data/courses/alimentacao";
import AulaRapida from "./AulaRapida";
import { FOLHA_VERDE, NAVY, NAVY2, NomeItem, RAIO, RV, RV_CLS, Secao, Selo, Sub, Titulo } from "./ui";

export default function Problema({ data }: { data: CourseProblemData }) {
  return (
    <Secao fundo="branco">
      <Titulo>{data.title.replace("\n", " ")}</Titulo>
      <Sub>{data.intro.replace(/\s*\n+\s*/g, " ")}</Sub>
      <div className="mt-8 grid gap-10 min-[900px]:grid-cols-2 min-[900px]:items-center">
        <AulaRapida {...V.aulas.cafe} />
        <ul className="m-0 grid list-none gap-3.5 p-0">
          {data.bullets.map((b) => (
            <li key={b} className="flex items-start gap-3"><Selo />{b}</li>
          ))}
        </ul>
      </div>
      <div {...RV} className={`${RV_CLS} mt-9 p-6 min-[400px]:p-8 text-white`} style={{ background: NAVY, borderRadius: RAIO }}>
        <NomeItem cor="#fff" className="mb-5 text-center">{data.closing}</NomeItem>
        <div className="grid gap-5 min-[900px]:grid-cols-3">
          {(data.examples ?? []).map((e) => (
            <p key={e} className="px-5 py-[18px] text-[15px]" style={{ background: NAVY2, borderRadius: RAIO, color: "#FFFFFF" }}>{e}</p>
          ))}
        </div>
        {data.finalNote && <p className="mt-5 text-center font-medium" style={{ color: FOLHA_VERDE }}>{data.finalNote}</p>}
      </div>
    </Secao>
  );
}
