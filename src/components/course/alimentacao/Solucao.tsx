import type { CourseSolutionData } from "@/data/courses/courseTypes";
import { Cartao, NAVY, SERIF, Secao, TEXTO, Titulo } from "./ui";

export default function Solucao({ data, fotos }: { data: CourseSolutionData; fotos: string[] }) {
  return (
    <Secao>
      <div className="max-w-3xl mx-auto text-center mb-10">
        <Titulo className="mb-5">{data.title}</Titulo>
        <p className="whitespace-pre-line" style={{ color: TEXTO }}>{data.description}</p>
      </div>
      <div className="grid md:grid-cols-3 gap-5">
        {data.benefits.map((b, i) => (
          <Cartao key={b.title}>
            {fotos[i] && <img src={fotos[i]} alt={b.title} loading="lazy" className="w-full h-[190px] object-cover" />}
            <div className="p-5">
              <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: SERIF, color: NAVY }}>{b.title}</h3>
              <p className="text-sm" style={{ color: TEXTO }}>{b.text}</p>
            </div>
          </Cartao>
        ))}
      </div>
    </Secao>
  );
}
